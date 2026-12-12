import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { unzipSync } from "fflate";
import {
  policies, mongoComparison, engineBuild, engineSource, engineHighlights, operationRates, rawRates,
  reportZip, insertTimings, insertExample, operationExample, repeatSource, repeatSummary, runConditions, count,
} from "../src/data/engine.mjs";

test("The deep report pairs the same client path, index count and timing window", () => {
  assert.equal(engineBuild, "ed5ec52c2");
  assert.match(engineSource, /68740a55e23aa4aefeb43dd8929219908af6ff2f\/docs\/benchmarks\/deep_bench_refresh_2026-12-12\.md$/);
  assert.deepEqual(policies.map(p => [p.profile, p.mongo, p.sqlite]), [
    ["command_wal_durable", "w:1, j:true", "FULL"],
    ["command_wal_relaxed", "w:1", "NORMAL"],
    ["no_wal_fast", "w:1", "OFF"],
  ]);
  for (const [i, p] of policies.entries()) {
    assert.deepEqual(p.inserts.map(row => row[0]), [0, 1, 2, 4, 8, 16, 32]);
    assert.deepEqual(p.collections.map(row => row[0]), [0, 1, 2]);
    const [settled, foreground] = mongoComparison[i].views;
    for (const [j, [n, tree, mongo, treeSettled, mongoSettled]] of p.inserts.entries()) {
      assert.deepEqual(foreground.rows[j], { label: String(n), result: tree, baseline: mongo });
      assert.deepEqual(settled.rows[j], { label: String(n), result: treeSettled, baseline: mongoSettled });
    }
  }
  assert.deepEqual(policies[0].inserts[2], [2, 1057058, 364086, 738415, 288546]);
  assert.deepEqual(policies[1].inserts[2], [2, 1669312, 430651, 453910, 318809]);
  assert.deepEqual(policies[2].inserts[2], [2, 2005790, 413321, 478628, 301516]);
  assert.deepEqual(policies[0].inserts.filter(([, , , a, b]) => a > b).map(([n]) => n), [1, 2, 4, 8, 16, 32]);
  assert.equal(rawRates.rows.length, 16);
  assert.deepEqual(rawRates.rows.find(([name]) => name === "Batch Write"),
    ["Batch Write", "4,359,681", "4,137,425", "9,191,328", "10,883,249"]);
  assert.deepEqual([engineHighlights.treeJSON, engineHighlights.sqliteJSON], ["1,016,673", "207,211"]);
  assert.deepEqual(operationRates.rows[1],
    ["ID lookup · 32 readers", "76,250", "138,570", "739", "379"]);
  assert.deepEqual(operationRates.rows[7],
    ["Update by ID · 16 writers", "2,383", "6,637", "8,732", "2,513"]);
  assert.deepEqual(operationRates.rows[11],
    ["OR with negation", "2,519", "70", "441", "131,398"]);
  assert.equal(repeatSource, engineSource + "#repeating-durable-inserts");
  assert.ok(repeatSummary.includes("Durable load with two extra indexes 6 times"));
  assert.ok(repeatSummary.includes("TreeDB reached a median of 505,259 docs/s (range 200,765–849,921)"));
  assert.ok(repeatSummary.includes("MongoDB reached a median of 216,487 docs/s (range 94,364–290,844)"));
});

test("download includes the exact three reports for the measured build", () => {
  const files = unzipSync(readFileSync("dist" + reportZip));
  assert.equal(Object.keys(files).length, 3);
  for (const { report, sha256, label } of policies) {
    const name = report.split("/").pop();
    const file = files[name];
    assert.ok(file, name);
    assert.equal(createHash("sha256").update(file).digest("hex"), sha256, name);
    const mode = label.toLowerCase();
    assert.ok(Buffer.from(file).toString().includes(`TreeDB Deep Benchmark Report (${mode}, 1MM, main@${engineBuild})`));
  }
});

test("HTML and machine-readable results keep the same evidence and scope", () => {
  const read = file => readFileSync("dist/" + file, "utf-8");
  for (const file of ["benchmarks/index.html", "benchmarks.md", "llms-full.txt"]) {
    const content = read(file);
    for (const { report, inserts, collections } of policies) {
      assert.ok(content.includes(report), file);
      for (const row of [...inserts, ...collections]) {
        for (const value of row.slice(1)) assert.ok(content.includes(count(value)), file + " " + value);
      }
    }
    assert.equal(operationRates.rows.length, 12);
    for (const row of [...operationRates.rows, ...rawRates.rows]) {
      for (const value of row) assert.ok(content.includes(value), file + " " + value);
    }
    for (const token of [engineSource, engineBuild, reportZip, insertTimings, insertExample, operationExample, repeatSource, repeatSummary, runConditions, "age_1", "p95"]) {
      assert.ok(content.includes(token), file + " " + token);
    }
    assert.doesNotMatch(content, /1,904,762|41\/42 foreground|105\/105 clean/);
  }
  for (const file of ["engine/index.html", "engine.md"]) {
    assert.ok(read(file).includes(engineHighlights.treeJSON) && read(file).includes(engineHighlights.sqliteJSON));
  }
  const row = read("benchmarks/index.html").split("Concurrent primary key reads")[1].split("</tr>")[0];
  assert.ok(row.includes("4.94M ops/s") && !row.includes("242,014"));
});

test("the range example includes the lower key and stops before the upper key", async () => {
  const { scanSteps, scanOutput, scanProgram } = await import("../src/data/go.mjs");
  const { examples, engineLinks } = await import("../src/content/engine-examples.ts");
  assert.equal(scanOutput, "city:hnl Honolulu\ncity:lih Lihue");
  assert.ok(scanProgram.includes('db.Iterator([]byte("city:hnl"), []byte("city:ogg"))'));
  assert.ok(scanProgram.includes("defer it.Close()") && scanProgram.includes("it.Error()"));
  assert.equal(examples[1].id, "eng-mongo");
  assert.equal(examples[2].id, "eng-native");
  for (const path of ["engine/index.html", "engine.md"]) {
    const text = readFileSync("dist/" + path, "utf8").replaceAll("&quot;", '"')
      .replaceAll("&lt;", "<").replaceAll("&gt;", ">");
    for (const { code } of [...scanSteps, ...examples]) assert.ok(text.includes(code), path + " " + code);
    assert.ok(text.includes(scanOutput));
    assert.ok(text.includes(engineLinks.gateway));
    assert.ok(text.includes("directConnection=true"));
  }
});
