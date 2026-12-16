import run from "./deep-reports.json" with { type: "json" };

// The report commit is newer than the build that produced the measurements.
export const engineBuild = run.build;
const reports = `https://github.com/tree-db/treedb-bench/blob/${run.commit}/docs/benchmarks/`;
export const reportDate = new Date(run.date).toLocaleDateString("en-US", { timeZone: "UTC", dateStyle: "long" });
export const engineSource = reports + `deep_bench_refresh_${run.date}.md`;
export const insertTimings = reports + `deep_bench_inserts_${run.date}.csv`;
export const reportZip = "/treedb-deep-reports.zip";

// Inserts pair raw BSON drivers in the 1M sweep. Each pair is TreeDB then MongoDB,
// first at the client reply and then after the final flush. See the offline importer.
export const policies = run.policies.map(p => ({
  ...p, report: reports + `deep_report_${p.label.toLowerCase()}.html`,
}));

/** @param {number} n */
export const count = n => n.toLocaleString("en-US");

/** @param {number} a @param {number} b */
const ratioText = (a, b) => (a / b).toFixed(2) + "×";

// unified-bench uses a different pair of profiles from the collection sweep.
// Each pair of columns varies checkpointing *between* tests.
const rawHeaders = ["Operation", "WAL on · checkpoint", "WAL on · no checkpoint", "Fast · checkpoint", "Fast · no checkpoint"];
const rawMeta = "rawMeta" in run ? run.rawMeta : null;
const rawMetaDate = rawMeta
  ? new Date(rawMeta.date).toLocaleDateString("en-US", { timeZone: "UTC", dateStyle: "long" })
  : null;
export const rawSetup = rawMeta
  ? `Refreshed ${rawMetaDate} on treedb@${rawMeta.engineBuild} (treedb-bench@${rawMeta.benchCommit}) using 800,000 mixed-length keys and 128-byte values on the same Ryzen 7 9700X NVMe host. Profiles are wal_on_fast and fast; checkpoints run between tests in the marked columns.`
  : "This separate test in the durable report used 800,000 mixed-length keys and 128-byte values. Its profiles were wal_on_fast and fast. Checkpoints run between tests in the marked columns.";

/** @param {string} op */
function rawRowRangeM(op) {
  const row = run.rawRows.find(([name]) => name === op);
  if (!row) throw new Error(`Missing rawRows entry: ${op}`);
  const vals = row.slice(1).map(Number);
  const lo = (Math.min(...vals) / 1e6).toFixed(2);
  const hi = (Math.max(...vals) / 1e6).toFixed(2);
  return `${lo}M–${hi}M`;
}
export const rawSummary = `${rawRowRangeM("Batch Write")} ops/s batch writes, ${rawRowRangeM("Random Read Parallel")} parallel reads and ${rawRowRangeM("Full Scan")} full scans across 800,000 keys.`;

/** @param {string[]} headers */
function numericColumns([first, ...rates]) {
  return [first, ...rates.map(content => ({ content, align: /** @type {const} */ ("numeric") }))];
}

const formattedRaw = run.rawRows.map(row => row.map(v => typeof v === "number" ? count(v) : v));
/** @type {import("./table.ts").TableData} */
export const rawRates = {
  caption: "Raw TreeDB engine · operations per second",
  stickyFirst: true,
  columns: numericColumns(rawHeaders),
  rows: formattedRaw,
};

// First-class paired bar comparison for Raw KV operations (WAL on vs. Fast).
export const rawEngineComparison = [
  {
    label: "Checkpoint between tests",
    views: [
      {
        label: "800,000 keys · 128 B values",
        setup: "Profiles wal_on_fast (WAL on) and fast (WAL off). A checkpoint runs between operations.",
        description: "Higher ops/s is better. Bars scale per operation because scan and point-read speeds span two orders of magnitude.",
        rows: run.rawRows.map(([op, walCkpt, , fastCkpt]) => ({
          label: String(op),
          baseline: Number(walCkpt),
          result: Number(fastCkpt),
        })),
      },
    ],
  },
  {
    label: "No checkpoint between tests",
    views: [
      {
        label: "800,000 keys · 128 B values",
        setup: "Profiles wal_on_fast (WAL on) and fast (WAL off). Operations run back-to-back without an intervening checkpoint.",
        description: "Higher ops/s is better. Bars scale per operation because scan and point-read speeds span two orders of magnitude.",
        rows: run.rawRows.map(([op, , walNoCkpt, , fastNoCkpt]) => ({
          label: String(op),
          baseline: Number(walNoCkpt),
          result: Number(fastNoCkpt),
        })),
      },
    ],
  },
];

