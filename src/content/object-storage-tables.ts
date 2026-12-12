import type { TableData } from '../data/table';

export const transferSizes = [
  ["187 MiB", "Full compressed pack"],
  ["1.53 MiB", "Initial download"],
  ["12.05 MiB", "Unpacked index on disk"],
  ["19.44 MiB", "Remote reads across five queries"],
] as const;

export const transferIntro = "Five queries and their repeats fetched 10.35% of the remote data in the snissn/gomap pack. A broad scan can read much more.";

export const symbolSteps = [
  { label: "Open", code: "1.53 MiB", detail: "Download the index metadata. The log files stay on the server." },
  { label: "Find", code: "7 requests · 896 KiB", detail: "Fetch just the blocks for the first symbol lookup." },
  { label: "Repeat", code: "0 requests · 0.31 ms", detail: "Read those blocks from the local cache." },
];

function comparison(caption: string, headings: string[], rows: string[][]) {
  const table: TableData = {
    variant: "comparison",
    caption,
    columns: headings.map((content, i) => i ? { content, align: "numeric" } : content),
    rows,
  };
  return { table, headings, rows };
}

type Source = [label: string, href: string];
type Report = {
  id: string;
  title: string;
  intro: string;
  sections: {
    title: string;
    detail: string;
    results: ReturnType<typeof comparison>;
    notes?: string[];
    sources?: Source[];
  }[];
};

// The comparisons and subsequent TreeDB runs used different machines and builds.
// Keep the original baselines together so later optimizations never replace a single column.
const archive = "https://github.com/snissn/treedb-site/blob/";
const baseline50k = archive + "904c552d8d2035d8a84f2e187f7e91935d0d4f51/scripts/build.mjs";
const baseline1m = archive + "32db49ec0b5e31396b441c51a025430b78d3b6f2/scripts/build.mjs";
const firstRetest = "https://github.com/snissn/gomap/issues/6733#issuecomment-7496095031";
const prefetch = "https://github.com/snissn/gomap/issues/6822#issuecomment-7501159865";
const scale = "https://github.com/snissn/gomap/issues/6908#issuecomment-7511034336";
const cacheHeaders = ["Query", "Cold", "Disk restart", "RAM p50", "Cold GETs", "Cold data"];
const vectorHeaders = ["Reader", "Cold", "Warm", "Recall@10"];

