// @ts-check
export const CLICKBENCH_HOT_COLUMNS = [
  "WatchID",
  "Title",
  "EventTime",
  "EventDate",
  "CounterID",
  "ClientIP",
  "RegionID",
  "UserID",
  "URL",
  "Referer",
  "IsRefresh",
  "ResolutionWidth",
  "MobilePhone",
  "MobilePhoneModel",
  "TraficSourceID",
  "SearchEngineID",
  "SearchPhrase",
  "AdvEngineID",
  "WindowClientWidth",
  "WindowClientHeight",
  "IsLink",
  "IsDownload",
  "DontCountHits",
  "RefererHash",
  "URLHash",
];

// [id, best100mSec, med100mSec, first100mSec, route100m, rows100m, med1mMs, best1mMs, med100kMs, best100kMs]
/** @type {Array<[string, number, number, number, string, number, number, number, number, number]>} */
export const CLICKBENCH_ROWS = [
  ["Q00", 0.000920464, 0.002501596, 0.044602749, "columnar_scan", 1, 0.03, 0.0, 0.0, 0.0],
  ["Q01", 0.013288289, 0.014266213, 0.222521783, "columnar_scan", 1, 234.93, 228.34, 18.75, 17.56],
  ["Q02", 0.004448126, 0.006337037, 0.032776179, "columnar_scan", 1, 235.02, 234.34, 18.42, 17.55],
  ["Q03", 0.003799889, 0.004050006, 0.004274753, "columnar_scan", 1, 233.88, 233.54, 17.35, 17.26],
  ["Q04", 0.060521987, 0.061155553, 0.207888849, "columnar_scan", 1, 252.33, 250.83, 19.58, 18.74],
  ["Q05", 0.121852245, 0.126854676, 0.460488341, "columnar_scan", 1, 238.73, 237.93, 19.16, 18.75],
  ["Q06", 0.003478411, 0.005061163, 0.010545956, "columnar_scan", 1, 232.58, 232.07, 17.72, 17.52],
  ["Q07", 0.016939344, 0.01792126, 0.02291066, "columnar_scan", 18, 236.91, 236.04, 18.04, 17.6],
  ["Q08", 0.131207879, 0.133309065, 0.243302348, "columnar_scan", 10, 258.25, 255.94, 21.0, 20.92],
  ["Q09", 0.411886036, 0.412710088, 0.54023399, "columnar_scan", 10, 263.23, 261.25, 20.57, 20.52],
  ["Q10", 0.12476059, 0.124782991, 0.16900526, "columnar_scan", 10, 240.09, 239.6, 18.3, 18.08],
  ["Q11", 0.06907445, 0.070244662, 0.15946632, "columnar_scan", 10, 241.27, 241.17, 18.34, 18.2],
  ["Q12", 0.08395316, 0.08467253, 0.136929959, "column_sidecar", 10, 239.11, 237.99, 18.95, 18.79],
  ["Q13", 0.282902725, 0.283357757, 0.319903225, "columnar_scan", 10, 248.87, 248.49, 20.06, 19.94],
  ["Q14", 0.177661757, 0.180789578, 0.290984047, "columnar_scan", 10, 244.38, 241.7, 18.62, 18.39],
  ["Q15", 0.133638583, 0.135270585, 0.152389514, "columnar_scan", 10, 248.23, 246.38, 19.67, 19.09],
  ["Q16", 0.239094677, 0.242743933, 0.299413188, "columnar_scan", 10, 260.63, 257.3, 19.85, 19.67],
  ["Q17", 0.03358485, 0.034013622, 0.034013622, "columnar_scan", 10, 254.33, 253.24, 19.38, 19.04],
  ["Q18", 0.817233451, 0.820207959, 1.0880749, "columnar_scan", 10, 339.2, 330.27, 23.62, 23.52],
  ["Q19", 0.009246962, 0.009834458, 0.010104215, "columnar_scan", 4, 340.35, 237.23, 17.83, 17.72],
  ["Q20", 0.121686977, 0.123420401, 0.724959622, "columnar_scan", 1, 235.19, 233.69, 17.83, 17.48],
  ["Q21", 0.116936578, 0.117533283, 0.128131777, "columnar_scan", 10, 239.09, 238.28, 18.14, 17.67],
  ["Q22", 0.200748069, 0.202986816, 0.702352846, "columnar_scan", 10, 243.62, 242.54, 19.41, 18.97],
  ["Q23", 0.015072306, 0.015471706, 0.22761806, "late_materialized_topn", 10, 240.56, 237.45, 17.67, 17.41],
  ["Q24", 0.012389159, 0.012620855, 0.014103863, "columnar_scan", 10, 239.19, 236.66, 18.24, 18.12],
  ["Q25", 0.0112254, 0.012528962, 0.014799579, "columnar_scan", 10, 236.79, 235.37, 17.92, 17.63],
  ["Q26", 0.012562074, 0.012797399, 0.014319337, "columnar_scan", 10, 238.21, 234.78, 18.82, 17.95],
  ["Q27", 0.127251475, 0.128002414, 0.393227813, "columnar_scan", 25, 251.06, 250.77, 19.3, 19.14],
  ["Q28", 0.407417636, 0.407853287, 1.132612443, "columnar_scan", 25, 338.16, 336.22, 27.56, 27.15],
  ["Q29", 0.003592939, 0.004289167, 0.006259866, "columnar_scan", 1, 274.68, 271.9, 21.76, 21.67],
  ["Q30", 0.184932064, 0.188771111, 0.480548161, "columnar_scan", 10, 249.93, 248.7, 19.57, 19.16],
  ["Q31", 0.146717272, 0.150568398, 0.387670756, "columnar_scan", 10, 258.29, 255.14, 22.08, 21.74],
  ["Q32", 0.702518504, 0.711806096, 0.908741811, "columnar_scan", 10, 506.74, 506.08, 38.74, 37.56],
  ["Q33", 0.247053706, 0.251563378, 0.252188714, "column_sidecar", 10, 292.56, 286.13, 20.83, 20.28],
  ["Q34", 0.247819916, 0.249635151, 0.249635151, "columnar_scan", 10, 310.43, 309.22, 21.47, 21.28],
  ["Q35", 0.147331228, 0.147629824, 0.155622674, "columnar_scan", 10, 271.74, 271.68, 21.22, 21.13],
  ["Q36", 0.025682541, 0.028116702, 0.029445325, "columnar_scan", 10, 287.95, 287.22, 20.03, 20.01],
  ["Q37", 0.014537713, 0.016714397, 0.023061296, "columnar_scan", 10, 268.65, 267.61, 19.25, 19.2],
  ["Q38", 0.027616489, 0.027695381, 0.029304052, "columnar_scan", 10, 264.34, 263.02, 20.63, 19.34],
  ["Q39", 0.037560717, 0.039011054, 0.049045564, "columnar_scan", 10, 345.65, 340.41, 20.69, 19.15],
  ["Q40", 0.035590698, 0.035959148, 0.05290018, "columnar_scan", 10, 271.28, 270.99, 20.16, 19.84],
  ["Q41", 0.023740193, 0.024201894, 0.02885505, "columnar_scan", 10, 270.11, 270.01, 19.82, 19.64],
  ["Q42", 0.029511577, 0.032692106, 0.032692106, "columnar_scan", 10, 266.79, 264.55, 19.07, 18.87],
];