/** @param {typeof policies[number]} policy */
function mongoViews(policy) {
  const setup = `TreeDB ${policy.profile} · MongoDB ${policy.mongo}` +
    (policy.profile === "no_wal_fast" ? " · TreeDB logging disabled. Durability differs." : "");
  return [
    {
      label: "Final flush",
      description: "Includes the TreeDB flush and checkpoint or MongoDB fsync.",
      rows: policy.inserts.map(([indexes, , , tree, mongo]) => ({ label: String(indexes), baseline: mongo, result: tree })),
    },
    {
      label: "Client reply",
      description: "Stops when the client receives the last acknowledgement, before the final flush.",
      rows: policy.inserts.map(([indexes, tree, mongo]) => ({ label: String(indexes), baseline: mongo, result: tree })),
    },
  ].map(view => ({ ...view, setup }));
}

export const mongoComparison = policies.map(policy => ({ label: policy.label, views: mongoViews(policy) }));

// 3-way insert comparison: MongoDB 9.0.8 vs. TreeDB Mongo Adapter vs. TreeDB Native.
const nativeInsertFormats = [
  { label: "BSON (same format)", fgCol: 1, settledCol: 2, tag: "native-wire-tcp · BSON" },
  { label: "Template V1", fgCol: 3, settledCol: 4, tag: "native-wire-tcp · template-v1" },
  { label: "JSON", fgCol: 5, settledCol: 6, tag: "native-wire-tcp · JSON" },
];

export const mongoInsertTiered = {
  controls: [
    { label: "Write policy", options: policies.map(p => p.label) },
    { label: "Timing", options: ["Final flush", "Client reply"] },
    { label: "Native format", options: nativeInsertFormats.map(f => f.label) },
  ],
  panels: policies.flatMap(policy => {
    const baseSetup = `TreeDB ${policy.profile} · MongoDB ${policy.mongo}` +
      (policy.profile === "no_wal_fast" ? " · TreeDB logging disabled. Durability differs." : "");
    return [
      {
        timing: "Final flush",
        description: "Includes TreeDB FlushAll() + Checkpoint() or MongoDB fsync:1.",
        adapterIdx: 3,
        mongoIdx: 4,
        nativeCol: (/** @type {typeof nativeInsertFormats[number]} */ f) => f.settledCol,
      },
      {
        timing: "Client reply",
        description: "Stops when the client receives the final acknowledgement, before the final flush.",
        adapterIdx: 1,
        mongoIdx: 2,
        nativeCol: (/** @type {typeof nativeInsertFormats[number]} */ f) => f.fgCol,
      },
    ].flatMap(view => nativeInsertFormats.map(fmt => ({
      title: `${policy.label} · ${view.timing} · Native ${fmt.label}`,
      description: view.description,
      setup: `${baseSetup} · Step 1 uses MongoDB driver (driver-command-raw) · Step 2 uses ${fmt.tag}`,
      rows: policy.inserts.map((row, idx) => {
        const nativeRow = policy.nativeInserts[idx];
        return {
          label: String(row[0]),
          baseline: row[view.mongoIdx],
          adapter: row[view.adapterIdx],
          native: nativeRow[view.nativeCol(fmt)],
        };
      }),
    })));
  }),
};

const durable = policies[0];
const [, , , tree, mongo] = durable.inserts[2];
const [, , nativeBsonSettled2] = durable.nativeInserts[2];
const [, , nativeBsonSettled0] = durable.nativeInserts[0];
const [, , , treeJSON, , sqliteJSON] = durable.collections[2];
const [, , , durableAdapter0, durableMongo0] = durable.inserts[0];
const [, , , durableAdapter32, durableMongo32] = durable.inserts[6];
const [, , fastNativeBson0] = policies[2].nativeInserts[0];

export const engineHighlights = {
  tree: count(tree), mongo: count(mongo),
  ratio: ratioText(tree, mongo),
  nativeBson2: count(nativeBsonSettled2),
  nativeBson2Ratio: ratioText(nativeBsonSettled2, mongo),
  nativeBson0: count(nativeBsonSettled0),
  fastNativeBson0: count(fastNativeBson0),
  treeJSON: count(treeJSON), sqliteJSON: count(sqliteJSON),
  jsonRatio: ratioText(treeJSON, sqliteJSON),
};