export const storageReports: Report[] = [
  {
    id: "http-range",
    title: "HTTP range requests by query",
    intro: "This test simulated network delay. With no added delay, the first symbol lookup took 9.8 ms. With 25 ms per round trip, it took 211.9 ms.",
    sections: [{
      title: "Three of the five queries",
      detail: "The first run fetched missing blocks over HTTP. Each repeat issued zero requests. The table uses the run with no added delay.",
      results: comparison("snissn/gomap · HTTP range reads",
        ["Query", "Cold", "Repeat", "Cold GETs", "Cold data"], [
          ["Symbol", "9.8 ms", "0.31 ms", "7", "896 KiB"],
          ["Text search", "185.1 ms", "11.67 ms", "51", "6.38 MiB"],
          ["Callers", "296.5 ms", "21.66 ms", "93", "11.55 MiB"],
        ]),
      notes: [
        "The queries looked up the definition of OpenBackendWithCachedLeafLog, searched for “durable root snapshot rebind” and found callers of CompactStorage.",
        "The 1.12 GB working tree contained 7,677 files, 53,367 chunks, 81,819 symbols and 743,127 call graph edges. The 209.5 MB database kept 187.78 MiB of leaf and value logs on the server.",
      ],
      sources: [["HTTP range experiment", "https://github.com/snissn/treedb-repo-mcp/pull/185"]],
    }],
  },
  {
    id: "live-aws-s3",
    title: "S3 reads before and after caching",
    intro: "Live S3 Standard · c7i.xlarge in us-east-1a. A cold query fetched blocks from S3. After a restart, TreeDB read them from disk. Both disk and memory (RAM) repeats made zero S3 requests.",
    sections: [
      {
        title: "Repository search · snissn/gomap",
        detail: "Opening the 211.6 MB index took 274.8 ms. The symbol and caller queries both targeted OpenBackend.",
        results: comparison("S3 Standard · repository search", cacheHeaders, [
          ["Symbol", "288.8 ms", "0.91 ms", "0.017 ms", "4", "473 KiB"],
          ["Callers", "317.4 ms", "1.95 ms", "0.071 ms", "3", "384 KiB"],
          ["Text (BM25)", "1,432.2 ms", "31.64 ms", "4.35 ms", "37", "4.49 MiB"],
          ["Phrase", "840.5 ms", "50.57 ms", "3.19 ms", "26", "3.25 MiB"],
        ]),
        notes: [
          "The 1.59 MiB metadata download expanded to 7.07 MiB on disk. The four cold queries fetched 8.60 MiB from 194.7 MiB of remote data.",
          "For context, a single 128 KiB S3 request took 25.14 ms at the median and 38.49 ms at the 95th percentile.",
        ],
      },
      {
        title: "Vector search · snissn/treedb-repo-mcp",
        detail: "Opening this index took 471.0 ms. Its 85.5 KiB archive expanded to 779 KiB locally. All ten logs and thirteen column and vector files stayed on S3.",
        results: comparison("S3 Standard · 384-dimensional vectors", cacheHeaders, [
          ["Symbol", "95.8 ms", "0.92 ms", "0.022 ms", "3", "310 KiB"],
          ["Callers", "37.6 ms", "0.70 ms", "0.018 ms", "2", "256 KiB"],
          ["Vector", "1,356.6 ms", "45.03 ms", "5.40 ms", "117", "13.6 MiB"],
          ["Hybrid", "245.2 ms", "12.05 ms", "7.50 ms", "8", "833 KiB"],
        ]),
        notes: ["The symbol was NewHTTPRangeReaderAt. The caller query targeted FetchRemoteRange. Vector search reranked approximate neighbors. Hybrid combined nearest neighbors with BM25 text search."],
        sources: [["Original S3 cache measurements", archive + "5aefd18860d38ecfc876c947ac3d2958e4667d94/scripts/build.mjs#L888-L991"]],
      },
    ],
  },
  {
    id: "s3-h2h-benchmark",
    title: "TreeDB, SlateDB, LanceDB and DuckDB on S3",
    intro: "All four engines used the same S3 Standard bucket and c7i.xlarge in us-west-2a. TreeDB Express used a separate S3 Express One Zone bucket. Cold means the first query. Warm means a repeat. A dash means no result for that setup.",
    sections: [
      {
        title: "50,000 documents · 128 dimensions",
        detail: "TreeDB d950de13 read documents. SlateDB 0.4 read raw keys. LanceDB 0.42.1 used native S3. DuckDB 2.0.1 read Parquet through httpfs. The input occupied 26.20 MiB as compressed Parquet or 69.17 MiB as JSONL.",
        results: comparison("50k · S3 Standard and a separate Express run",
          ["Operation", "TreeDB Standard", "SlateDB", "LanceDB", "DuckDB", "TreeDB Express"], [
            ["Cold open", "80.7 ms", "414.3 ms", "Per query", "Per query", "33.5 ms"],
            ["Point read · cold p50", "60.94 ms", "24.03 ms", "257.60 ms", "75.57 ms", "26.35 ms"],
            ["Point read · warm p50", "10.88 ms", "0.30 ms", "36.27 ms", "10.54 ms", "12.35 ms"],
            ["BM25 · cold p50", "0.68 ms", "—", "555.08 ms", "—", "0.61 ms"],
            ["BM25 · warm p50", "0.59 ms", "—", "114.59 ms", "—", "0.60 ms"],
            ["Group sum · cold", "80.20 ms", "—", "163.05 ms", "83.32 ms", "68.01 ms"],
            ["Group sum · warm", "0.43 ms", "—", "33.09 ms", "10.32 ms", "0.50 ms"],
            ["Publish 5,000 more", "267.0 ms", "162.3 ms", "155.8 ms", "—", "81.0 ms"],
          ]),
        notes: [
          "Point reads show the median (p50). TreeDB’s warm reads used RAM. From disk they took 21.78 ms on Standard and 13.83 ms on Express. BM25 searched for three rare terms. The group query summed amounts by category.",
          "The update timed a TreeDB delta upload, a SlateDB flush and a LanceDB append. TreeDB uploaded 2.22 MiB of 114.18 MiB. Its local writes took another 94.0 ms on Standard and 85.6 ms on Express.",
        ],
        sources: [["50k measurements", baseline50k + "#L1866-L1949"], ["TreeDB d950de13", "https://github.com/snissn/gomap/commit/d950de13"]],
      },
      {
        title: "50,000 documents · vector search",
        detail: "A filter kept 5,000 candidates. Recall@10 measures how many of the exact top ten the search returned. Higher is better. LanceDB used S3 Standard. Its refined run set nprobes to 32 and refine_factor to 10.",
        results: comparison("50k · 10% filter · baseline", vectorHeaders, [
          ["TreeDB Standard", "3,047 ms", "1.44 ms", "1.0000"],
          ["LanceDB", "498.5 ms", "54.23 ms", "0.34"],
          ["LanceDB refined", "826.2 ms", "79.89 ms", "0.77"],
          ["TreeDB Express", "838.5 ms", "1.45 ms", "1.0000"],
        ]),
        notes: ["LanceDB had the quickest first search. TreeDB returned all ten matches and took less time on repeat. In a later run, TreeDB 6ed876f46 fetched blocks in parallel and cut the first search to 242.4 ms on Standard and 92.1 ms on Express, still with all ten matches."],
        sources: [["Vector baseline", baseline50k + "#L4807-L4812"], ["Prefetch results", prefetch], ["TreeDB 6ed876f46", "https://github.com/snissn/gomap/commit/6ed876f46"]],
      },
      {
        title: "1 million documents · 64 dimensions",
        detail: "On the same c7i.xlarge, TreeDB d3bed018 stored JSON plus full-text, secondary and vector indexes in 1,582.24 MiB. LanceDB 0.42.1 used IVF-PQ and full-text search. DuckDB 2.0.1 read 234.83 MiB of compressed Parquet. The group query used eight categories.",
        results: comparison("1M · S3 Standard and a separate Express run",
          ["Operation", "TreeDB Standard", "LanceDB", "DuckDB", "TreeDB Express"], [
            ["Cold open", "93.8 ms", "100.1 ms", "Per query", "32.4 ms"],
            ["Point read · cold p50", "158.8 ms", "176.2 ms", "114.8 ms", "12.35 ms"],
            ["Point read · warm p50", "8.3 µs", "122.4 ms", "28.98 ms", "6.2 µs"],
            ["BM25 · cold p50", "344.3 ms", "485.6 ms", "—", "67.7 ms"],
            ["BM25 · warm p50", "0.53 ms", "34.27 ms", "—", "0.52 ms"],
            ["Group sum · cold", "289.6 ms", "101.0 ms", "121.4 ms", "29.9 ms"],
            ["Group sum · warm", "0.90 ms", "42.51 ms", "13.00 ms", "0.90 ms"],
          ]),
        notes: [
          "DuckDB had the fastest cold point read on Standard. TreeDB’s warm point reads took microseconds and issued no S3 requests.",
          "Mirroring from Express to Standard took 8.99 s at 176 MiB/s. A repeat copied zero bytes in 96.2 ms. After 50,000 additions the mirror took 6.06 s.",
        ],
        sources: [["1M measurements", baseline1m + "#L1954-L2023"], ["Run notes and 50k retest", firstRetest]],
      },
      {
        title: "1 million documents · vector search",
        detail: "The 10% filter kept 100,000 candidates. On S3 Standard, TreeDB and refined LanceDB both returned the exact top ten. LanceDB was faster cold and TreeDB was faster warm.",
        results: comparison("1M · 10% filter · c7i.xlarge", vectorHeaders, [
          ["TreeDB Standard", "5.30 s", "4.96 ms", "1.0000"],
          ["LanceDB", "606.9 ms", "105.6 ms", "0.90"],
          ["LanceDB refined", "751.2 ms", "128.4 ms", "1.0000"],
          ["TreeDB Express", "1.45 s", "4.91 ms", "1.0000"],
        ]),
        sources: [["Vector comparison and settings", baseline1m + "#L5121-L5126"]],
      },
    ],
  },
  {
    id: "s3-vector-scale",
    title: "TreeDB vector search at 1 million and 10 million documents",
    intro: "These later tests used TreeDB 40414f595 on a larger c7i.4xlarge in us-west-2a. Only TreeDB ran on this machine. The searches used 64-dimensional vectors. Recall@10 of 1.0000 means all ten exact matches were found.",
    sections: [
      {
        title: "1 million documents · Standard and Express",
        detail: "The 1.54 GiB index contained clustered vectors. A simple filter kept 10% of the documents. Combining it with a range condition kept 3%. Dashes mark values the run notes did not break out.",
        results: comparison("1M · TreeDB · c7i.4xlarge", ["Tier and filter", "Cold", "Warm", "Recall@10"], [
          ["Standard · all", "1.59 s", "—", "—"],
          ["Standard · 10%", "1.63 s", "—", "1.0000"],
          ["Standard · 3%", "1.33 s", "—", "1.0000"],
          ["Express · all", "437.6 ms", "8.17 ms", "0.9000"],
          ["Express · 10%", "471.7 ms", "11.15 ms", "1.0000"],
          ["Express · 3%", "561.8 ms", "9.39 ms", "1.0000"],
        ]),
        notes: [
          "Warm queries on Standard took 7.79–10.50 ms across the three filters. Warm queries on both tiers issued zero GETs.",
          "Copying the snapshot from Express to Standard took 9.27 s at 170 MiB/s. During a simulated Express outage, the query fell back to Standard in 1.26 s with all ten matches and zero errors.",
        ],
        sources: [["1M results and failover", scale]],
      },
      {
        title: "10 million documents · S3 Express One Zone",
        detail: "The index occupied about 15.8 GiB on S3. No logs or column files were stored locally. The 10% filter left 1 million candidates. The combined filter left 300,000.",
        results: comparison("10M · TreeDB · c7i.4xlarge", ["Filter", "Cold", "Warm", "Recall@10", "Cold GETs", "Cold data"], [
          ["All documents", "2.07 s", "203.7 ms", "0.9000", "483", "765.5 MiB"],
          ["10% filter", "2.32 s", "207.5 ms", "1.0000", "1,385", "880.6 MiB"],
          ["3% combined", "3.22 s", "210.4 ms", "0.9000", "3,104", "881.9 MiB"],
        ]),
        sources: [["10M results and transfer sizes", scale]],
      },
    ],
  },
];