if (new Set(CLICKBENCH_HOT_COLUMNS).size !== 25 || CLICKBENCH_HOT_COLUMNS.length !== 25) {
  throw new Error("Expected 25 distinct ClickBench hot columns");
}
if (CLICKBENCH_ROWS.length !== 43) throw new Error("Expected 43 ClickBench rows");
CLICKBENCH_ROWS.forEach((row, index) => {
  const expected = "Q" + String(index).padStart(2, "0");
  if (row.length !== 10 || row[0] !== expected || !row[4] ||
    row.some((value, i) => i !== 0 && i !== 4 &&
      (typeof value !== "number" || !Number.isFinite(value) || value < 0))) {
    throw new Error("Invalid ClickBench result at " + expected);
  }
});

// Labels follow the pinned harness in SQL order. Keep the source link specific
// to the query so readers can inspect filters and limits without hunting for it.
const workloads = [
  "Count all hits",
  "Count hits with an ad engine",
  "Sum ad engine IDs, count hits and average screen width",
  "Average user ID",
  "Count distinct users",
  "Count distinct search phrases",
  "Find the first and last event dates",
  "Rank ad engines by hits",
  "Rank regions by distinct users",
  "Summarize hits and distinct users by region",
  "Rank phone models by distinct users",
  "Group users by phone type and model",
  "Rank search phrases by hits",
  "Rank search phrases by distinct users",
  "Rank search engine and phrase pairs",
  "Find the ten most active users",
  "Rank user and phrase pairs by hits",
  "Count hits for ten user and phrase pairs",
  "Group by user, minute and search phrase",
  "Look up a single user ID",
  "Count URLs containing “google”",
  "Rank phrases for URLs containing “google”",
  "Rank phrases for “Google” titles outside .google. URLs",
  "Fetch the first ten full rows matching “google”",
  "Find the earliest search phrases",
  "Sort search phrases alphabetically",
  "Sort searches by time and phrase",
  "Rank counters by average URL length",
  "Rank domains by average referrer length",
  "Compute 90 sums of screen width offsets",
  "Group searches by search engine and IP",
  "Group searches by watch ID and IP",
  "Group all hits by watch ID and IP",
  "Rank URLs by hits",
  "Group hits by a constant and URL",
  "Group by IP and three offsets",
  "Rank URLs by July page views",
  "Rank titles by July page views",
  "Page through linked URLs by views",
  "Group views by traffic source and destination",
  "Count views by URL hash and date",
  "Rank browser window sizes for one page",
  "Count page views per minute",
];
export const querySource = "https://github.com/tree-db/treedb-bench/blob/e1e980834c85dfc46b842dea8a428a14d09d3eaa/cmd/clickbench_treedb/queries.go";
export const queries = CLICKBENCH_ROWS.map(([id, best, median, first, plan, rows, med1m, best1m, med100k, best100k], index) => ({
  id, label: workloads[index], href: `${querySource}#L${index + 6}`, plan, rows,
  best, median, first, best1m, med1m, best100k, med100k,
}));