/** @type {import("./table.ts").TableData} */
export const collectionRates = {
  caption: "Collection inserts per second by storage format and SQLite synchronous setting",
  stickyFirst: true,
  columns: numericColumns(["Indexes", "TreeDB template-v1", "TreeDB BSON", "TreeDB JSON", "SQLite columns", "SQLite JSON"]),
  groups: policies.map(policy => ({
    title: `${policy.label} · ${policy.profile} · SQLite WAL / ${policy.sqlite}`,
    rows: policy.collections.map(row => row.map(count)),
  })),
};

// First-class paired bar comparison for Embedded Collections vs. SQLite across all 3 policies and formats.
export const collectionComparison = policies.map(policy => ({
  label: `${policy.label} (SQLite ${policy.sqlite})`,
  views: [
    {
      label: "JSON vs. SQLite JSON",
      setup: `TreeDB ${policy.profile} (JSON) · SQLite WAL / ${policy.sqlite} (JSON) · 1M documents, batches of 16,000`,
      description: "Same JSON document payload stored in embedded TreeDB collections and SQLite.",
      rows: policy.collections.map(([indexes, , , tJson, , sJson]) => ({
        label: indexes === 1 ? "1 index" : `${indexes} indexes`,
        baseline: sJson,
        result: tJson,
      })),
    },
    {
      label: "Template V1 vs. SQLite columns",
      setup: `TreeDB ${policy.profile} (template-v1) · SQLite WAL / ${policy.sqlite} (typed columns) · 1M documents, batches of 16,000`,
      description: "Compact TreeDB template-v1 encoding paired with SQLite native typed columns.",
      rows: policy.collections.map(([indexes, tTmpl, , , sCol]) => ({
        label: indexes === 1 ? "1 index" : `${indexes} indexes`,
        baseline: sCol,
        result: tTmpl,
      })),
    },
    {
      label: "BSON vs. SQLite JSON",
      setup: `TreeDB ${policy.profile} (BSON) · SQLite WAL / ${policy.sqlite} (JSON) · 1M documents, batches of 16,000`,
      description: "TreeDB native BSON document storage paired with SQLite JSON.",
      rows: policy.collections.map(([indexes, , tBson, , , sJson]) => ({
        label: indexes === 1 ? "1 index" : `${indexes} indexes`,
        baseline: sJson,
        result: tBson,
      })),
    },
  ],
}));

// Read and update phases from the same durable, two-extra-index driver pair.
// The separate scaling suite uses a smaller dataset and different clients.
const ops = run.operations;
const opsTiered = run.operationsTiered;
const operationHeaders = ["Operation", "MongoDB ops/s", "TreeDB ops/s", "MongoDB p95 (microseconds)", "TreeDB p95 (microseconds)"];
/** @param {string} label @param {number[]} pair */
function operation(label, [treeRate, mongoRate, treeP95, mongoP95]) {
  return [label, ...[mongoRate, treeRate, mongoP95, treeP95].map(count)];
}
const operationRows = [
  operation("ID lookup · 1 reader", ops.concurrent_id_find_one_r1),
  operation("ID lookup · 32 readers", ops.concurrent_id_find_one_r32),
  operation("Email lookup · 1 reader", ops.concurrent_email_find_one_r1),
  operation("Email lookup · 32 readers", ops.concurrent_email_find_one_r32),
  operation("Age range · 1 reader", ops.concurrent_age_range_indexed_limit_10_r1),
  operation("Age range · 32 readers", ops.concurrent_age_range_indexed_limit_10_r32),
  operation("Update by ID · 1 writer", ops.concurrent_id_update_set_w1),
  operation("Update by ID · 16 writers", ops.concurrent_id_update_set_w16),
  operation("Email prefix", ops.tier2_regex_anchored),
  operation("Array element match", ops.tier2_elem_match),
  operation("Array and age filters", ops.tier2_type_size_all),
  operation("OR with negation", ops.tier2_or_negation),
];
/** @type {import("./table.ts").TableData} */
export const operationRates = {
  caption: "Durable BSON reads, updates and filters with two extra indexes",
  variant: "comparison",
  columns: numericColumns(operationHeaders),
  rows: operationRows,
};

