// Published on Dec 10, 2026. Keep this run distinct from the 10M layout comparison.
import { clickhouseQueries } from "./queries.mjs";

const harness = "https://github.com/snissn/JSONBench/tree/6da0c18e6f333cc324f9c320c44d13d2cae87635";
export const jsonSources = {
  results: "https://github.com/snissn/gomap/issues/7143#issuecomment-7603984867",
  treedb: harness + "/treedb",
  clickhouse: harness + "/clickhouse",
  previous: "https://github.com/snissn/treedb-site/pull/50",
};

export const jsonLoad = {
  tree: { time: "16m 11s", rate: "1,029,638 rows/s", disk: "97.94 GiB", rows: 999999245 },
  clickhouse: { time: "1h 53m 49s", rate: "146,435 rows/s", disk: "185.79 GiB", rows: 999999258 },
  compacted: { time: "34m 15s", disk: "94.80 GiB" },
  timeRatio: "7.03× faster",
  diskRatio: "1.90×",
};

const { tree, clickhouse, compacted } = jsonLoad;
const [volume, authors, , earliest] = clickhouseQueries;
const format = new Intl.NumberFormat("en-US").format;
const difference = format(clickhouse.rows - tree.rows);
export const jsonStudy = {
  summary: `With a warm cache, TreeDB counted events by collection in ${volume.warm.postLoad.scan.ms} ms with a column scan and ${volume.warm.postLoad.auto.ms} ms with stored counts.`,
  example: `TreeDB Auto reads stored counts. The JSONBench run scans columns. We timed both on the same EC2 instance as ClickHouse 26.12. The engines reported a ${difference}-row difference across nearly a billion events.`,
  counts: `Both engines read the same 1,000 files. TreeDB reported ${format(tree.rows)} rows and ClickHouse reported ${format(clickhouse.rows)}, a difference of ${difference} rows.`,
  setup: "The 1,000 compressed Bluesky files totaled 125 GiB. Both engines ran on an AWS EC2 m6i.8xlarge instance with 32 vCPUs, 128 GiB of RAM and a 600 GiB gp3 volume.",
  timing: "Warm shows the best of three runs. For cold runs, the harness cleared the Linux page cache before each query (drop_caches=3).",
  ingest: `TreeDB a62c87de loaded files in parallel at ${tree.rate} with the command log enabled. ClickHouse 26.12.1.1997 loaded ${clickhouse.rate}. The load ratio compares these configurations.`,
  storage: `TreeDB’s Lossless Column Store used MinLZ for JSON and ZSTD for typed columns. ClickHouse used ZSTD and occupied ${jsonLoad.diskRatio} as much space.`,
  earlier: "An earlier single-stream TreeDB build took 1h 40m 36s (165,679 rows/s).",
  hashes: "All five result hashes matched across TreeDB’s eight runs. The query comparison with ClickHouse covers timings only.",
  modes: "TreeDB JSONBench scans columns. Auto, the default, used stored counts for the collection and hourly totals. Each multiplier shows ClickHouse time divided by TreeDB time.",
  metadata: "After loading, TreeDB took 1.36 s to reopen and 10.59 s to combine stored counts into a 1,834-byte summary.",
  tradeoff: `A scan can beat Auto. With a cold cache, finding the earliest posts took ${earliest.cold.postLoad.scan.ms} ms with a scan and ${earliest.cold.postLoad.auto.ms} ms with Auto.`,
  compaction: `Offline ZSTD compaction took another ${compacted.time}. It merged 5,192 parts into 518 and reduced disk use from ${tree.disk} to ${compacted.disk}, excluding the write-ahead log.`,
  impact: `With a cold cache, Auto found the earliest posts in ${earliest.cold.compacted.auto.ms} ms, down from ${earliest.cold.postLoad.auto.ms} ms. Counting distinct authors slowed from ${authors.cold.postLoad.auto.ms} to ${authors.cold.compacted.auto.ms} ms. The ClickHouse baseline stays the same.`,
};
