import type { TableData } from "../data/table";

// The 10M run is independent of the later EC2 1B run. T3, T4, T5 and T6
// in the published matrix use the same input and query order.
export const matrixSource = "https://github.com/snissn/JSONBench/pull/51";
export const comparisonSource = "https://github.com/snissn/treedb-site/blob/0bacdc62da22de0dd0f996d2ef6bc43ae55b9a64/scripts/build.mjs#L1149-L1288";

export const layouts = [
  {
    short: "Row", name: "Row Store",
    usage: "Look up individual records",
    detail: "Fetch a document by ID with no column build. A group count has to read through the rows.",
    p50: "8.9 µs", p99: "36.0 µs", disk: "1.99 GiB", load: "27.27 s", prep: "None",
  },
  {
    short: "Hybrid", name: "Hybrid Row + Column Sidecars",
    usage: "Serve records and reports",
    detail: "Keep each document and copy selected fields into compressed columns. Reports read those columns. The extra copy costs disk space.",
    p50: "13.7 µs", p99: "128.1 µs", disk: "2.21 GiB", load: "24.27 s", prep: "2.07 s",
  },
  {
    short: "Column", name: "Lossless Column Store",
    usage: "Keep a long event history",
    detail: "Store the complete data in a compact layout. Reconstructing one document takes milliseconds, so check how often you need to do it.",
    p50: "38.4 ms", p99: "52.4 ms", disk: "1.05 GiB", load: "23.68 s", prep: "2.06 s",
  },
] as const;

export const queryResults = [
  // Workload, row (template-v1), hybrid auto, hybrid scan, lossless column, ClickHouse.
  ["Count events by collection", "621.01", "0.82", "14.15", "3.62", "28.0"],
  ["Distinct authors by collection", "1,373.52", "41.42", "41.40", "37.35", "116.0"],
  ["Group feed activity by hour", "676.03", "0.71", "26.70", "0.66", "54.0"],
  ["Earliest post by author · first 3", "973.45", "43.16", "46.18", "41.25", "65.0"],
  ["Longest author spans · top 3", "1,052.92", "47.27", "47.85", "47.24", "62.0"],
  ["Time of day · full scan", "562.14", "17.41", "19.39", "16.52", "39.0"],
] as const;

export const layoutColumns = ["Measurement", ...layouts.map(layout => layout.short)];
export const layoutRows = [
  ["Read one event · median", ...layouts.map(layout => layout.p50)],
  ["Read one event · p99", ...layouts.map(layout => layout.p99)],
  ["Count events by collection", ...[1, 2, 4].map(index => queryResults[0][index] + " ms")],
  ["Disk excluding the write-ahead log", ...layouts.map(layout => layout.disk)],
];
export const queryColumns = ["Query", "Row", "Hybrid Auto", "Hybrid scan", "Column", "ClickHouse"];
export const measurements = {
  workload: "We loaded 9,999,994 Bluesky events in each layout. Reads fetch one full document by ID. The Hybrid count uses Auto. The slowest 1% of reads took at least the p99 time.",
  conditions: "TreeDB used a durable command log on a Ryzen 7 9700X with NVMe storage. After compaction, the harness reopened the database before each query and ran it once. All six results matched by hash in each layout. Small timing differences can be noise.",
  modes: "Each query ran on 10 million Bluesky events. Hybrid Auto could use stored counts. Hybrid scan read the columns. Lower times are faster.",
  comparison: "The row store used template-v1. ClickHouse 26.11.6.4 used a 988.3 MiB analytics table without TreeDB’s lookup index. Its load took 24.21 s.",
  timing: "TreeDB load and column preparation are separate stages. The times below exclude compaction.",
};
export const loadRows = layouts.map(({ short, load, prep }) => [short, load, prep]);
export const loadColumns = ["Layout", "Load", "Column prep"];

function numericColumns([name, ...columns]: string[]) {
  return [name, ...columns.map(content => ({ content, align: "numeric" as const }))];
}

// Emphasize the lowest measured value per row, converting milliseconds for lookups.
const metric = (cell: string) => parseFloat(cell) * (cell.endsWith("ms") ? 1000 : 1);
export const layoutTable: TableData = {
  caption: "Read, count and store the same ten million events",
  stickyFirst: true,
  variant: "ingest",
  columns: numericColumns(layoutColumns),
  rows: layoutRows.map(([name, ...values]) => {
    const minimum = Math.min(...values.map(metric));
    return [name, ...values.map(value => metric(value) === minimum ? [["strong", value]] as const : value)];
  }),
};
export const queryTable: TableData = {
  caption: "Six analytical queries in milliseconds",
  stickyFirst: true,
  variant: "comparison",
  columns: numericColumns(queryColumns),
  rows: queryResults.map(([query, ...times]) => [query, ...times.map(time => time + " ms")]),
};
export const loadTable: TableData = {
  caption: "Load and column preparation time",
  stickyFirst: true,
  variant: "numeric",
  columns: numericColumns(loadColumns),
  rows: loadRows,
};
