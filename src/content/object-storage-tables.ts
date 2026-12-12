import type { TableData } from '../data/table';

export const tables = [
  {
    caption: "1.12 GB working tree → 1.53 MiB cold bootstrap",
    stickyFirst: true,
    columns: [["Measured Query (", ["code", "snissn/gomap"], ")"], {"content": ["Cold HTTP ", ["code", "Range"], " Reqs"], "align": "numeric"}, {"content": "Cold Bytes Fetched", "align": "numeric"}, {"content": "Cold Latency", "align": "numeric"}, {"content": "Warm Reqs", "align": "numeric"}, {"content": "Warm Latency", "align": "numeric"}],
    rows: [
      {"cells": [[["strong", [["code", "find_symbol"]]]], [["strong", "7"]], [["strong", "896 KiB"]], [["strong", "9.8 ms"], " (0 ms RTT) / ", ["strong", "211.9 ms"], " (25 ms S3/CDN RTT)"], [["strong", "0"]], [["strong", "0.31 ms"]]], "highlight": true},
      [[["strong", [["code", "search_code"]]]], "51", "6.38 MiB", "On-demand page fault", [["strong", "0"]], [["strong", "11.67 ms"]]],
      [[["strong", [["code", "code_graph(callers)"]]]], "93", "11.55 MiB", "On-demand page fault", [["strong", "0"]], [["strong", "21.66 ms"]]],
      [[["strong", "Total (all 5 queries + warm repeats)"]], "On-demand", [["strong", "19.44 MiB"], " (10.35% of 187.78 MiB)"], "89.65% of segments untouched", [["strong", "0"]], "Served from local block cache"],
    ],
  },
  {
    caption: "Real S3 Range, persistent disk block cache & remote vector search — snissn/gomap Lexical + AST + Graph (211.6 MB DB · 0 local .log)",
    stickyFirst: true,
    columns: [[["code", "snissn/gomap"], " Lexical + AST + Graph (", ["code", "211.6 MB"], " DB · ", ["code", "0"], " local ", ["code", ".log"], ")"], {"content": "Cold S3 Range", "align": "numeric"}, {"content": "Cold Reqs / Bytes", "align": "numeric"}, {"content": "Warm Disk Restart (0 S3 reqs)", "align": "numeric"}, {"content": "Warm RAM p50 (0 S3 reqs)", "align": "numeric"}],
    rows: [
      {"cells": [[["strong", [["code", "find_symbol(\"OpenBackend\")"]]]], "288.8 ms", "4 / 473 KiB", [["strong", "0.91 ms"], " (318× faster)"], [["strong", "0.017 ms"], " (17 µs)"]], "highlight": true},
      [[["strong", [["code", "code_graph(callers, \"OpenBackend\")"]]]], "317.4 ms", "3 / 384 KiB", [["strong", "1.95 ms"], " (163× faster)"], [["strong", "0.071 ms"], " (71 µs)"]],
      [[["strong", [["code", "search_code"], " (BM25 lexical)"]]], "1,432.2 ms", "37 / 4.49 MiB", [["strong", "31.64 ms"], " (45× faster)"], [["strong", "4.35 ms"]]],
      [[["strong", [["code", "phrase_search"]]]], "840.5 ms", "26 / 3.25 MiB", [["strong", "50.57 ms"], " (16.6× faster)"], [["strong", "3.19 ms"]]],
    ],
  },
  {
    caption: "Real S3 Range, persistent disk block cache & remote vector search — snissn/treedb-repo-mcp Vector + Hybrid (384d column_assets/ · 0 local .log/.tca)",
    stickyFirst: true,
    columns: [[["code", "snissn/treedb-repo-mcp"], " Vector + Hybrid (384d ", ["code", "column_assets/"], " · ", ["code", "0"], " local ", ["code", ".log"], "/", ["code", ".tca"], ")"], {"content": "Cold S3 Range", "align": "numeric"}, {"content": "Cold Reqs / Bytes", "align": "numeric"}, {"content": "Warm Disk Restart (0 S3 reqs)", "align": "numeric"}, {"content": "Warm RAM p50 (0 S3 reqs)", "align": "numeric"}],
    rows: [
      [[["strong", [["code", "find_symbol(\"NewHTTPRangeReaderAt\")"]]]], "95.8 ms", "3 / 310 KiB", [["strong", "0.92 ms"]], [["strong", "0.022 ms"], " (22 µs)"]],
      [[["strong", [["code", "code_graph(callers, \"FetchRemoteRange\")"]]]], "37.6 ms", "2 / 256 KiB", [["strong", "0.70 ms"]], [["strong", "0.018 ms"], " (18 µs)"]],
      {"cells": [[["strong", [["code", "search_code(mode=\"vector\")"]]], " (ANN + ", ["code", "quantized_rerank"], ")"], "1,356.6 ms", "117 / 13.6 MiB", [["strong", "45.03 ms"]], [["strong", "5.40 ms"]]], "highlight": true},
      {"cells": [[["strong", [["code", "search_code(mode=\"hybrid\")"]]], " (BM25 + ANN)"], "245.2 ms", "8 / 833 KiB", [["strong", "12.05 ms"]], [["strong", "7.50 ms"]]], "highlight": true},
    ],
  },
  {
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
  },
  {
    caption: "4-Way Object-Store DB Head-to-Head on Live AWS S3",
    stickyFirst: true,
    columns: ["Workload Axis (50k Docs · 128D Vectors)", {"content": "TreeDB (S3 Standard)", "align": "numeric"}, {"content": "TreeDB (S3 Express)", "align": "numeric"}, {"content": "SlateDB 0.4 (KV only)", "align": "numeric"}, {"content": "LanceDB 0.42.1", "align": "numeric"}, {"content": ["DuckDB 2.0.1 (", ["code", "httpfs"], ")"], "align": "numeric"}],
    rows: [
      [[["strong", "Cold Open / Bootstrap"]], "80.7 ms (29.6 KiB meta)", [["strong", "33.5 ms"], " (0 local logs)"], "414.3 ms", "per-query connect", "per-query connect"],
      [[["strong", "Axis 1 · Cold Point Lookup (p50)"]], ["60.94 ms (", ["code", "col.Get"], ")"], [["strong", "26.35 ms"], " (", ["code", "col.Get"], ")"], [["strong", "24.03 ms"], " (raw KV)"], "257.60 ms", "75.57 ms"],
      [[["strong", "Axis 1 · Warm Point Lookup (p50, 0 S3 GETs)"]], "10.88 ms RAM · 21.78 ms disk", "12.35 ms RAM · 13.83 ms disk", [["strong", "0.30 ms"], " (raw KV)"], "36.27 ms", "10.54 ms"],
      {"cells": [[["strong", "Axis 2a · Filtered 10% Vector ANN (Top-10 · Recall@10)"]], [["strong", "1.44 ms"], " warm (3,047 ms cold) · ", ["strong", "1.0000"]], [["strong", "1.45 ms"], " warm (838.5 ms cold) · ", ["strong", "1.0000"]], "Unsupported", ["54.23 ms (0.34) · 79.89 ms (0.77, ", ["code", "refine=10"], ")"], "Unsupported"], "highlight": true},
      {"cells": [[["strong", "Axis 2b · BM25 Full-Text Search (3 rare tokens, p50)"]], [["strong", "0.68 ms"], " cold · ", ["strong", "0.59 ms"], " warm"], [["strong", "0.61 ms"], " cold · ", ["strong", "0.60 ms"], " warm"], "Unsupported", "555.08 ms cold · 114.59 ms warm", "Unsupported"], "highlight": true},
      {"cells": [[["strong", ["Axis 3 · Analytical ", ["code", "GROUP BY SUM(amount)"]]]], [["strong", "80.20 ms"], " cold · ", ["strong", "0.43 ms"], " warm"], [["strong", "68.01 ms"], " cold · ", ["strong", "0.50 ms"], " warm"], "Unsupported", "163.05 ms cold · 33.09 ms warm", "83.32 ms cold · 10.32 ms warm"], "highlight": true},
      [[["strong", "Axis 4 · 5,000-Doc Incremental S3 Update"]], ["94.0 ms local + 267.0 ms delta (", ["strong", "98.05%"], " dedup)"], ["85.6 ms local + ", ["strong", "81.0 ms"], " delta (", ["strong", "98.05%"], " dedup)"], "162.3 ms flush", "155.8 ms append", "Read-only Parquet"],
    ],
  },
  {
    caption: "1M-Doc Live AWS S3 Head-to-Head (c7i.xlarge)",
    stickyFirst: true,
    columns: ["Workload Axis (1,000,000 Docs · 64D Vectors)", {"content": "TreeDB (S3 Standard)", "align": "numeric"}, {"content": "TreeDB (S3 Express · Turnkey)", "align": "numeric"}, {"content": "LanceDB 0.42.1 (IVF-PQ + FTS)", "align": "numeric"}, {"content": ["DuckDB 2.0.1 (", ["code", "httpfs"], ")"], "align": "numeric"}],
    rows: [
      [[["strong", "Cold Open / Bootstrap"]], [["strong", "93.8 ms"], " (O(1) vs 50k)"], [["strong", "32.4 ms"], " (0 local logs)"], "100.1 ms", "per-query connect"],
      [[["strong", "Cold Point Lookup (p50)"]], ["158.8 ms (", ["code", "col.Get"], ")"], [["strong", "12.35 ms"], " (", ["code", "col.Get"], ")"], "176.2 ms", "114.8 ms"],
      {"cells": [[["strong", "Warm Point Lookup (p50)"]], [["strong", "8.3 µs"], " (0 S3 GETs)"], [["strong", "6.2 µs"], " (0 S3 GETs)"], "122.4 ms", "28.98 ms"], "highlight": true},
      {"cells": [[["strong", "Cold Unfiltered & Selective ANN (1M Docs · Wave O-6 / O-7)"]], [["strong", "1.26 s"], " SQ4-Rerank · 3.54 s FP32 · 1.05 s tiny-filter"], [["strong", "333.9–342.5 ms"], " SQ4-Rerank (", ["strong", "7.6 ms"], " warm) · ", ["strong", "367.4 ms"], " FP32 (19.2 MiB, ", ["strong", "21× less egress"], ") · ", ["strong", "195.8 ms"], " tiny-filter"], "607 ms (0.90) · 751 ms (1.00) cold", "Unsupported"], "highlight": true},
      {"cells": [[["strong", "Filtered 10% Vector ANN (100k matches · Wave O-8 BulkL0 + SQ4 + Columnar)"]], [["strong", "1.63 s"], " cold (", ["strong", "3.26×"], " vs O-5) · ", ["strong", "4.96–7.79 ms"], " warm · ", ["strong", "1.0000"]], [["strong", "471.7 ms"], " cold (", ["strong", "1.29×–1.59× faster than LanceDB"], ") · ", ["strong", "4.91–11.15 ms"], " warm · ", ["strong", "1.0000"]], ["105.6 ms (0.90) · 128.4 ms (1.00, ", ["code", "rf=10"], ") warm · 607–751 ms cold"], "Unsupported"], "highlight": true},
      {"cells": [[["strong", ["Compound ", ["code", "AND"], " + ", ["code", "Range"], " Filtered ANN (3% · 30k matches, Wave O-8)"]]], [["strong", "1.33 s"], " cold · ", ["strong", "9.54 ms"], " warm · ", ["strong", "1.0000"]], [["strong", "561.8 ms"], " cold · ", ["strong", "9.39 ms"], " warm · ", ["strong", "1.0000"]], "Not tested", "Unsupported"], "highlight": true},
      {"cells": [[["strong", ["10,000,000-Doc Scale-Up ANN (", ["code", "~15.8 GiB"], ", Wave O-8, 0 local logs)"]]], "—", [["strong", "2.07 s"], " unfilt · ", ["strong", "2.32 s"], " 10%-filt (", ["strong", "1.0000"], ") · ", ["strong", "3.22 s"], " ", ["code", "AND"], "+", ["code", "Range"], " · ", ["strong", "204–210 ms"], " warm"], "—", "Unsupported"], "highlight": true},
      {"cells": [[["strong", "BM25 Full-Text Search (p50)"]], [["strong", "344.3 ms"], " cold · ", ["strong", "0.53 ms"], " warm"], [["strong", "67.7 ms"], " cold · ", ["strong", "0.52 ms"], " warm"], "485.6 ms cold · 34.27 ms warm", "Unsupported"], "highlight": true},
      {"cells": [[["strong", ["Analytical ", ["code", "GROUP BY"], " (8 categories)"]]], ["289.6 ms cold · ", ["strong", "0.90 ms"], " warm"], [["strong", "29.9 ms"], " cold · ", ["strong", "0.90 ms"], " warm"], "101.0 ms cold · 42.51 ms warm", "121.4 ms cold · 13.00 ms warm"], "highlight": true},
      [[["strong", "Live Async Mirror & Multi-AZ Failover (Express ↔ Standard)"]], [["strong", "1.26 s"], " live failover ANN (", ["strong", "1.0000"], " R@10, 0 errors)"], [["strong", "8.99–9.27 s"], " initial (170–176 MiB/s) · ", ["strong", "96.2 ms"], " idempotent (0 B) · ", ["strong", "6.06 s"], " +50k delta"], "Not built-in", "Not built-in"],
    ],
  },
] satisfies TableData[];
