/** @typedef {import("./table.ts").TableContent} TableContent */
/** @typedef {import("./table.ts").TableData} TableData */

export const searchBenchSource = {
  harness: "https://github.com/snissn/searchbench/tree/feat/treedb-adapter",
  tracker: "https://github.com/snissn/gomap/issues/6718",
  followup: "https://github.com/snissn/gomap/issues/7035",
};

const indexed = {
  name: "TreeDB Perf8", cold: "109.1 ms", hot: "85.5 ms", coldWins: "54/57",
  gets: "14,521", download: "3.25 GB", load: "3.51", storage: "41.89 GB", cost: "$1.31",
};
const datadog = {
  name: "Datadog BYOC 0.1.36", cold: "515.2 ms", coldRatio: "4.72", hot: "338.2 ms", coldWins: "3/57",
  gets: "26,384", download: "37.96 GB", load: "7.29", storage: "45.20 GB", cost: "$1.83",
};
const clickhouse = {
  name: "ClickHouse OSS 26.10.2", cold: "1,343.4 ms", coldRatio: "12.3", hot: "894.1 ms", coldWins: "0/57",
  gets: "64,111", download: "51.27 GB", load: "2.60", storage: "62.40 GB", cost: "$2.54",
};
const opensearch = {
  name: "OpenSearch 3.8.0", cold: "6,089.5 ms", coldRatio: "55.8", hot: "265.3 ms*", coldWins: "0/57",
  gets: "10,596", download: "88.89 GB", load: "13.98", storage: "85.90 GB", cost: "$4.83",
};
const noIndex = {
  cold: "4,521.3 ms", hot: "4,460.6 ms",
  gets: "59,915", download: "233.46 GB", load: "2.85", storage: "21.76 GB", cost: "$3.18",
};
const clickhouseNoIndex = {
  cold: "5,698.9 ms", coldRatio: "1.26", hot: "5,146.2 ms",
  load: "2.87", storage: "43.88 GB", cost: "$4.22+",
};
const duckdb = {
  name: "DuckDB 2.0.0", cold: "7,768.7 ms", coldRatio: "1.72", hot: "6,683.3 ms",
  gets: "401,572", download: "357.43 GB", load: "2.79", storage: "26.60 GB", cost: "$6.35",
};

const comparison = {
  transferRatio: "11.7", getRatio: "1.82", indexedHotRatio: "3.96", duckdbIndexedRatio: "71.2",
  noIndexDuckdbCost: "2.00", openSearchHotRatio: "3.10", hotWins: "49/57", hotHeadToHeadWins: "50/57",
  duckdbBreakEven: "72", datadogBreakEven: "132",
};

export const searchBenchCategories = [
  { name: "count", count: 28, latency: "101.0 / 77.5 ms", coldRatio: "4.08", hotRatio: "3.14", baseline: "411.7 / 243.3 ms" },
  { name: "group_by", count: 13, latency: "106.8 / 107.4 ms", coldRatio: "5.12", hotRatio: "3.46", baseline: "546.3 / 371.2 ms", wins: "13/13" },
  { name: "recent", count: 16, latency: "127.0 / 84.4 ms", coldRatio: "5.73", hotRatio: "6.61", baseline: "727.2 / 557.9 ms", wins: "16/16" },
];

export const searchBenchEvidence = {
  indexed, noIndex, datadog, clickhouse, clickhouseNoIndex, opensearch, duckdb, comparison,
  host: "m8gd.4xlarge", region: "us-east-1", corpus: "otel_logs_1b", raw: "41.0 GB",
  uncompressed: "285 GB", cache: "DisableDataCache=true", hourlyCost: "$0.92/hr",
  storageCost: "$0.023/GB-mo", getCost: "$0.0004/1k GETs",
  removed: "2,255 LOC (-27.1%)", parity: "57/57", indexedBuild: "3.20–3.26 s", buildGain: "1.39",
  indexedSize: "44.13 MB", colsReduction: "-8.3%", originReduction: "-7.8%",
  noIndexSize: "22.09 MB", parquetRatio: "3.35", medianIngest: "1.33M rows/s", peakIngest: "1.40M rows/s",
  splitBuild: "864k rows/s", codecSpeed: "5.14M rows/s",
  allocations: "-95.3%", rowDisk: "6.43 MB", rowParquet: "10.99 MB", mixedIngest: "266k–322k rows/s",
  mixedDisk: "14.71 MB", mixedParquet: "24.07 MB", mixedReduction: "39%",
};

