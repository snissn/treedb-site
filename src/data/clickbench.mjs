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
  ["Q00", 0.130178362, 0.134195863, 1.164916991, "columnar_scan", 1, 0.03, 0.0, 0.0, 0.0],
  ["Q01", 1.487770884, 1.489260775, 1.489260775, "columnar_scan", 1, 234.93, 228.34, 18.75, 17.56],
  ["Q02", 0.127129739, 0.127430369, 0.130428477, "columnar_scan", 1, 235.02, 234.34, 18.42, 17.55],
  ["Q03", 1.66219567, 1.673530383, 1.673530383, "columnar_scan", 1, 233.88, 233.54, 17.35, 17.26],
  ["Q04", 2.003710573, 2.024994564, 2.024994564, "columnar_scan", 1, 252.33, 250.83, 19.58, 18.74],
  ["Q05", 7.184641727, 7.791295589, 8.709570127, "columnar_scan", 1, 238.73, 237.93, 19.16, 18.75],
  ["Q06", 1.7952639, 1.797419266, 2.462569974, "columnar_scan", 1, 232.58, 232.07, 17.72, 17.52],
  ["Q07", 1.460708508, 1.462575354, 1.462575354, "columnar_scan", 18, 236.91, 236.04, 18.04, 17.6],
  ["Q08", 2.422630983, 2.428606875, 2.76003251, "columnar_scan", 10, 258.25, 255.94, 21.0, 20.92],
  ["Q09", 16.789697611, 17.962333202, 19.285914491, "columnar_scan", 10, 263.23, 261.25, 20.57, 20.52],
  ["Q10", 2.554907344, 2.786104196, 2.786104196, "columnar_scan", 10, 240.09, 239.6, 18.3, 18.08],
  ["Q11", 2.439685491, 2.599491399, 2.439685491, "columnar_scan", 10, 241.27, 241.17, 18.34, 18.2],
  ["Q12", 5.321042933, 6.307683927, 5.321042933, "column_sidecar", 10, 239.11, 237.99, 18.95, 18.79],
  ["Q13", 14.010632991, 15.780653968, 14.010632991, "columnar_scan", 10, 248.87, 248.49, 20.06, 19.94],
  ["Q14", 6.962202851, 7.2192155, 6.962202851, "columnar_scan", 10, 244.38, 241.7, 18.62, 18.39],
  ["Q15", 19.724460903, 19.804803835, 21.818391611, "columnar_scan", 10, 248.23, 246.38, 19.67, 19.09],
  ["Q16", 23.529566603, 24.179090889, 26.516258433, "columnar_scan", 10, 260.63, 257.3, 19.85, 19.67],
  ["Q17", 20.678244156, 20.705053123, 20.678244156, "columnar_scan", 10, 254.33, 253.24, 19.38, 19.04],
  ["Q18", 48.893041406, 49.511456852, 53.77681527, "columnar_scan", 10, 339.2, 330.27, 23.62, 23.52],
  ["Q19", 1.471188586, 1.482443336, 1.482443336, "columnar_scan", 4, 340.35, 237.23, 17.83, 17.72],
  ["Q20", 2.824578522, 2.943382404, 2.824578522, "columnar_scan", 1, 235.19, 233.69, 17.83, 17.48],
  ["Q21", 3.131558212, 3.21748172, 3.131558212, "columnar_scan", 10, 239.09, 238.28, 18.14, 17.67],
  ["Q22", 3.242839488, 3.248302828, 3.242839488, "columnar_scan", 10, 243.62, 242.54, 19.41, 18.97],
  ["Q23", 4.039504764, 4.049451331, 4.27258593, "late_materialized_topn", 10, 240.56, 237.45, 17.67, 17.41],
  ["Q24", 2.178089798, 3.300936889, 3.509279342, "columnar_scan", 10, 239.19, 236.66, 18.24, 18.12],
  ["Q25", 1.823959369, 1.831868261, 1.842778837, "columnar_scan", 10, 236.79, 235.37, 17.92, 17.63],
  ["Q26", 2.364097226, 2.778982331, 3.395154468, "columnar_scan", 10, 238.21, 234.78, 18.82, 17.95],
  ["Q27", 3.385743059, 3.40986978, 3.40986978, "columnar_scan", 25, 251.06, 250.77, 19.3, 19.14],
  ["Q28", 13.959924949, 14.376668642, 14.60964977, "columnar_scan", 25, 338.16, 336.22, 27.56, 27.15],
  ["Q29", 0.141647505, 0.143064902, 0.146067288, "columnar_scan", 1, 274.68, 271.9, 21.76, 21.67],
  ["Q30", 7.5286957, 7.539163183, 7.539163183, "columnar_scan", 10, 249.93, 248.7, 19.57, 19.16],
  ["Q31", 10.214997754, 10.618606786, 10.214997754, "columnar_scan", 10, 258.29, 255.14, 22.08, 21.74],
  ["Q32", 67.409022259, 73.223791593, 73.223791593, "columnar_scan", 10, 506.74, 506.08, 38.74, 37.56],
  ["Q33", 17.1841573, 17.568569171, 17.1841573, "column_sidecar", 10, 292.56, 286.13, 20.83, 20.28],
  ["Q34", 20.500346141, 20.55888104, 20.500346141, "columnar_scan", 10, 310.43, 309.22, 21.47, 21.28],
  ["Q35", 16.961075868, 17.158746035, 17.158746035, "columnar_scan", 10, 271.74, 271.68, 21.22, 21.13],
  ["Q36", 2.203422552, 2.217095305, 2.226297068, "columnar_scan", 10, 287.95, 287.22, 20.03, 20.01],
  ["Q37", 1.88087927, 1.885109904, 1.885109904, "columnar_scan", 10, 268.65, 267.61, 19.25, 19.2],
  ["Q38", 1.724047517, 1.726881768, 1.726881768, "columnar_scan", 10, 264.34, 263.02, 20.63, 19.34],
  ["Q39", 2.178579284, 2.20479433, 2.178579284, "columnar_scan", 10, 345.65, 340.41, 20.69, 19.15],
  ["Q40", 1.520647733, 1.527161218, 1.569427547, "columnar_scan", 10, 271.28, 270.99, 20.16, 19.84],
  ["Q41", 1.515664785, 1.516729022, 1.528805138, "columnar_scan", 10, 270.11, 270.01, 19.82, 19.64],
  ["Q42", 1.709520352, 1.713316147, 1.722512994, "columnar_scan", 10, 266.79, 264.55, 19.07, 18.87],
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
export const querySource = "https://github.com/snissn/gomap/blob/4d037d86b9808eaf8554d62933fad4a87d623d57/cmd/clickbench_treedb/queries.go";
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
