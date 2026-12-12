// Sprint 36, 2026-12-11. The report commit and the measured build differ.
// These are the raw BSON driver rows of the full sweep on both sides.
// Do not substitute the native TCP or in-process client-mode matrix.
export const engineBuild = "3534291fa";
const reports = "https://github.com/snissn/gomap/blob/7ff64ec04d88b8b98fff139831c12a6267900801/docs/benchmarks/";
export const engineSource = reports + "s36_deep_bench_refresh_2026-12-11.md";

// Mongo rows: additional indexes, foreground TreeDB/MongoDB, settled TreeDB/MongoDB.
// Collection rows: indexes, template-v1, BSON, JSON, SQLite columns, SQLite JSON.
// All values are documents per second.
export const policies = [
  {
    label: "Durable", profile: "command_wal_durable", mongo: "w:1, j:true", sqlite: "FULL",
    report: reports + "deep_report_durable.html",
    inserts: [
      [0, 559849, 571402, 425251, 434622],
      [1, 463891, 417193, 275956, 299714],
      [2, 455115, 356864, 280287, 286135],
      [4, 440387, 272356, 248649, 229496],
      [8, 329501, 177869, 243422, 134522],
      [16, 339153, 93609, 262140, 70782],
      [32, 153087, 49677, 95866, 36231],
    ],
    collections: [
      [0, 2473411, 2594707, 2720348, 743494, 806452],
      [1, 1832509, 1783803, 1550868, 579374, 418410],
      [2, 1333156, 1168361, 948767, 310366, 206526],
    ],
  },
  {
    label: "Relaxed", profile: "command_wal_relaxed", mongo: "w:1", sqlite: "NORMAL",
    report: reports + "deep_report_relaxed.html",
    inserts: [
      [0, 1650498, 789950, 879268, 324019],
      [1, 1480231, 520879, 616866, 378018],
      [2, 1374174, 418964, 674370, 171748],
      [4, 1147408, 282226, 587792, 153856],
      [8, 778114, 173758, 436899, 108471],
      [16, 359688, 99066, 203854, 87748],
      [32, 173293, 34719, 108980, 28535],
    ],
    collections: [
      [0, 3500175, 3531073, 4056795, 1174260, 1438849],
      [1, 2349072, 2341372, 1963479, 895255, 821018],
      [2, 1681237, 1386001, 1370802, 651890, 578035],
    ],
  },
  {
    label: "Fast", profile: "no_wal_fast", mongo: "w:1", sqlite: "OFF",
    report: reports + "deep_report_fast.html",
    inserts: [
      [0, 2191251, 628177, 668885, 164253],
      [1, 1947455, 524512, 737450, 377183],
      [2, 1773084, 417862, 663124, 294361],
      [4, 1421485, 283050, 595526, 153166],
      [8, 893605, 192949, 438306, 98986],
      [16, 258582, 105810, 176266, 69709],
      [32, 325389, 52687, 129468, 38211],
    ],
    collections: [
      [0, 7593014, 8474576, 8084074, 1174260, 1409642],
      [1, 2723312, 2847380, 2585315, 920810, 809717],
      [2, 1808973, 1542734, 1402131, 667557, 585138],
    ],
  },
];

/** @param {number} n */
export const count = n => n.toLocaleString("en-US");