const rank = " (#1)";
const coldRank = " (1.00× · #1)";

/** @param {TableContent} value @param {string} [suffix] @returns {TableContent} */
const strong = (value, suffix) => suffix ? [["strong", value], suffix] : [["strong", value]];
/** @param {string} content */
const numeric = (content) => ({ content, align: /** @type {const} */ ("numeric") });

const headings = ["Cold Geomean", "Hot Geomean"];
const resultHeadings = ["S3 GETs", "Downloaded", "Load (core-hr)", "S3 Storage", "Total Cost"];

/** @satisfies {TableData} */
export const indexedSearchTable = {
  caption: "A. Indexed Full-Text Search (1B OTel Logs · Live AWS S3 Standard)",
  stickyFirst: true,
  columns: ["Engine (Indexed Full-Text)", ...[...headings, "#1 Cold Wins", ...resultHeadings].map(numeric)],
  rows: [
    {
      highlight: true,
      cells: [
        [["strong", indexed.name], " (", ["code", "snissn/gomap"], " ", ["code", "main"], " incl. ", ["code", "#7043"], " + ", ["code", "#7044"], ", Pure Go)"],
        strong(indexed.cold, coldRank), strong(indexed.hot, rank), strong(indexed.coldWins),
        strong(indexed.gets), strong(indexed.download, rank), indexed.load, strong(indexed.storage, rank), strong(indexed.cost, rank),
      ],
    },
    [
      strong(datadog.name, " (Quickwit, Rust)"), `${datadog.cold} (${datadog.coldRatio}×)`, datadog.hot, datadog.coldWins,
      datadog.gets, datadog.download, datadog.load, datadog.storage, datadog.cost,
    ],
    [
      [["strong", clickhouse.name], " (", ["code", "MergeTree"], " S3)"],
      `${clickhouse.cold} (${clickhouse.coldRatio}×)`, clickhouse.hot, clickhouse.coldWins,
      clickhouse.gets, clickhouse.download, strong(clickhouse.load), clickhouse.storage, clickhouse.cost,
    ],
    [
      strong(opensearch.name, " (searchable snapshot)"), `${opensearch.cold} (${opensearch.coldRatio}×)`, opensearch.hot, opensearch.coldWins,
      opensearch.gets, opensearch.download, opensearch.load, opensearch.storage, opensearch.cost,
    ],
  ],
};

/** @satisfies {TableData} */
export const noIndexSearchTable = {
  caption: "B. No-Index Columnar / Parquet Scan (Zero Full-Text Index · 1B OTel Logs · Live AWS S3 Standard)",
  stickyFirst: true,
  columns: ["Engine (No Text Index)", ...[...headings, ...resultHeadings].map(numeric)],
  rows: [
    {
      highlight: true,
      cells: [
        [["strong", ["TreeDB ", ["code", "--no-index"]]], " (Pure Go · ", ["code", "cols.tca + extra.tca"], ")"],
        strong(noIndex.cold, coldRank), strong(noIndex.hot, rank), strong(noIndex.gets, rank), strong(noIndex.download, rank),
        noIndex.load, strong(noIndex.storage, rank), strong(noIndex.cost, rank),
      ],
    },
    [
      [["strong", ["ClickHouse ", ["code", "CH_NO_INDEX=on"]]], " (", ["code", "MergeTree"], " S3, 1×57q)"],
      `${clickhouseNoIndex.cold} (${clickhouseNoIndex.coldRatio}×)`, clickhouseNoIndex.hot, "—", "—",
      clickhouseNoIndex.load, clickhouseNoIndex.storage, clickhouseNoIndex.cost,
    ],
    [
      strong(duckdb.name, " (sorted Parquet)"), `${duckdb.cold} (${duckdb.coldRatio}×)`, duckdb.hot,
      duckdb.gets, duckdb.download, strong(duckdb.load), duckdb.storage, duckdb.cost,
    ],
  ],
};

export const searchBenchMetrics = /** @type {const} */ ([
  [indexed.cold + rank, `Indexed cold GM (${datadog.coldRatio}× vs. Datadog BYOC)`],
  [indexed.cost + rank, "Indexed AWS cost (1 mo + 1k searches)"],
  [indexed.download + rank, `Lowest S3 transfer (${comparison.transferRatio}× less than BYOC)`],
  [noIndex.storage + rank, `No-Index S3 size (${duckdb.coldRatio}× faster & ${Number(comparison.noIndexDuckdbCost)}× cheaper than DuckDB)`],
]);

