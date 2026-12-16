// Offline refresh. Read all three reports from one published gomap commit.
// The browser only parses inert HTML. No report scripts run during the import.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { zipSync } from "fflate";
import { launchBrowser } from "./preview-server.mjs";

const [, , checkout, commit] = process.argv;
assert.ok(checkout && /^[a-f0-9]{40}$/.test(commit), "Usage: node scripts/import-deep-reports.mjs <gomap checkout> <report commit SHA>");
const files = {};
const batchRows = new Map();
const result = { commit, policies: [] };
function artifact(name) {
  return execFileSync("git", ["-C", checkout, "show", `${commit}:docs/benchmarks/${name}`], { maxBuffer: 16 << 20 });
}
const browser = await launchBrowser();
try {
  const page = await browser.newPage();
  await page.route("**/*", route => route.abort());
  for (const [label, profile, concern, sqlite] of [
    ["Durable", "command_wal_durable", "w1_j", "FULL"],
    ["Relaxed", "command_wal_relaxed", "w1", "NORMAL"],
    ["Fast", "no_wal_fast", "w1", "OFF"],
  ]) {
    const mode = label.toLowerCase();
    const name = `deep_report_${mode}.html`;
    const file = artifact(name);
    const { title, sections, commands, charts, records } = await page.evaluate(html => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const rows = table => [...table.rows].map(row => [...row.cells].map(cell => cell.textContent.trim()));
      const [sections, commands] = [...doc.querySelectorAll("#run-status table")].map(rows);
      const charts = [...doc.querySelectorAll("#mongo-full .chart-meta, #collections .chart-meta, #raw-engine .chart-meta")]
        .map(node => JSON.parse(node.textContent));
      const all = [...doc.querySelectorAll("#mongo-full details")].find(el => el.querySelector("summary")?.textContent === "All raw full-sweep TSV rows");
      const [headers, ...data] = rows(all.querySelector("table"));
      const records = data.map(row => Object.fromEntries(headers.map((key, i) => [key, row[i]])))
        .filter(r => r.phase === "load_insert_many" || r.indexes === "2");
      return { title: doc.title, sections: sections.slice(1), commands: commands.slice(1), charts, records };
    }, file.toString());

    // Check the full revision as well as the abbreviated one in the title.
    const identity = file.toString().match(/<code>HEAD=([a-f0-9]{40})<\/code> <code>origin\/main=\1<\/code>/);
    assert.ok(identity, `Missing or inconsistent Git identity in ${name}`);
    result.revision ??= identity[1];
    assert.equal(identity[1], result.revision, name);
    result.build ??= result.revision.slice(0, 9);
    result.date ??= file.toString().match(/Generated (\d{4}-\d{2}-\d{2})T/)?.[1];
    assert.ok(result.date);
    assert.ok(result.build && title === `TreeDB Deep Benchmark Report (${mode}, 1MM, main@${result.build})`, title);
    assert.equal(sections.length, 7);
    assert.ok(sections.every(row => row[1] === "present"));
    assert.equal(commands.length, 20); // The renderer records its own exit only after writing this file.
    assert.ok(commands.every(row => row[1] === "0" && row[3] === "-"));
    const sweeps = commands.filter(row => row[4].includes("mongo_gateway_full_sweep_1m_expanded"));
    assert.equal(sweeps.length, 1);
    const sweep = sweeps[0][4];
    for (const flag of ["TREEDB_OPEN_MODE=standalone", "BATCH_SIZE=2500", "INSERT_PRODUCERS=8",
      "MONGO_CLIENT_MODES=driver-command-raw", `TREEDB_PROFILE=${profile}`, `MONGO_WRITE_CONCERN=${concern}`]) {
      assert.ok(sweep.split(" ").includes(flag), flag);
    }
    assert.equal(commands.filter(row => row[4].includes("collections_sqlite_canonical_1m/") &&
      row[4].includes(`-docs 1000000 -batch-size 16000`) && row[4].includes(`-profile ${profile} -sqlite-journal-mode WAL -sqlite-synchronous ${sqlite}`)).length, 3);

    // Require the exact series names and order. Native-wire, load-only and scaling
    // trials have different clients or document counts and cannot fill missing rows.
    function matrix(unit, series) {
      const matches = charts.filter(c => c.unit === unit && c.series.map(s => s.name).join("|") === series);
      assert.equal(matches.length, 1, series);
      const [{ categories, series: columns }] = matches;
      return categories.map((name, i) => [name, ...columns.map(c => {
        assert.ok(Number.isFinite(c.values[i]), name);
        const rate = Math.round(c.values[i]);
        assert.ok(rate > 0 && Number.isSafeInteger(rate));
        return rate;
      })]);
    }
    const foreground = matrix("docs/sec", "TreeDB|MongoDB");
    const settled = matrix("docs/sec", "TreeDB Settled|MongoDB Settled");
    for (const rows of [foreground, settled]) assert.deepEqual(rows.map(r => r[0]), ["0", "1", "2", "4", "8", "16", "32"]);
    const inserts = foreground.map(([n, tree, mongo], i) => [Number(n), tree, mongo, ...settled[i].slice(1)]);
    const batches = records.filter(r => r.phase === "load_insert_many");
    assert.equal(batches.length, 28);
    for (const row of batches) {
      assert.deepEqual([row.docs, row["range index"], row["batch size"], row["insert producers"],
        row["effective producers"], row["driver calls"], row["load batches"], row.source],
        ["1000000", "true", "2,500", "8", "8", "400", "400", "mongo_gateway_full_sweep_1m_expanded"]);
    }
    batchRows.set(label, batches);
    const indexed = matrix("docs/sec", "TreeDB Template V1|TreeDB BSON|TreeDB JSON|SQLite Native|SQLite JSON");
    assert.deepEqual(indexed.map(r => r[0]), ["0 Indexes", "1 Index", "2 Indexes"]);
    const collections = indexed.map((row, i) => [i, ...row.slice(1)]);
    const sha256 = createHash("sha256").update(file).digest("hex");
    const mongo = concern === "w1_j" ? "w:1, j:true" : "w:1";
    result.policies.push({ label, profile, mongo, sqlite, sha256, inserts, collections });
    files[name] = file;

    if (mode === "durable") {
      result.rawRows = matrix("ops/sec", "WAL On Fast / Checkpoint Between Tests|WAL On Fast / No Checkpoint Between Tests|Fast / Checkpoint Between Tests|Fast / No Checkpoint Between Tests");
      assert.equal(result.rawRows.length, 16);
      result.operations = {};
      result.operationsTiered = {};
      const parseIntCell = (row, key, ctx) => {
        const value = Number(row[key].replaceAll(",", ""));
        assert.ok(Number.isSafeInteger(value) && value > 0, ctx + " " + key);
        return value;
      };
      const basePhases = [
        "concurrent_id_find_one_r1", "concurrent_id_find_one_r32",
        "concurrent_email_find_one_r1", "concurrent_email_find_one_r32",
        "concurrent_age_range_indexed_limit_10_r1", "concurrent_age_range_indexed_limit_10_r32",
        "concurrent_id_update_set_w1", "concurrent_id_update_set_w16",
        "tier2_regex_anchored", "tier2_elem_match", "tier2_type_size_all", "tier2_or_negation",
      ];
      const allOpPhases = [
        ...basePhases.slice(0, 8),
        "tier1_estimated_count", "tier1_count_filtered", "tier1_distinct_indexed",
        ...basePhases.slice(8),
      ];
      const configKeys = [
        ["adapter", "treedb_bson_driver_command_raw_range_index"],
        ["nativeBson", "treedb_bson_native_wire_tcp_range_index"],
        ["nativeTemplateV1", "treedb_template_v1_native_wire_tcp_range_index"],
        ["nativeJson", "treedb_json_native_wire_tcp_range_index"],
      ];
      for (const phase of allOpPhases) {
        const byConfig = {};
        let mongoPair = null;
        for (const [alias, cfg] of configKeys) {
          const matched = records.filter(r => r.phase === phase && r.docs === "1000000" && r["range index"] === "true"
            && r["TreeDB config"] === cfg && r["Mongo config"] === "mongo_driver_command_raw_range_index");
          assert.equal(matched.length, 1, phase + " " + cfg);
          const row = matched[0];
          const pair = [parseIntCell(row, "TreeDB ops/s", phase + " " + alias), parseIntCell(row, "TreeDB p95 us", phase + " " + alias)];
          const mPair = [parseIntCell(row, "Mongo ops/s", phase + " mongo"), parseIntCell(row, "Mongo p95 us", phase + " mongo")];
          if (mongoPair) assert.deepEqual(mPair, mongoPair, phase + " mongo mismatch");
          else mongoPair = mPair;
          byConfig[alias] = pair;
        }
        result.operationsTiered[phase] = { mongo: mongoPair, ...byConfig };
        if (basePhases.includes(phase)) {
          result.operations[phase] = [byConfig.adapter[0], mongoPair[0], byConfig.adapter[1], mongoPair[1]];
        }
      }
    }
  }
} finally {
  await browser.close();
}

