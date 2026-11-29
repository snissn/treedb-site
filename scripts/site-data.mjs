// Single source of truth for every measured number rendered on treedb.dev.
// Figures, ledgers, and tables all read from here so diagrams can never drift
// from the benchmark ledger. Comparator guardrail: MongoDB 9, SQLite, Milvus,
// Qdrant (engine) and XERJ / git grep + read_file (agents). Never PebbleDB.

export const SITE = {
  origin: "https://treedb.dev",
  engineRepo: "https://github.com/snissn/gomap",
  agentsRepo: "https://github.com/snissn/treedb-repo-mcp",
  piPackage: "https://www.npmjs.com/package/@snissn/pi-treedb",
  extractionIssue: "https://github.com/snissn/gomap/issues/5972",
  installCmd: "curl -fsSL https://treedb.dev/install.sh | sh",
  llmsPrompt: "Follow https://treedb.dev/llms.txt to install and configure treedb-repo-mcp for this workspace.",
  idleRam: "47 MiB",
};

// Hero proof ledger on "/" — four database comparators.
export const ENGINE_LEDGER = [
  {
    vs: "vs. MongoDB 9",
    scope: "Mongo API · 0–32 idx",
    ratio: "1.5–4.4×",
    unit: "faster inserts",
    us: { label: "607,941 docs/s", v: 607941 },
    them: { label: "219,095", v: 219095 },
    foot: "@ 2 idx · 100k BSON docs · higher is better",
  },
  {
    vs: "vs. SQLite",
    scope: "WAL · VACUUM",
    ratio: "10.1×",
    unit: "smaller on disk",
    us: { label: "15.5 B/doc", v: 15.5 },
    them: { label: "156.7 B/doc", v: 156.7 },
    foot: "100k docs · 2 idx · 983k vs 370k docs/s insert",
  },
  {
    vs: "vs. Milvus",
    scope: "networked · c=32",
    ratio: "4.8×",
    unit: "QPS at higher recall",
    us: { label: "10,853 QPS", v: 10853 },
    them: { label: "2,257", v: 2257 },
    foot: "100k × 128d · recall@10 .9525 vs .9210",
  },
  {
    vs: "vs. Qdrant 1.19",
    scope: "same host · 6 CPU",
    ratio: "+19.1%",
    unit: "QPS at higher recall",
    us: { label: "1,041 QPS", v: 1041 },
    them: { label: "874", v: 874 },
    foot: "500K × 768d · 97.50 vs 95.55% · +14.8% @ 6c",
  },
];

// Hero proof ledger on "/agents".
export const AGENTS_LEDGER = [
  {
    vs: "vs. git grep + read_file",
    scope: "15 tasks",
    ratio: "14.5×",
    unit: "fewer context tokens",
    us: { label: "19,228 tokens", v: 19228 },
    them: { label: "279,081", v: 279081 },
    foot: "top-3 read_file · hit@1 14/15 vs 8/15",
  },
  {
    vs: "vs. XERJ",
    scope: "repo + 500 PRs",
    ratio: "18.3–26×",
    unit: "less RAM",
    us: { label: "153 MiB RSS", v: 153 },
    them: { label: "2.73 GiB", v: 2795 },
    foot: "26× on the Rust phrase suite · lower is better",
  },
  {
    vs: "vs. XERJ",
    scope: "Linux v6.12",
    ratio: "200–479×",
    unit: "faster exact phrase",
    us: { label: "2.3 ms p50", v: 2.3 },
    them: { label: "454 ms", v: 454 },
    foot: "featherweight corpus · durable command WAL",
  },
  {
    vs: "vs. XERJ",
    scope: "BEIR nDCG@10",
    ratio: "6 / 6",
    unit: "retrieval wins",
    us: { label: "65.1 ms hybrid p50", v: 65.1 },
    them: { label: "1,588 ms", v: 1588 },
    foot: "NFCorpus · SciFact · FiQA · same bge-m3 server",
  },
];

// Byte-proportional compression figure on "/".
export const COMPRESSION_PAIRS = [
  {
    id: 1,
    title: "Indexed collection, compacted",
    ratio: "10.1×",
    them: { name: "SQLite", tag: "WAL · VACUUM", v: 156.7 },
    us: { name: "TreeDB", tag: "template-v1", v: 15.5 },
    pxPerByte: 1.5,
    scaleBar: { bytes: 50 },
    note: "100k docs, batch 16k, two secondary indexes, compacted. SQLite in WAL mode after VACUUM.",
  },
  {
    id: 2,
    title: "Mongo-compatible gateway, post-load",
    ratio: "14×",
    them: { name: "MongoDB 9", tag: "post-load du", v: 1148 },
    us: { name: "TreeDB", tag: "Mongo gateway", v: 81 },
    pxPerByte: 0.2,
    scaleBar: { bytes: 100 },
    note: "200k BSON documents (~988 B each), on-disk bytes after load (du). TreeDB gateway vs MongoDB 9.0.8.",
  },
];

// /benchmarks — paired, to-scale bars shown before each table.
export const ENGINE_PAIRS = [
  { label: "Mongo API inserts @ 2 idx", them: "MongoDB 9.0.8", us: 607941, ref: 219095, unit: "docs/s", better: "higher", ratio: "2.8×" },
  { label: "YCSB 95/5, durable", them: "MongoDB 8.2.7", us: 35471, ref: 21382, unit: "ops/s", better: "higher", ratio: "1.66×" },
  { label: "Indexed insert, 2 idx", them: "SQLite WAL", us: 983445, ref: 370370, unit: "docs/s", better: "higher", ratio: "2.66×" },
  { label: "Compacted size, 2 idx", them: "SQLite WAL", us: 15.5, ref: 156.7, unit: "B/doc", better: "lower", ratio: "10.1×" },
  { label: "Vector QPS, 100k × 128d", them: "Milvus", us: 10853, ref: 2257, unit: "QPS", better: "higher", ratio: "4.8×" },
  { label: "Vector QPS, 500K × 768d, 6c", them: "Qdrant 1.19", us: 2522, ref: 2197, unit: "QPS", better: "higher", ratio: "+14.8%" },
];

export const TOKEN_PAIRS = [
  { label: "treedb-repo-mcp (ref-pinned)", v: 19228, us: true, note: "hit@1 14/15 · drift=false 15/15" },
  { label: "git grep + top-1 read_file", v: 129630, note: "hit@1 8/15" },
  { label: "git grep + top-3 read_file", v: 279081, note: "hit@1 8/15" },
];

export const XERJ_PAIRS = [
  { label: "Home turf RSS (repo + 500 PRs)", us: 153, ref: 2795, unit: "MiB", better: "lower", ratio: "18.3×" },
  { label: "Home turf ingest", us: 37.9, ref: 234.6, unit: "s", better: "lower", ratio: "6.19×" },
  { label: "Rust exact phrase, cold p50", us: 2.7, ref: 167, unit: "ms", better: "lower", ratio: "62×" },
  { label: "Idle RSS after 120 s", us: 47, ref: 346, unit: "MiB", better: "lower", ratio: "7.3×" },
  { label: "FiQA hybrid p50", us: 65.1, ref: 1588, unit: "ms", better: "lower", ratio: "24.4×" },
];