export const searchBenchReproduction = String.raw`# 1. Clone harness (includes hippo-20261105 baselines + TreeDB & ClickHouse adapters)
git clone -b feat/treedb-adapter https://github.com/snissn/searchbench.git
cd searchbench/treedb
GOOS=linux GOARCH=arm64 CGO_ENABLED=0 go build -o ./treedb-searchbench ./cmd/treedb-searchbench

# 2. Load 1B OTel Parquet corpus into 64 immutable splits on S3 Standard
#    (add --no-index for Table B zero-text-index mode: 21.76 GB on S3)
./treedb-searchbench load \
  --input-dir /mnt/nvme/otel_logs_1b \
  --s3-bucket <your-us-east-1-bucket> --s3-prefix otel_logs_1b --s3-region us-east-1 \
  --splits 64 --workers 2

# 3. Serve cold S3 (DisableDataCache=true) & run 3 cold/hot rounds × 57 queries
#    (stop server + sync && echo 3 > /proc/sys/vm/drop_caches + restart before every query)
./treedb-searchbench serve \
  --listen 127.0.0.1:7380 \
  --s3-bucket <your-us-east-1-bucket> --s3-prefix otel_logs_1b --s3-region us-east-1

# 4. ClickHouse No-Index baseline (Table B)
cd ../clickhouse
CH_NO_INDEX=on CH_STORAGE=s3 CH_S3_ENDPOINT="https://s3.us-east-1.amazonaws.com/<bucket>/ch-noindex/" \
  SEARCHBENCH_DATASET=otel_logs_1b SEARCHBENCH_DATA_DIR=/mnt/nvme/otel_logs_1b ./benchmark.sh --index`;

const evidence = searchBenchEvidence;
const [count, groupBy, recent] = searchBenchCategories;
/** @param {string} storage */
const markdownStorage = (storage) => storage.replace(/(\.\d)0 GB$/, "$1 GB");
const markdownHeading = `1B OpenTelemetry Logs Cold Search on Live AWS S3 Standard (\`SearchBench\` / \`hippo-20261105\` · Perf8 + \`--no-index\`)`;
const protocol = `Live AWS EC2 \`${evidence.host}\` (16 Graviton4 ARM64 vCPUs, 64 GiB RAM, \`${evidence.region}\`), S3 Standard, \`${evidence.corpus}\` (1,000,000,000 OTel logs, \`${evidence.raw}\` raw Parquet / \`${evidence.uncompressed}\` uncompressed, 100% of all 16 OTel columns), 64 immutable splits, 3 full cold/hot rounds of all 57 shared queries, server stop + OS \`drop_caches\` + server restart before every query, \`${evidence.cache}\` (data caches OFF, split footers cached), exact Datadog Hippodrome AWS cost model (\`${evidence.hourlyCost}\` \`${evidence.host}\`, decimal-GB \`${evidence.storageCost}\`, \`${evidence.getCost}\`).`;
const highlights = `\`${datadog.coldRatio}x\` faster cold and \`${comparison.indexedHotRatio}x\` faster hot than Datadog BYOC, \`${clickhouse.coldRatio}x\` faster cold than ClickHouse, \`${opensearch.coldRatio}x\` faster than OpenSearch, \`${comparison.duckdbIndexedRatio}x\` faster than DuckDB; \`count\` (${count.count + 'q'}) \`${count.latency}\`, \`group_by\` (${groupBy.count + 'q'}) \`${groupBy.latency}\` (**${groupBy.wins} #1**, \`${groupBy.coldRatio}x\` faster cold & \`${groupBy.hotRatio}x\` faster hot than BYOC \`${groupBy.baseline}\`), \`recent\` (${recent.count + 'q'}) \`${recent.latency}\` (**${recent.wins} #1**, \`${recent.coldRatio}x\` faster cold & \`${recent.hotRatio}x\` faster hot than BYOC \`${recent.baseline}\`); \`${comparison.transferRatio}x\` fewer S3 bytes and \`${comparison.getRatio}x\` fewer S3 GETs than Datadog BYOC.`;