// Tie the HTML to the same source note and CSV before replacing either output.
// The timing CSV has a fixed schema of simple identifiers and numbers.
const note = artifact(`deep_bench_refresh_${result.date}.md`).toString();
assert.ok(note.includes(result.revision));
function readTimings(name) {
  const [header, ...lines] = artifact(name).toString().trim().split(/\r?\n/);
  const columns = header.split(",");
  assert.equal(new Set(columns).size, columns.length);
  return lines.map(line => {
    const values = line.split(",");
    assert.equal(values.length, columns.length);
    return Object.fromEntries(columns.map((key, i) => [key, values[i]]));
  });
}
// Keep the repeat check separate from the full sweep. Compare only the measured revision.
const repeatFile = `deep_bench_durable_repeats_${result.date}.csv`;
let durableSyncVerifiedByRepeats = false;
if (note.includes(`](${repeatFile})`)) {
  const pairs = readTimings(repeatFile);
  const rows = pairs.filter(row => row.revision === result.revision);
  assert.equal(rows.length, 6);
  assert.equal(new Set(rows.map(row => row.run)).size, rows.length);
  durableSyncVerifiedByRepeats = rows.every(row =>
    /^\d+$/.test(row.treedb_sync_calls ?? "") && Number(row.treedb_sync_calls) > 0 &&
    /^\d+$/.test(row.treedb_sync_ns ?? "") && Number(row.treedb_sync_ns) > 0
  );
  function summarize(engine) {
    const rates = rows.map(row => {
      const ms = Number(row[`${engine}_settled_ms`]);
      const rate = Number(row[`${engine}_settled_docs_s`]);
      assert.ok(ms > 0 && rate > 0 && Math.abs(1e9 / rate - ms) < 0.002);
      return rate;
    }).sort((a, b) => a - b);
    const mid = rates.length / 2;
    return { min: Math.round(rates[0]), median: Math.round((rates[mid - 1] + rates[mid]) / 2), max: Math.round(rates.at(-1)) };
  }
  result.repeats = { count: rows.length, tree: summarize("treedb"), mongo: summarize("mongo") };
}
const loads = readTimings(`deep_bench_inserts_${result.date}.csv`);
assert.equal(loads.length, 105);
for (const policyObj of result.policies) {
  const { label, inserts, profile, sha256 } = policyObj;
  assert.ok(note.includes(sha256), `Missing ${label} digest`);
  policyObj.nativeInserts = [];
  for (const [extra, tree, mongo, treeSettled, mongoSettled] of inserts) {
    const group = loads.filter(r => r.tier === label.toLowerCase() && r.extra_indexes === String(extra));
    assert.deepEqual(group.map(r => [r.engine, r.client, r.format].join("/")).sort(), [
      "mongo/driver-command-raw/bson", "treedb/driver-command-raw/bson",
      "treedb/native-wire-tcp/bson", "treedb/native-wire-tcp/json", "treedb/native-wire-tcp/template-v1",
    ]);
    for (const r of group) {
      const policy = r.engine === "mongo" ? (label === "Durable" ? "w1_j" : "w1") : profile;
      assert.deepEqual([r.policy, r.documents, r.batch_size, r.producers], [policy, "1000000", "2500", "8"]);
      // The HTML repeats the same MongoDB baseline for all four TreeDB client/format pairs.
      const config = `treedb_${r.format.replace("-", "_")}_${r.client.replaceAll("-", "_")}_range_index`;
      const mongo = r.engine === "mongo";
      const sync = [r.command_wal_file_sync_calls, r.command_wal_file_sync_ns, r.command_wal_file_sync_errors];
      if (mongo) assert.deepEqual(sync, ["", "", ""]);
      else if (label === "Durable" && sync.every(value => value === "")) {
        assert.ok(durableSyncVerifiedByRepeats, `Blank Durable sync telemetry without verified repeats in ${repeatFile}`);
      } else {
        assert.ok(sync.every(value => /^\d+$/.test(value) && Number.isSafeInteger(Number(value))));
        assert.equal(r.command_wal_file_sync_errors, "0");
        assert.equal(Number(r.command_wal_file_sync_calls) > 0, Number(r.command_wal_file_sync_ns) > 0);
        assert.equal(Number(r.command_wal_file_sync_calls) > 0, label === "Durable");
      }
      const pairs = batchRows.get(label).filter(row => row.indexes === String(extra) &&
        row["Mongo config"] === "mongo_driver_command_raw_range_index" && (mongo || row["TreeDB config"] === config));
      assert.equal(pairs.length, mongo ? 4 : 1, config);
      const [p50, p95, p99] = [r.batch_p50_us, r.batch_p95_us, r.batch_p99_us].map(Number);
      assert.ok([p50, p95, p99].every(Number.isSafeInteger) && p50 > 0 && p50 <= p95 && p95 <= p99);
      const side = mongo ? "Mongo" : "TreeDB";
      for (const row of pairs) {
        assert.equal(Number(row[`${side} p95 us`].replaceAll(",", "")), p95);
        assert.equal(Number(row[`${side} ops/s`].replaceAll(",", "")), Number(r.foreground_docs_s));
      }
      const [reply, flush, settled] = [r.foreground_ms, r.flush_ms, r.settled_ms].map(Number);
      assert.ok(reply > 0 && flush > 0 && Math.abs(reply + flush - settled) <= 0.002);
      // Milliseconds are truncated or rounded to 3 decimals; rates are rounded to whole docs/s.
      for (const [ms, rate] of [[reply, r.foreground_docs_s], [settled, r.settled_docs_s]]) {
        const docsTimes1000 = Number(r.documents) * 1000;
        const minRate = Math.round(docsTimes1000 / (ms + 0.001));
        const maxRate = Math.round(docsTimes1000 / Math.max(ms - 0.0005, 1e-6));
        assert.ok(Number.isSafeInteger(Number(rate)) && Number(rate) >= minRate && Number(rate) <= maxRate, label + " " + extra);
      }
    }
    for (const [engine, reply, settled] of [["treedb", tree, treeSettled], ["mongo", mongo, mongoSettled]]) {
      const paired = group.filter(r => r.engine === engine && r.client === "driver-command-raw" && r.format === "bson");
      assert.equal(paired.length, 1);
      const [r] = paired;
      assert.deepEqual([Number(r.foreground_docs_s), Number(r.settled_docs_s)], [reply, settled], `${label} ${extra} ${engine}`);
    }
    const pickNative = format => {
      const matched = group.filter(r => r.engine === "treedb" && r.client === "native-wire-tcp" && r.format === format);
      assert.equal(matched.length, 1, `${label} ${extra} native ${format}`);
      return [Number(matched[0].foreground_docs_s), Number(matched[0].settled_docs_s)];
    };
    policyObj.nativeInserts.push([extra, ...pickNative("bson"), ...pickNative("template-v1"), ...pickNative("json")]);
  }
}

// One row per line keeps changes reviewable. Freeze ZIP timestamps for reproducibility.
try {
  const existing = JSON.parse(readFileSync("src/data/deep-reports.json", "utf8"));
  if (existing?.rawMeta?.date && result.date && existing.rawMeta.date > result.date && Array.isArray(existing.rawRows) && existing.rawRows.length === 16) {
    result.rawMeta = existing.rawMeta;
    result.rawRows = existing.rawRows;
  }
} catch (err) {
  if (err?.code !== "ENOENT") throw err;
}
const json = JSON.stringify(result, null, 2).replace(/\[\n[^\[\]]+?\n +\]/g, row =>
  "[" + JSON.parse(row).map(value => JSON.stringify(value)).join(", ") + "]");
assert.deepEqual(JSON.parse(json), result);
writeFileSync("src/data/deep-reports.json", json + "\n");
writeFileSync("public/treedb-deep-reports.zip", zipSync(files, { mtime: new Date(2026, 0, 1) }));