// Use unrounded source timings for totals and percentiles.
/** @param {"best" | "median" | "first"} key */
function timings(key) {
  const values = queries.map(query => query[key]).sort((a, b) => a - b);
  const p90 = (values.length - 1) * .9;
  const rank = Math.floor(p90);
  return {
    sum: values.reduce((a, b) => a + b, 0),
    middle: values[Math.floor(values.length / 2)],
    geometric: Math.exp(values.reduce((sum, value) => sum + Math.log(value), 0) / values.length),
    lower: values[rank],
    interpolated: values[rank] + (values[rank + 1] - values[rank]) * (p90 - rank),
  };
}
export const best = timings("best");
export const median = timings("median");
export const first = timings("first");
export const grouped = queries[18].best + queries[32].best;
export const groupedPct = (100 * grouped / best.sum).toFixed(1) + "%";

// Six representative spotlight queries for the JSONBench-style Warm/Cold table:
// ClickHouse 26.11.18.10 & TreeDB Ryzen 9700X (same-host bare-metal calibration)
// alongside official Wave 18 AWS EC2 c6a.4xlarge (12 GiB cache, AutoCodecBalanced).
export const clickbenchSpotlight = [
  {
    id: "Q00",
    title: "Count all hits",
    sql: "SELECT COUNT(*)\nFROM hits;",
    warm: { clickhouse: "46.4", ec2: "0.9", ryzen: { ms: "0.5", ratio: "101" } },
    cold: { clickhouse: "46.4", ec2: "44.6", ryzen: { ms: "2.3", ratio: "20.6" } },
  },
  {
    id: "Q04",
    title: "Count distinct users",
    sql: "SELECT COUNT(DISTINCT UserID)\nFROM hits;",
    warm: { clickhouse: "92.4", ec2: "60.5", ryzen: { ms: "40.8", ratio: "2.27" } },
    cold: { clickhouse: "1,962", ec2: "207.9", ryzen: { ms: "111.8", ratio: "17.6" } },
  },
  {
    id: "Q23",
    title: "First ten full rows matching “google”",
    sql: `SELECT *\nFROM hits\nWHERE URL LIKE '%google%'\nORDER BY EventTime LIMIT 10;`,
    warm: { clickhouse: "68.5", ec2: "15.1", ryzen: { ms: "10.2", ratio: "6.74" } },
    cold: { clickhouse: "427.0", ec2: "227.6", ryzen: { ms: "93.8", ratio: "4.55" } },
  },
  {
    id: "Q28",
    title: "Rank domains by average referrer length",
    sql: `SELECT REGEXP_REPLACE(Referer, '^https?://(?:www\\.)?([^/]+)/.*$', '\\1') AS k,\n       AVG(length(Referer)) AS l, COUNT(*) AS c, MIN(Referer)\nFROM hits\nWHERE Referer <> ''\nGROUP BY k HAVING COUNT(*) > 100000\nORDER BY l DESC LIMIT 25;`,
    shortSql: `SELECT REGEXP_REPLACE(Referer, …) AS k,\n       AVG(length(Referer)) AS l, COUNT(*), …\nFROM hits WHERE Referer <> ''\nGROUP BY k HAVING COUNT(*) > 100000\nORDER BY l DESC LIMIT 25;`,
    warm: { clickhouse: "1,052", ec2: "407.4", ryzen: { ms: "327.9", ratio: "3.21" } },
    cold: { clickhouse: "1,212", ec2: "1,133", ryzen: { ms: "840.7", ratio: "1.44" } },
  },
  {
    id: "Q18",
    title: "Group by user, minute and search phrase",
    sql: `SELECT UserID, extract(minute FROM EventTime) AS m,\n       SearchPhrase, COUNT(*)\nFROM hits\nGROUP BY UserID, m, SearchPhrase\nORDER BY COUNT(*) DESC LIMIT 10;`,
    shortSql: `SELECT UserID, extract(minute FROM EventTime) AS m,\n       SearchPhrase, COUNT(*)\nFROM hits\nGROUP BY UserID, m, SearchPhrase …;`,
    warm: { clickhouse: "620.2", ec2: "817.2", ryzen: { ms: "513.1", ratio: "1.21" } },
    cold: { clickhouse: "1,095", ec2: "1,088", ryzen: { ms: "730.4", ratio: "1.50" } },
  },
  {
    id: "Q32",
    title: "Group all hits by watch ID and IP (~100M pairs)",
    sql: `SELECT WatchID, ClientIP, COUNT(*) AS c,\n       SUM(IsRefresh), AVG(ResolutionWidth)\nFROM hits\nGROUP BY WatchID, ClientIP\nORDER BY c DESC LIMIT 10;`,
    shortSql: `SELECT WatchID, ClientIP, COUNT(*) AS c, …\nFROM hits\nGROUP BY WatchID, ClientIP\nORDER BY c DESC LIMIT 10;`,
    warm: { clickhouse: "902.0", ec2: "702.5", ryzen: { ms: "534.8", ratio: "1.69" } },
    cold: { clickhouse: "970.2", ec2: "908.7", ryzen: { ms: "732.3", ratio: "1.32" } },
  },
];

export const clickbenchRepro = `# 1. Durable bulk load + AutoCodecBalanced compaction (from hits.tsv)
GOMEMLIMIT=20GiB ./clickbench_treedb \\
  -data /data/hits.tsv -db-dir /data/treedb_hits \\
  -engine column -omit-pk-index -profile durable -compression minlz \\
  -workers 16 -batch-size 500000 -target-batch-mb 128 \\
  -compact -compact-compression auto -compact-auto-profile balanced \\
  -queries 0 -tries 1 -progress -out ec2_load_compact.json

# 2. Drop OS page cache and run all 43 SQL queries (tries=3)
sync && echo 3 | sudo tee /proc/sys/vm/drop_caches >/dev/null
TREEDB_COLUMN_BLOCK_CACHE_MB=12288 GOMEMLIMIT=22GiB ./clickbench_treedb \\
  -db-dir /data/treedb_hits -skip-load -profile durable -compression minlz \\
  -max-memory-gb 16 -queries all -tries 3 -progress -out ec2_12g_43q.json`;
