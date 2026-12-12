import { jsonLoad } from "../data/jsonbench.mjs";
import type { TableData } from "../data/table";

// One resource, unit and corpus per row. The same records feed the Markdown guide.
export const footprints = [
  ["JSON events", "1B rows · disk without WAL", jsonLoad.tree.disk, jsonLoad.clickhouse.disk, "ClickHouse 26.12", "/benchmarks#json-analytics-1000m"],
  ["HTTP search", "1M documents · RAM", "1,123.3 MiB", "4,855.8 MiB", "OpenSearch 2.19", "/benchmarks#compat-adapters"],
  ["HTTP search", "1M documents · disk", "279.73 MiB", "84.31 MiB", "OpenSearch 2.19", "/benchmarks#compat-adapters"],
  ["Agent memory", "100k entities · disk", "19.43 MiB", "30.34 MiB", "server-memory", "/benchmarks#compat-adapters"],
  ["mem0", "50k records · disk", "106.11 MiB", "686.63 MiB", "Qdrant + JSON graph", "/benchmarks#compat-adapters"],
] as const;

export const footprintNotes = {
  load: "On a million documents, TreeDB used less memory than OpenSearch and more disk. The same bulk load ran at 38,403 docs/s on TreeDB and 96,389 docs/s on OpenSearch.",
  scope: "TreeDB disk figures use MinLZ without the write-ahead log for JSON events and compacted files for the adapters. Compare within a row. The datasets and machines vary.",
  compaction: "At one million entities and one million relations, the memory adapter used 532.0 MiB of RAM. Compaction reduced storage from 1,278.03 MiB to 238.62 MiB. This larger run tested TreeDB alone.",
};

export const footprintTable: TableData = {
  caption: "Memory and disk use by workload",
  variant: "comparison",
  columns: ["Workload", { content: "TreeDB", align: "numeric" }, { content: "Comparison", align: "numeric" }, "System"],
  rows: footprints.map(([label, scope, tree, other, system, href]) => [
    [label, ["sub", scope]], tree, other, [["link", href, system]],
  ]),
};
