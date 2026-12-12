import { CLICKBENCH_ROWS } from "../data/clickbench.mjs";
import type { TableData, TableRow } from '../data/table';

export const tables = [
  {
    caption: "100M Hybrid Columnar Milestone & 100k / 1M Baselines",
    columns: [["Metric (Official ", ["code", "hits"], ", 105 Columns)"], {"content": ["100M Hybrid (", ["code", "99,997,497"], " rows · EC2 ", ["code", "m6i.8xlarge"], ")"], "align": "numeric"}, {"content": ["1M Row Store (", ["code", "host111"], ")"], "align": "numeric"}, {"content": ["100k Row Store (", ["code", "host111"], ")"], "align": "numeric"}],
    rows: [
      [[["strong", "Storage Layout & Durability"]], [["strong", "Hybrid"], " (", ["code", "25"], " hot cols + 105-col row store · ", ["code", "durable"], " · ", ["code", "minlz"], ")"], [["code", "DocumentFormatTemplateV1"], " (105-col row store · ", ["code", "ProfileFast"], ")"], [["code", "DocumentFormatTemplateV1"], " (105-col row store · ", ["code", "ProfileFast"], ")"]],
      [[["strong", "Official ClickBench SQL Pass Rate"]], [["strong", "43 / 43 (100%)"], " (0 errors, 0 timeouts)"], [["strong", "43 / 43 (100%)"]], [["strong", "43 / 43 (100%)"]]],
      [[["strong", "Bulk Load + Checkpoint"]], [["strong", "~45 min"], " (~37,000 rows/s, 16 parallel shards, durable, 7–20 GiB RSS)"], [["strong", "16.41 s"], " (60,940 rows/s)"], [["strong", "1.74 s"], " (57,463 rows/s)"]],
      [[["strong", ["Clean Database Reopen (", ["code", "Open()"], ")"]]], [["strong", "13.57 s"], " (", ["strong", "74.4× faster"], " than pre-", ["code", "#7077"], " 1,008.76 s via parallel CRC32)"], "—", "—"],
      [[["strong", "WAL-Excluded Disk Footprint"]], [["strong", "51.98 GiB"], " post-load (", ["code", "16 GiB"], " cols + ", ["code", "35 GiB"], " ", ["code", "value_vlog"], " + ", ["code", "899 MiB"], " ", ["code", "leaf_vlog"], " + ", ["code", "49 MiB"], " ", ["code", "index.db"], "; ", ["strong", "4.74× smaller"], " than pre-", ["code", "#7075"], " ", ["code", "246 GiB"], ")", ["br"], ["strong", "63.95 GiB"], " WAL-excl. (", ["code", "63.96 GiB"], " total) post-compaction"], [["strong", "423.18 MiB"], " (443.7 B/row)"], [["strong", "48.71 MiB"], " (510.8 B/row)"]],
      [[["strong", "Total 43-Query Runtime (Sum of Best-of-3 / Hot)"]], [["strong", "370.27 s"]], [["strong", "11,062.06 ms"], " (11.06 s)"], [["strong", "829.27 ms"], " (0.83 s)"]],
      [[["strong", "Total 43-Query Runtime (Sum of Medians)"]], [["strong", "386.03 s"]], [["strong", "11,243.36 ms"], " (11.24 s)"], [["strong", "845.41 ms"], " (0.85 s)"]],
      [[["strong", "Total 43-Query Runtime (Sum of Attempt 1 / Cold)"]], [["strong", "396.00 s"]], "—", "—"],
      [[["strong", "Geomean Query Latency (Best / Median)"]], [["strong", "3.672 s"], " / ", ["strong", "3.813 s"]], "—", "—"],
      [[["strong", "Median Query Latency (Best / Median)"]], [["strong", "2.555 s"], " / ", ["strong", "2.943 s"]], [["strong", "251.06 ms"], " (med)"], [["strong", "19.38 ms"], " (med)"]],
      [[["strong", "p90 Query Latency (Best / Median)"]], [["strong", "19.724 s"], " / ", ["strong", "19.805 s"], ["br"], ["muted", ["rank 38/43 · ", ["code", "20.345 s"], " / ", ["code", "20.408 s"], " interpolated"]]], [["strong", "332.62 ms"], " (med, interp.)"], [["strong", "21.70 ms"], " (med, interp.)"]],
      [[["strong", "Fastest & Sub-5s Distribution (Best)"]], [["code", "Q02"], " ", ["strong", "0.127 s"], " · ", ["code", "Q00"], " ", ["strong", "0.130 s"], " · ", ["code", "Q29"], " ", ["strong", "0.142 s"], ["br"], ["strong", "14 / 43"], " under ", ["code", "2 s"], " · ", ["strong", "27 / 43"], " under ", ["code", "5 s"]], [["code", "Q00"], " 0.00 ms"], [["code", "Q00"], " 0.00 ms"]],
    ],
  },
  {
    caption: "Representative 100M Queries Across Fast Paths & Complex SQL",
    stickyFirst: true,
    columns: ["Query", "SQL Shape & Engine Fast Path (100M Hybrid)", {"content": "100M Best / Med", "align": "numeric"}, {"content": "1M Med / Best", "align": "numeric"}, {"content": "100k Med / Best", "align": "numeric"}],
    rows: [
      [[["strong", [["code", "Q00"]]]], [["code", "SELECT COUNT(*) FROM hits"], " — columnar aggregate metadata fast path"], [["strong", "0.130 s"], " / 0.134 s"], "0.03 ms / 0.00 ms", "0.00 ms / 0.00 ms"],
      [[["strong", [["code", "Q02"]]]], [["code", "SUM(AdvEngineID), COUNT(*), AVG(ResolutionWidth)"], " — metadata scalar aggregate"], [["strong", "0.127 s"], " / 0.127 s"], "235.02 ms / 234.34 ms", "18.42 ms / 17.55 ms"],
      [[["strong", [["code", "Q04"]]]], [["code", "COUNT(DISTINCT UserID)"], " — 17.6M uniques, 64-shard pointer-free hash"], [["strong", "2.004 s"], " / 2.025 s"], "252.33 ms / 250.83 ms", "19.58 ms / 18.74 ms"],
      [[["strong", [["code", "Q18"]]]], [["code", "GROUP BY UserID, extract(minute FROM EventTime), SearchPhrase"], " + Top-10"], [["strong", "48.893 s"], " / 49.511 s"], "339.20 ms / 330.27 ms", "23.62 ms / 23.52 ms"],
      [[["strong", [["code", "Q19"]]]], [["code", "SELECT UserID FROM hits WHERE UserID = 435090932899640449"], " — point lookup"], [["strong", "1.471 s"], " / 1.482 s"], "340.35 ms / 237.23 ms", "17.83 ms / 17.72 ms"],
      [[["strong", [["code", "Q20"]]]], [["code", "SELECT COUNT(*) FROM hits WHERE URL LIKE '%google%'"], " — substring columnar scan"], [["strong", "2.825 s"], " / 2.943 s"], "235.19 ms / 233.69 ms", "17.83 ms / 17.48 ms"],
      [[["strong", [["code", "Q23"]]]], [["code", "SELECT * ... WHERE URL LIKE '%google%' ORDER BY EventTime LIMIT 10"], " — late-materialized Top-N via sorted ", ["code", "RowLocators"]], [["strong", "4.040 s"], " / 4.049 s"], "240.56 ms / 237.45 ms", "17.67 ms / 17.41 ms"],
      [[["strong", [["code", "Q28"]]]], [["code", "REGEXP_REPLACE(Referer, ...)"], " + ", ["code", "AVG(length(Referer))"], " + ", ["code", "HAVING COUNT(*) > 100000"]], [["strong", "13.960 s"], " / 14.377 s"], "338.16 ms / 336.22 ms", "27.56 ms / 27.15 ms"],
      [[["strong", [["code", "Q29"]]]], ["90 simultaneous ", ["code", "SUM(ResolutionWidth + k)"], " expressions via aggregate metadata"], [["strong", "0.142 s"], " / 0.143 s"], "274.68 ms / 271.90 ms", "21.76 ms / 21.67 ms"],
      [[["strong", [["code", "Q32"]]]], ["Full-table high-cardinality ", ["code", "GROUP BY WatchID, ClientIP"], " (100M unique groups) + Top-10"], [["strong", "67.409 s"], " / 73.224 s"], "506.74 ms / 506.08 ms", "38.74 ms / 37.56 ms"],
      [[["strong", [["code", "Q36–Q42"]]]], ["Filtered ", ["code", "CounterID = 62"], " + ", ["code", "EventDate"], " range + ", ["code", "DATE_TRUNC"], " + ", ["code", "OFFSET"], " (7 queries; ", ["code", "Q42"], " ", ["code", "1.710 s"], " / ", ["code", "1.713 s"], ")"], [["strong", "1.516 s – 2.203 s"], " best"], "264.34 – 345.65 ms", "19.07 – 20.69 ms"],
    ],
  },
  {
    caption: "All 43 Official ClickBench Queries (Q00–Q42)",
    stickyFirst: true,
    columns: ["Query", {"content": "100M Best", "align": "numeric"}, {"content": "100M Med", "align": "numeric"}, {"content": "100M Cold (Try 1)", "align": "numeric"}, ["100M ", ["code", "EXPLAIN"], " Route"], {"content": "100M Rows", "align": "numeric"}, {"content": "1M Med (Row)", "align": "numeric"}, {"content": "100k Med (Row)", "align": "numeric"}, "Status"],
    rows: CLICKBENCH_ROWS.map(([id, best, median, cold, route, count, median1m, , median100k]): TableRow => [
      [["strong", [["code", id]]]], [["strong", best.toFixed(3) + " s"]],
      median.toFixed(3) + " s", cold.toFixed(3) + " s", [["code", route]], String(count),
      median1m.toFixed(2) + " ms", median100k.toFixed(2) + " ms", [["strong", "PASS"]],
    ]),
  },
] satisfies TableData[];