const tieredOperationGroups = [
  {
    title: "Point and range reads",
    items: [
      { key: "concurrent_id_find_one_r1", name: "ID lookup", meta: "1 reader" },
      { key: "concurrent_id_find_one_r32", name: "ID lookup", meta: "32 readers" },
      { key: "concurrent_email_find_one_r1", name: "Email lookup", meta: "1 reader" },
      { key: "concurrent_email_find_one_r32", name: "Email lookup", meta: "32 readers" },
      { key: "concurrent_age_range_indexed_limit_10_r1", name: "Age range (limit 10)", meta: "1 reader" },
      { key: "concurrent_age_range_indexed_limit_10_r32", name: "Age range (limit 10)", meta: "32 readers" },
    ],
  },
  {
    title: "Durable writes and index counts",
    items: [
      { key: "concurrent_id_update_set_w1", name: "Update by ID", meta: "1 writer" },
      { key: "concurrent_id_update_set_w16", name: "Update by ID", meta: "16 writers" },
      { key: "tier1_estimated_count", name: "Estimated count", meta: "1 client" },
      { key: "tier1_count_filtered", name: "Filtered count (age)", meta: "1 client" },
      { key: "tier1_distinct_indexed", name: "Distinct indexed (city)", meta: "1 client" },
    ],
  },
  {
    title: "Complex single-client filters",
    items: [
      { key: "tier2_regex_anchored", name: "Email prefix ($regex)", meta: "1 client" },
      { key: "tier2_elem_match", name: "Array element match", meta: "1 client" },
      { key: "tier2_type_size_all", name: "Array and age filters", meta: "1 client" },
      { key: "tier2_or_negation", name: "OR with negation", meta: "1 client" },
    ],
  },
];

const nativeOpFormats = [
  { key: "nativeBson", label: "BSON (same format)", note: "All three engines store and return BSON documents." },
  { key: "nativeTemplateV1", label: "Template V1 (compact native)", note: "Step 2 uses TreeDB’s compact template-v1 binary encoding over native-wire-tcp." },
];

export const operationMatrix = {
  controls: [
    { label: "Native format", options: nativeOpFormats.map(f => f.label) },
    { label: "Metric", options: ["Throughput (ops/s)", "p95 latency (µs)"] },
  ],
  panels: nativeOpFormats.flatMap(fmt => [
    {
      metric: /** @type {const} */ ("throughput"),
      formatLabel: fmt.label,
      title: `Throughput (ops/s) · Native ${fmt.label}`,
      description: `Higher ops/s is better. Each cell also shows p95 latency (µs) underneath. ${fmt.note}`,
      setup: "1,000,000 documents · 2 extra indexes (email unique, city) + age_1 · Durable (command_wal_durable vs. MongoDB w:1, j:true)",
      groups: tieredOperationGroups.map(group => ({
        title: group.title,
        rows: group.items.map(item => {
          const rec = opsTiered[/** @type {keyof typeof opsTiered} */ (item.key)];
          const nat = rec[/** @type {"nativeBson" | "nativeTemplateV1"} */ (fmt.key)];
          return {
            name: item.name,
            meta: item.meta,
            mongo: { ops: rec.mongo[0], p95: rec.mongo[1] },
            adapter: { ops: rec.adapter[0], p95: rec.adapter[1] },
            native: { ops: nat[0], p95: nat[1] },
          };
        }),
      })),
    },
    {
      metric: /** @type {const} */ ("latency"),
      formatLabel: fmt.label,
      title: `p95 latency (µs) · Native ${fmt.label}`,
      description: `Lower p95 latency is better (speedup ratio = MongoDB p95 / TreeDB p95). Each cell also shows throughput (ops/s) underneath. ${fmt.note}`,
      setup: "1,000,000 documents · 2 extra indexes (email unique, city) + age_1 · Durable (command_wal_durable vs. MongoDB w:1, j:true)",
      groups: tieredOperationGroups.map(group => ({
        title: group.title,
        rows: group.items.map(item => {
          const rec = opsTiered[/** @type {keyof typeof opsTiered} */ (item.key)];
          const nat = rec[/** @type {"nativeBson" | "nativeTemplateV1"} */ (fmt.key)];
          return {
            name: item.name,
            meta: item.meta,
            mongo: { ops: rec.mongo[0], p95: rec.mongo[1] },
            adapter: { ops: rec.adapter[0], p95: rec.adapter[1] },
            native: { ops: nat[0], p95: nat[1] },
          };
        }),
      })),
    },
  ]),
};