/** @param {boolean} includeSplitFiles */
function markdownRows(includeSplitFiles) {
  const noIndexDescription = "Zero Text Index" + (includeSplitFiles ? ", `cols.tca + extra.tca`)" : ")");
  return [
    `- **${indexed.name} (\`snissn/gomap\` \`main\` incl. \`#7043\` + \`#7044\`, Pure Go · Indexed):** **\`${indexed.cold}\`** cold (\`1.00x\` **#1 overall**), **\`${indexed.hot}\`** hot (**#1 overall**), **\`${indexed.coldWins}\`** #1 cold wins & **\`${comparison.hotWins}\`** #1 hot S3 wins (**${groupBy.wins}** \`group_by\`, **${recent.wins}** \`recent\`), **\`${indexed.gets}\`** GETs, **\`${indexed.download}\`** downloaded (**#1 lowest**, \`${comparison.transferRatio}x\` less than BYOC), **\`${indexed.load}\`** core-hr load (\`$0.20\`, \`27.69 GiB\` peak load RSS), **\`${indexed.storage}\`** (\`39.01 GiB\`, **#1 smallest indexed**) S3 (\`$0.96/mo\`), \`$0.15\`/1k cold searches, **\`${indexed.cost}\`** total (**#1 lowest**, break-even vs. DuckDB at \`${comparison.duckdbBreakEven}\` searches vs. Datadog BYOC \`${comparison.datadogBreakEven}\`).`,
    `- **${datadog.name}** (Quickwit, Rust · Indexed): \`${datadog.cold}\` cold (\`${datadog.coldRatio}x\`), \`${datadog.hot}\` hot, \`${datadog.gets}\` GETs, \`${datadog.download}\` downloaded, \`${datadog.load}\` core-hr load, \`${markdownStorage(datadog.storage)}\` S3, \`${datadog.cost}\` total.`,
    `- **${clickhouse.name}** (\`MergeTree\` S3 · Indexed): \`${clickhouse.cold}\` cold (\`${clickhouse.coldRatio}x\`), \`${clickhouse.hot}\` hot, \`${clickhouse.gets}\` GETs, \`${clickhouse.download}\` downloaded, \`${clickhouse.load}\` core-hr load, \`${markdownStorage(clickhouse.storage)}\` S3, \`${clickhouse.cost}\` total.`,
    `- **TreeDB \`--no-index\` (Pure Go · ${noIndexDescription}:** **\`${noIndex.cold}\`** cold (**#1 no-index**, \`${clickhouseNoIndex.coldRatio}x\` faster than ClickHouse No-Index, \`${duckdb.coldRatio}x\` faster than DuckDB, faster than indexed OpenSearch!), **\`${noIndex.hot}\`** hot, **\`${noIndex.gets}\`** GETs (\`6.70x\` fewer than DuckDB), **\`${noIndex.download}\`** downloaded, **\`${noIndex.load}\`** core-hr load, **\`${noIndex.storage}\`** (**#1 smallest overall**, \`18.2%\` smaller than DuckDB \`${markdownStorage(duckdb.storage)}\`, \`2.02x\` smaller than ClickHouse No-Index \`${clickhouseNoIndex.storage}\`), **\`${noIndex.cost}\`** total (**\`${comparison.noIndexDuckdbCost}x\` cheaper than DuckDB**).`,
    `- **ClickHouse \`CH_NO_INDEX=on\`** (\`MergeTree\` S3 · No Text Index, 1×57q): \`${clickhouseNoIndex.cold}\` cold, \`${clickhouseNoIndex.hot}\` hot, \`${clickhouseNoIndex.load}\` core-hr load, \`${clickhouseNoIndex.storage}\` S3, \`${clickhouseNoIndex.cost}\` total (excl. S3 GETs).`,
    `- **${opensearch.name}** (searchable snapshot · Indexed): \`${opensearch.cold}\` cold (\`${opensearch.coldRatio}x\`), \`${opensearch.hot}\` hot (local NVMe file cache, 0 S3 GETs), \`${opensearch.gets}\` GETs, \`${opensearch.download}\` downloaded, \`${opensearch.load}\` core-hr load, \`${markdownStorage(opensearch.storage)}\` S3, \`${opensearch.cost}\` total.`,
    `- **${duckdb.name}** (sorted Parquet · No Index): \`${duckdb.cold}\` cold (\`${comparison.duckdbIndexedRatio}x\`), \`${duckdb.hot}\` hot, \`${duckdb.gets}\` GETs, \`${duckdb.download}\` downloaded, \`${duckdb.load}\` core-hr load, \`${markdownStorage(duckdb.storage)}\` S3, \`${duckdb.cost}\` total.`,
  ];
}

