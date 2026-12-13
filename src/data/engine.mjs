import run from "./deep-reports.json" with { type: "json" };

// The report commit is newer than the build that produced the measurements.
export const engineBuild = run.build;
const reports = `https://github.com/snissn/gomap/blob/${run.commit}/docs/benchmarks/`;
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

// unified-bench uses a different pair of profiles from the collection sweep.
// Each pair of columns varies checkpointing *between* tests.
const rawHeaders = ["Operation", "WAL on · checkpoint", "WAL on · no checkpoint", "Fast · checkpoint", "Fast · no checkpoint"];
export const rawSetup = "This separate test in the durable report used 800,000 mixed-length keys and 128-byte values. Its profiles were wal_on_fast and fast. Checkpoints run between tests in the marked columns.";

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

const durable = policies[0];
const [, , , tree, mongo] = durable.inserts[2];
const [, , , treeJSON, , sqliteJSON] = durable.collections[2];
export const engineHighlights = {
  tree: count(tree), mongo: count(mongo),
  ratio: (tree / mongo).toFixed(2) + "×",
  treeJSON: count(treeJSON), sqliteJSON: count(sqliteJSON),
  jsonRatio: (treeJSON / sqliteJSON).toFixed(2) + "×",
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

// Read and update phases from the same durable, two-extra-index driver pair.
// The separate scaling suite uses a smaller dataset and different clients.
const ops = run.operations;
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
export const operationSetup = "Both systems used the same MongoDB driver and one million documents indexed by ID, age, email and city. Range queries returned up to ten documents. The last four rows used one client each.";
const [treeReads, mongoReads] = ops.concurrent_id_find_one_r32;
const [treeFilter, mongoFilter] = ops.tier2_or_negation;
export const operationExample = `With 32 readers, TreeDB handled ${count(treeReads)} ID lookups/s and MongoDB handled ${count(mongoReads)}. For the single-client OR filter with negation, TreeDB handled ${count(treeFilter)} queries/s and MongoDB handled ${count(mongoFilter)}.`;
export const operationTiming = "Higher throughput and lower latency are better. For each operation, 95% of calls finished within the time shown under p95. Each test had a time limit, so call counts can differ.";
export const insertSetup = "Both systems used the same MongoDB driver to send batches of 2,500 BSON documents from eight producers. Every run kept the _id key and the age_1 range index. The first extra index enforces unique email addresses. The second indexes city.";
const [, relaxedReply, , relaxedSettled] = policies[1].inserts[2];
export const insertExample = `In Relaxed mode with two extra indexes, TreeDB acknowledged ${count(relaxedReply)} docs/s. Counting the final flush brings that rate to ${count(relaxedSettled)} docs/s for the same million documents.`;
export const repeatSource = engineSource + "#repeating-durable-inserts";
const repeats = run.repeats;
export const repeatSummary = repeats
  ? `We repeated the Durable load with two extra indexes ${repeats.count} times on this build. Including the final flush, TreeDB reached a median of ${count(repeats.tree.median)} docs/s (range ${count(repeats.tree.min)}–${count(repeats.tree.max)}). MongoDB reached a median of ${count(repeats.mongo.median)} docs/s (range ${count(repeats.mongo.min)}–${count(repeats.mongo.max)}).`
  : "";
export const runConditions = "The full sweep ran each configuration once. The drive was 74–76% full at the start of the three runs, similar to 76% in the December 12 run. Sync latency still varies between SLC and TLC folding states on this drive.";
export const engineSummary = `[${reportDate} report](${engineSource}) · build ${engineBuild}. One million documents on a Ryzen 7 9700X with NVMe.

- **MongoDB 9.0.8, durable writes.** ${insertSetup} With two extra indexes and the final checkpoint or fsync, TreeDB wrote ${engineHighlights.tree} docs/s and MongoDB wrote ${engineHighlights.mongo} docs/s (${engineHighlights.ratio}). ${runConditions}${repeatSummary ? ` ${repeatSummary} [See all repeats](${repeatSource}).` : ""}
- **SQLite, durable JSON inserts.** Two indexes, batches of 16,000. TreeDB ${engineHighlights.treeJSON} docs/s vs. SQLite ${engineHighlights.sqliteJSON} docs/s (${engineHighlights.jsonRatio}) with command_wal_durable and SQLite WAL / FULL.`;

export function engineMarkdown() {
  return engineSummary + `

[Download all three HTML reports (ZIP)](https://treedb.dev${reportZip}) or [inspect the insert timings (CSV)](${insertTimings}).

Foreground ends with the last client acknowledgement. Settled includes TreeDB FlushAll() and Checkpoint() or MongoDB fsync:1. Fast disables the TreeDB write-ahead log, so durability differs. ${insertExample} [Compare with the December 12 run](${engineSource}#change-since-december-12).

` +
    policies.map(p => `### [${p.label}](${p.report}) · ${p.profile} vs. MongoDB ${p.mongo}

| Extra indexes | TreeDB foreground | MongoDB foreground | TreeDB settled | MongoDB settled |
| ---: | ---: | ---: | ---: | ---: |
${p.inserts.map(row => "| " + row.map(count).join(" | ") + " |").join("\n")}

Collection inserts with SQLite WAL / ${p.sqlite}

| Indexes | TreeDB template-v1 | TreeDB BSON | TreeDB JSON | SQLite columns | SQLite JSON |
| ---: | ---: | ---: | ---: | ---: | ---: |
${p.collections.map(row => "| " + row.map(count).join(" | ") + " |").join("\n")}`).join("\n\n") + `

### Durable BSON reads, updates and filters

${operationExample}

${operationSetup} ${operationTiming}

| ${operationHeaders.join(" | ")} |
| --- | ---: | ---: | ---: | ---: |
${operationRows.map(row => "| " + row.join(" | ") + " |").join("\n")}

### Raw TreeDB engine · operations per second

${rawSetup}

| ${rawHeaders.join(" | ")} |
| --- | ---: | ---: | ---: | ---: |
${formattedRaw.map(row => "| " + row.join(" | ") + " |").join("\n")}`;
}