const id32 = opsTiered.concurrent_id_find_one_r32;
const age32 = opsTiered.concurrent_age_range_indexed_limit_10_r32;
const upd16 = opsTiered.concurrent_id_update_set_w16;
const countFilt = opsTiered.tier1_count_filtered;
const distCity = opsTiered.tier1_distinct_indexed;

export const adoptionPath = {
  title: "Two-step migration from MongoDB",
  lead: "Switch immediately to the drop-in MongoDB adapter with zero application code changes, then graduate hot paths to the TreeDB native client for the largest lift.",
  footnote: "Go native client (native-wire-tcp) is available today; TypeScript, Python, Rust and Java native SDKs are on the roadmap.",
  steps: [
    {
      id: "baseline",
      kicker: "Baseline",
      title: "MongoDB 9.0.8",
      subtitle: "Standard wire protocol · w:1, j:true durable",
      tone: /** @type {const} */ ("baseline"),
      metrics: [
        { label: "Durable inserts (2 extra idx)", value: `${count(mongo)} docs/s`, detail: "Settled after fsync" },
        { label: "ID lookup (32 readers)", value: `${count(id32.mongo[0])} ops/s`, detail: `${count(id32.mongo[1])} µs p95` },
        { label: "Age range (32 readers)", value: `${count(age32.mongo[0])} ops/s`, detail: `${count(age32.mongo[1])} µs p95` },
        { label: "Filtered count (age range)", value: `${count(countFilt.mongo[0])} ops/s`, detail: `${count(countFilt.mongo[1])} µs p95` },
      ],
    },
    {
      id: "adapter",
      kicker: "Step 1 · Zero code changes",
      title: "TreeDB Mongo Adapter",
      subtitle: "Point existing MongoDB drivers at treedb-mongo-gateway",
      tone: /** @type {const} */ ("adapter"),
      cta: { label: "Run the MongoDB adapter", href: "/engine#eng-mongo" },
      metrics: [
        { label: "Durable inserts (2 extra idx)", value: `${count(tree)} docs/s`, detail: `${ratioText(tree, mongo)} · ${ratioText(durableAdapter0, durableMongo0)}–${ratioText(durableAdapter32, durableMongo32)} on 0–32 idx` },
        { label: "ID lookup (32 readers)", value: `${count(id32.adapter[0])} ops/s`, detail: `${ratioText(id32.adapter[0], id32.mongo[0])} · ${count(id32.adapter[1])} µs p95` },
        { label: "Age range (32 readers)", value: `${count(age32.adapter[0])} ops/s`, detail: `${ratioText(age32.adapter[0], age32.mongo[0])} · ${count(age32.adapter[1])} µs p95` },
        { label: "Filtered count (age range)", value: `${count(countFilt.adapter[0])} ops/s`, detail: `${ratioText(countFilt.adapter[0], countFilt.mongo[0])} · ${count(countFilt.adapter[1])} µs p95` },
      ],
    },
    {
      id: "native",
      kicker: "Step 2 · Largest lift",
      title: "TreeDB Native Client",
      subtitle: "Graduate hot paths to treedb-native-server (native-wire-tcp)",
      tone: /** @type {const} */ ("native"),
      cta: { label: "Connect with TreeDB Native", href: "/engine#eng-native" },
      metrics: [
        { label: "Durable inserts (2 extra idx)", value: `${count(nativeBsonSettled2)} docs/s`, detail: `${ratioText(nativeBsonSettled2, mongo)} BSON · ${count(nativeBsonSettled0)} @ 0 idx` },
        { label: "ID lookup (32 readers)", value: `${count(id32.nativeBson[0])} ops/s`, detail: `${ratioText(id32.nativeBson[0], id32.mongo[0])} · ${count(id32.nativeBson[1])} µs BSON · ${count(id32.nativeTemplateV1[0])} T1` },
        { label: "Age range (32 readers)", value: `${count(age32.nativeBson[0])} ops/s`, detail: `${ratioText(age32.nativeBson[0], age32.mongo[0])} · ${count(age32.nativeBson[1])} µs p95` },
        { label: "Filtered count (age range)", value: `${count(countFilt.nativeBson[0])} ops/s`, detail: `${ratioText(countFilt.nativeBson[0], countFilt.mongo[0])} · ${count(countFilt.nativeBson[1])} µs p95` },
      ],
    },
  ],
};