export const landscape: TableData = {
    caption: "Measured TreeDB vs. published vendor claims",
    stickyFirst: true,
    columns: ["System / Substrate", "Evidence Basis", "Scope & Architecture", {"content": "Cold / Warm Latency", "align": "numeric"}, "Pricing & Compute Model"],
    rows: [
      {"cells": [[["strong", "TreeDB Object-Storage Mode"]], [["strong", "Measured TreeDB"]], ["Open-source MIT multi-model B+Tree (KV, AST symbols, call graphs, BM25F text, vectors); index-local, immutable ", ["code", ".log"], " segments over HTTP ", ["code", "Range"]], [["strong", "9.8 ms"], " (0 ms RTT) / ", ["strong", "211.9 ms"], " (25 ms RTT) cold · ", ["strong", "0.31 ms"], " warm (", ["code", "find_symbol"], ")"], [["strong", "$0 compute · $0 TreeDB query fees"], " (storage-provider request/transfer rates may apply; $0 req/egress on Latitude.sh or public GitHub Releases)"]], "highlight": true},
      [[["strong", "AWS S3 Vectors"]], "Published vendor claim", "Managed vectors-only index on S3", "Sub-second cold · 60–100 ms warm", "$0.06/GB-mo + $2.50/1M queries + per-TB scan"],
      [[["strong", "turbopuffer"]], "Published vendor claim", "Closed SaaS vector + full-text engine on S3/GCS", "~316–874 ms cold · ~13–14 ms warm", "$16–$4,096+/mo + per-PB queried"],
      [[["strong", "Kosha"]], "Published vendor claim", "OSS Rust S3 + NVMe search cluster (search cluster only)", "13.8 ms warm p50 BM25 (10M MS MARCO)", "Self-hosted NVMe search cluster compute + S3"],
      [[["strong", "Zilliz Cloud"]], "Published vendor claim", "Managed Milvus vector cluster", "2–7 ms warm p99", "Provisioned / tiered cloud compute"],
      [[["strong", "Latitude.sh Storage / Cloudflare R2 / GitHub Releases"]], "Published storage substrates", ["S3-compatible NVMe object storage & static release hosts — pair directly with TreeDB HTTP ", ["code", "Range"]], "Substrate RTT (pairs with TreeDB local cache)", ["Latitude.sh: ", ["strong", "$0.0085–$0.024/GB-mo"], " ($0 request fees, $0 egress) · R2: $0 egress · GitHub Releases: ", ["strong", "$0"], " public repos"]],
    ],
  };