// unified-bench uses a different pair of profiles from the collection sweep.
// Each pair of columns varies checkpointing *between* tests.
const rawRows = [
  ["Sequential Write", 1349626, 176495, 3840851, 3661958],
  ["Random Write", 1269329, 227968, 3093176, 2846053],
  ["Dataset Write Random", 1319424, 53085, 3280879, 2921729],
  ["Dataset Write Sorted", 1001276, 188364, 2696421, 2637747],
  ["Batch Write", 4367057, 4343128, 8054377, 11045139],
  ["Batch Write Steady", 370395, 61329, 1663458, 2557424],
  ["Batch Random", 3046235, 3096609, 4301718, 4294417],
  ["Batch Delete", 3666948, 3166314, 4579974, 3684832],
  ["Batch Small Seq", 423566, 233259, 3754549, 3073848],
  ["Random Delete", 603118, 255840, 3088967, 2724259],
  ["Random Read", 661239, 665639, 842345, 839331],
  ["Random Read Parallel", 4710520, 4384622, 10973314, 9994892],
  ["Random Read Parallel Acquire Snapshot", 5959882, 4058928, 6472768, 5732903],
  ["Random Read Batch", 1203967, 2971571, 5527814, 2372544],
  ["Full Scan", 9982638, 10648636, 12322924, 9025777],
  ["Prefix Scan", 2229982, 3571776, 3261558, 1963583],
];
const rawHeaders = ["Operation", "WAL on · checkpoint", "WAL on · no checkpoint", "Fast · checkpoint", "Fast · no checkpoint"];
export const rawSetup = "800,000 mixed-length keys, 128-byte values. The two profiles are wal_on_fast and fast. Checkpoints run between tests in the marked columns.";

/** @param {string[]} headers */
function numericColumns([first, ...rates]) {
  return [first, ...rates.map(content => ({ content, align: /** @type {const} */ ("numeric") }))];
}

const formattedRaw = rawRows.map(row => row.map(v => typeof v === "number" ? count(v) : v));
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
      description: "Includes the final TreeDB checkpoint and MongoDB fsync.",
      rows: policy.inserts.map(([indexes, , , tree, mongo]) => ({ label: String(indexes), baseline: mongo, result: tree })),
    },
    {
      label: "Client reply",
      description: "Stops at the last client acknowledgement, before the final flush.",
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

export const engineSummary = `[Sprint 36 report](${engineSource}), 11 December 2026, build ${engineBuild}. One million documents on a Ryzen 7 9700X with NVMe.

- **MongoDB 9.0.8, durable writes.** Both use the raw BSON driver with eight producers and batches of 2,500. All runs include the age_1 range index. Counting the final checkpoint or fsync, MongoDB led at 0, 1 and 2 extra indexes (${engineHighlights.mongo} vs. TreeDB's ${engineHighlights.tree} docs/s at 2). TreeDB led at 4, 8, 16 and 32. The drive was 95–96% full, increasing sync time variability.
- **SQLite, durable JSON inserts.** Two indexes, batches of 16,000. TreeDB ${engineHighlights.treeJSON} docs/s vs. SQLite ${engineHighlights.sqliteJSON} docs/s (${engineHighlights.jsonRatio}) with command_wal_durable and SQLite WAL / FULL.`;

export function engineMarkdown() {
  return engineSummary + "\n\nForeground ends with client acknowledgement. Settled includes TreeDB Checkpoint() or MongoDB fsync:1. Fast disables the TreeDB write-ahead log and is not a durability comparison. All rates are documents per second.\n\n" +
    policies.map(p => `### [${p.label}](${p.report}) · ${p.profile} vs. MongoDB ${p.mongo}

| Extra indexes | TreeDB foreground | MongoDB foreground | TreeDB settled | MongoDB settled |
| ---: | ---: | ---: | ---: | ---: |
${p.inserts.map(row => "| " + row.map(count).join(" | ") + " |").join("\n")}

Collection inserts with SQLite WAL / ${p.sqlite}

| Indexes | TreeDB template-v1 | TreeDB BSON | TreeDB JSON | SQLite columns | SQLite JSON |
| ---: | ---: | ---: | ---: | ---: | ---: |
${p.collections.map(row => "| " + row.map(count).join(" | ") + " |").join("\n")}`).join("\n\n") + `

### Raw TreeDB engine · operations per second

${rawSetup}

| ${rawHeaders.join(" | ")} |
| --- | ---: | ---: | ---: | ---: |
${formattedRaw.map(row => "| " + row.join(" | ") + " |").join("\n")}`;
}