export const enginePageTieredSummary = {
  controls: [{ label: "Workload", options: ["Durable · 2 extra indexes"] }],
  panels: [
    {
      title: "Durable · Final flush · 1M BSON documents",
      description: "Same Ryzen 7 9700X NVMe host (command_wal_durable vs. MongoDB w:1, j:true).",
      setup: "Left to right: MongoDB 9.0.8 baseline → Step 1 TreeDB Mongo Adapter (zero code changes) → Step 2 TreeDB Native BSON.",
      rows: [
        { label: "2 extra indexes", baseline: mongo, adapter: tree, native: nativeBsonSettled2 },
      ],
    },
  ],
};

export const documentQueriesSummary = `32-reader ID lookups reach ${count(id32.adapter[0])} ops/s on the Mongo Adapter and ${count(id32.nativeBson[0])} BSON / ${count(id32.nativeTemplateV1[0])} Template V1 (${count(id32.nativeTemplateV1[1])} µs p95) on TreeDB Native vs. ${count(id32.mongo[0])} on MongoDB.`;
export const operationSetup = `All three paths ran against one million documents indexed by ID, age, email and city. Range queries returned up to ten documents. In Durable 16-writer updates, the Mongo adapter coalescer currently leads native-wire-tcp (${count(upd16.adapter[0])} vs. ${count(upd16.nativeBson[0])} ops/s); MongoDB still leads single-client anchored regex, array element match and OR-with-negation filters.`;
const [treeReads, mongoReads] = ops.concurrent_id_find_one_r32;
const [treeFilter, mongoFilter] = ops.tier2_or_negation;
export const operationExample = `With 32 readers, TreeDB handled ${count(treeReads)} ID lookups/s via the Mongo Adapter and ${count(id32.nativeBson[0])} via TreeDB Native BSON (${count(id32.nativeTemplateV1[0])} Template V1) vs. ${count(mongoReads)} for MongoDB. For the single-client OR filter with negation, MongoDB handled ${count(mongoFilter)} queries/s vs. ${count(treeFilter)} via the adapter and ${count(opsTiered.tier2_or_negation.nativeBson[0])} via Native BSON.`;
export const operationTiming = "Higher throughput and lower p95 latency are better. For each operation, 95% of calls finished within the microsecond time shown under p95. Each test ran for a fixed duration, so call counts can differ.";
export const insertSetup = "Every run sent 1,000,000 documents in batches of 2,500 from eight producers with _id and age_1 enabled, adding up to 32 extra indexes (first unique email, second city).";
const [, relaxedReply, , relaxedSettled] = policies[1].inserts[2];
export const insertExample = `In Relaxed mode with two extra indexes, TreeDB acknowledged ${count(relaxedReply)} docs/s. Counting the final flush brings that rate to ${count(relaxedSettled)} docs/s for the same million documents.`;
export const repeatSource = engineSource + "#repeating-durable-inserts";
const repeats = run.repeats;
export const repeatSummary = repeats
  ? `We repeated the Durable load with two extra indexes ${repeats.count} times on this build. Including the final flush, TreeDB Mongo Adapter reached a median of ${count(repeats.tree.median)} docs/s (range ${count(repeats.tree.min)}–${count(repeats.tree.max)}). MongoDB reached a median of ${count(repeats.mongo.median)} docs/s (range ${count(repeats.mongo.min)}–${count(repeats.mongo.max)}).`
  : "";
export const runConditions = "The full sweep ran each configuration once with filesystem quiescing between cells. The NVMe drive was 46–47% full after fstrim at the start of the three runs.";
export const engineSummary = `[${reportDate} report](${engineSource}) · build ${engineBuild}. One million documents on a Ryzen 7 9700X with NVMe.

- **MongoDB 9.0.8 vs. TreeDB Mongo Adapter vs. TreeDB Native (durable writes).** ${insertSetup} With two extra indexes and the final checkpoint or fsync, MongoDB wrote ${engineHighlights.mongo} docs/s, TreeDB Mongo Adapter wrote ${engineHighlights.tree} docs/s (${engineHighlights.ratio}, zero application code changes), and TreeDB Native BSON wrote ${engineHighlights.nativeBson2} docs/s (${engineHighlights.nativeBson2Ratio}). ${runConditions}${repeatSummary ? ` ${repeatSummary} [See all repeats](${repeatSource}).` : ""}
- **SQLite, durable JSON inserts.** Two indexes, batches of 16,000. TreeDB ${engineHighlights.treeJSON} docs/s vs. SQLite ${engineHighlights.sqliteJSON} docs/s (${engineHighlights.jsonRatio}) with command_wal_durable and SQLite WAL / FULL.`;