/** @param {"benchmarks" | "object-storage"} route */
export function searchBenchMarkdown(route) {
  if (route === "object-storage") {
    return `The SearchBench adapter replaced ${evidence.removed} of custom code with the native builder. On one million OpenTelemetry records, ${evidence.parity} queries returned matching results with and without the text index.

## ${markdownHeading}

- **Environment & Protocol:** ${protocol}
- **6-Way Comparison (Indexed & No-Index):**
${markdownRows(true).map((row) => "  " + row).join("\n")}
- **Category & Efficiency Highlights:** ${highlights}
- **Honest Caveats:** Datadog BYOC (Quickwit, Rust) still wins \`${datadog.coldWins}\` individual cold queries (\`Q11\`/\`Q14\`/\`Q15\`, \`1.11x–1.21x\`) and is Indexed-only; DuckDB is No-Index-only at 1B/S3; ClickHouse leads raw ingest CPU (\`${clickhouse.load}\` vs. \`${indexed.load}\` core-hr); OpenSearch's \`${opensearch.hot}\` hot geomean reads local NVMe file cache (\`0\` S3 GETs).
- **Provenance:** ${searchBenchSource.harness} · \`snissn/gomap#6718\` (${searchBenchSource.tracker}).`;
  }

  return `### ${markdownHeading}

${protocol}

${markdownRows(false).join("\n")}

With indexes, TreeDB was ${highlights}

Datadog BYOC won ${datadog.coldWins} cold queries (\`Q11\`, \`Q14\` and \`Q15\`, by 1.11x–1.21x). We tested Datadog only with indexes and DuckDB only without them. ClickHouse used ${clickhouse.load} core-hours to load vs. ${indexed.load} for TreeDB. OpenSearch’s ${opensearch.hot} warm result used local NVMe cache with zero S3 GETs.

[SearchBench harness](${searchBenchSource.harness}) · [snissn/gomap#6718](${searchBenchSource.tracker}) · [Follow-up #7035](${searchBenchSource.followup})

### Native column storage

- **Native Engine Path (\`snissn/gomap#7049\` + \`#7230\` \`cdebb31af967\`):** \`snissn/searchbench\` (\`feat/treedb-adapter\`) runs directly on TreeDB's native \`ColumnSplit\` (\`T3CS\`) + unified \`AutoCodec\` + O(R) streaming \`objstore.BuildSplitSetFromParquet\` ingest path — retiring **\`${evidence.removed}\`** of custom columnar/codec/prefetch/Parquet-loader code (\`cols.go\` & \`extra.go\` \`-1,482 LOC\`; zero direct \`klauspost/compress\` or \`minio/minlz\` deps) with **\`${evidence.parity}\` exact parity** on real 1M OTel Parquet across both Indexed (\`${evidence.indexedBuild}\` build = \`${evidence.buildGain}x\` faster, bit-identical \`${evidence.indexedSize}\`, \`cols.tcs\` \`${evidence.colsReduction}\` smaller, origin bytes \`${evidence.originReduction}\` lower) and \`--no-index\` (\`${evidence.noIndexSize}\`, \`${evidence.parquetRatio}x\` smaller than Parquet) modes. On embedded local DBs, first-class parallel Parquet ingest (\`Collection.IngestFiles\` / SQL \`COPY FROM '*.parquet'\`) sustains **\`${evidence.medianIngest}\`** median (\`${evidence.peakIngest}\` peak, \`${evidence.allocations}\` allocs, \`${evidence.rowDisk}\` vs \`${evidence.rowParquet}\` Parquet) on durable \`ENGINE = row\` and **\`${evidence.mixedIngest}\`** on mixed 11-col OTel at **\`${evidence.mixedDisk}\`** WAL-excluded vs. \`${evidence.mixedParquet}\` raw Parquet (\`${evidence.mixedReduction}\` smaller, \`host111\`); \`objstore.BuildSplitSetFromParquet\` streams 100k 16-column OTel Parquet into sorted \`ColumnSplit\` + \`TextV3\` splits at **\`${evidence.splitBuild}\`** median (**\`894k rows/s\`** peak, \`-93.8%\` allocs, \`host111\`).`;
}