const tieredMdRows = tieredOperationGroups.flatMap(g => g.items).map(item => {
  const rec = opsTiered[/** @type {keyof typeof opsTiered} */ (item.key)];
  return [
    `${item.name} · ${item.meta}`,
    `${count(rec.mongo[0])} (${count(rec.mongo[1])} µs)`,
    `${count(rec.adapter[0])} (${count(rec.adapter[1])} µs)`,
    `${count(rec.nativeBson[0])} (${count(rec.nativeBson[1])} µs)`,
    `${count(rec.nativeTemplateV1[0])} (${count(rec.nativeTemplateV1[1])} µs)`,
  ];
});

export function engineMarkdown() {
  return engineSummary + `

[Download the three policy HTML reports (ZIP)](https://treedb.dev${reportZip}) or [inspect the insert timings (CSV)](${insertTimings}).

### Two-step migration from MongoDB

1. **Step 1 · TreeDB Mongo Adapter (zero code changes):** Point existing MongoDB drivers at \`treedb-mongo-gateway\` for ${ratioText(durableAdapter0, durableMongo0)}–${ratioText(durableAdapter32, durableMongo32)} durable inserts, ${count(id32.adapter[0])} ops/s 32-reader ID lookups (${count(id32.adapter[1])} µs p95 vs. ${count(id32.mongo[1])} µs), and ${count(upd16.adapter[0])} ops/s 16-writer durable updates (${count(upd16.adapter[1])} µs vs. ${count(upd16.mongo[1])} µs p95).
2. **Step 2 · TreeDB Native Client (largest lift):** Graduate hot paths to \`treedb-native-server\` (\`native-wire-tcp\`) for ${count(nativeBsonSettled0)} docs/s durable BSON inserts at 0 extra indexes (${count(nativeBsonSettled2)} at 2 extra indexes, ${count(fastNativeBson0)} fast settled), ${count(id32.nativeBson[0])} BSON / ${count(id32.nativeTemplateV1[0])} Template V1 32-reader ID lookups (${count(id32.nativeTemplateV1[1])} µs p95), and ${count(age32.nativeBson[0])} ops/s 32-reader age ranges (${count(age32.nativeBson[1])} µs p95).

Foreground ends with the last client acknowledgement. Settled includes TreeDB FlushAll() and Checkpoint() or MongoDB fsync:1. Fast disables the TreeDB write-ahead log, so durability differs. ${insertExample} [Compare with the December 15 run](${engineSource}#change-since-december-15-treedbc5ffc939).

` +
    policies.map(p => `### [${p.label}](${p.report}) · ${p.profile} vs. MongoDB ${p.mongo}

| Extra indexes | MongoDB settled | Mongo Adapter settled | Native BSON settled | Native Template V1 settled | Native JSON settled | MongoDB foreground | Mongo Adapter foreground | Native BSON foreground |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${p.inserts.map((row, idx) => {
  const n = p.nativeInserts[idx];
  return "| " + [row[0], row[4], row[3], n[2], n[4], n[6], row[2], row[1], n[1]].map(count).join(" | ") + " |";
}).join("\n")}

Collection inserts with SQLite WAL / ${p.sqlite}

| Indexes | TreeDB template-v1 | TreeDB BSON | TreeDB JSON | SQLite columns | SQLite JSON |
| ---: | ---: | ---: | ---: | ---: | ---: |
${p.collections.map(row => "| " + row.map(count).join(" | ") + " |").join("\n")}`).join("\n\n") + `

### Durable reads, updates and filters (1M docs, 2 extra indexes)

${operationExample}

${operationSetup} ${operationTiming}

| Operation | MongoDB ops/s (p95) | Mongo Adapter ops/s (p95) | Native BSON ops/s (p95) | Native Template V1 ops/s (p95) |
| --- | ---: | ---: | ---: | ---: |
${tieredMdRows.map(row => "| " + row.join(" | ") + " |").join("\n")}

### Raw TreeDB engine · operations per second

${rawSetup}

| ${rawHeaders.join(" | ")} |
| --- | ---: | ---: | ---: | ---: |
${formattedRaw.map(row => "| " + row.join(" | ") + " |").join("\n")}`;
}
