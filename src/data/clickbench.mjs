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
  ["Q00", 0.000952767, 0.003591383, 0.053295655, "columnar_scan", 1, 0.03, 0.0, 0.0, 0.0],
  ["Q01", 0.01299943, 0.01466225, 0.216833012, "columnar_scan", 1, 234.93, 228.34, 18.75, 17.56],
  ["Q02", 0.00338196, 0.005675161, 0.044759493, "columnar_scan", 1, 235.02, 234.34, 18.42, 17.55],
  ["Q03", 0.003248888, 0.003435961, 0.003435961, "columnar_scan", 1, 233.88, 233.54, 17.35, 17.26],
  ["Q04", 0.059784409, 0.061134794, 0.183014852, "columnar_scan", 1, 252.33, 250.83, 19.58, 18.74],
  ["Q05", 0.121677086, 0.130496082, 0.446007292, "columnar_scan", 1, 238.73, 237.93, 19.16, 18.75],
  ["Q06", 0.003859819, 0.005541268, 0.009171173, "columnar_scan", 1, 232.58, 232.07, 17.72, 17.52],
  ["Q07", 0.016830589, 0.017255185, 0.025183006, "columnar_scan", 18, 236.91, 236.04, 18.04, 17.6],
  ["Q08", 0.133214, 0.134141976, 0.234998544, "columnar_scan", 10, 258.25, 255.94, 21.0, 20.92],
  ["Q09", 0.41376665, 0.414889561, 0.506455202, "columnar_scan", 10, 263.23, 261.25, 20.57, 20.52],
  ["Q10", 0.125009575, 0.127807114, 0.163376155, "columnar_scan", 10, 240.09, 239.6, 18.3, 18.08],
  ["Q11", 0.069139176, 0.070140992, 0.136148463, "columnar_scan", 10, 241.27, 241.17, 18.34, 18.2],
  ["Q12", 0.081763549, 0.094739068, 0.153652193, "column_sidecar", 10, 239.11, 237.99, 18.95, 18.79],
  ["Q13", 0.281620329, 0.281715172, 0.319499171, "columnar_scan", 10, 248.87, 248.49, 20.06, 19.94],
  ["Q14", 0.185338474, 0.185754161, 0.275061523, "columnar_scan", 10, 244.38, 241.7, 18.62, 18.39],
  ["Q15", 0.130851748, 0.133060207, 0.158234914, "columnar_scan", 10, 248.23, 246.38, 19.67, 19.09],
  ["Q16", 0.240558382, 0.241123052, 0.323470621, "columnar_scan", 10, 260.63, 257.3, 19.85, 19.67],
  ["Q17", 0.033909751, 0.034193266, 0.034548052, "columnar_scan", 10, 254.33, 253.24, 19.38, 19.04],
  ["Q18", 0.806049611, 0.810360287, 0.983941822, "columnar_scan", 10, 339.2, 330.27, 23.62, 23.52],
  ["Q19", 0.009704492, 0.010258182, 0.011090726, "columnar_scan", 4, 340.35, 237.23, 17.83, 17.72],
  ["Q20", 0.129756729, 0.131229275, 0.800646025, "columnar_scan", 1, 235.19, 233.69, 17.83, 17.48],
  ["Q21", 0.118041711, 0.120099618, 0.12133197, "columnar_scan", 10, 239.09, 238.28, 18.14, 17.67],
  ["Q22", 0.212043527, 0.213585915, 0.647909759, "columnar_scan", 10, 243.62, 242.54, 19.41, 18.97],
  ["Q23", 0.014254882, 0.014886743, 0.2122273, "late_materialized_topn", 10, 240.56, 237.45, 17.67, 17.41],
  ["Q24", 0.013467249, 0.013583821, 0.015179169, "columnar_scan", 10, 239.19, 236.66, 18.24, 18.12],
  ["Q25", 0.012160245, 0.012729996, 0.016525313, "columnar_scan", 10, 236.79, 235.37, 17.92, 17.63],
  ["Q26", 0.014047709, 0.014381525, 0.015492984, "columnar_scan", 10, 238.21, 234.78, 18.82, 17.95],
  ["Q27", 0.135373889, 0.139916228, 0.399210472, "columnar_scan", 25, 251.06, 250.77, 19.3, 19.14],
  ["Q28", 0.410786608, 0.457458245, 1.023127597, "columnar_scan", 25, 338.16, 336.22, 27.56, 27.15],
  ["Q29", 0.00394979, 0.004176793, 0.006461904, "columnar_scan", 1, 274.68, 271.9, 21.76, 21.67],
  ["Q30", 0.18132506, 0.184420767, 0.45037118, "columnar_scan", 10, 249.93, 248.7, 19.57, 19.16],
  ["Q31", 0.141178358, 0.141387771, 0.582695074, "columnar_scan", 10, 258.29, 255.14, 22.08, 21.74],
  ["Q32", 0.685006131, 0.69695222, 0.843789887, "columnar_scan", 10, 506.74, 506.08, 38.74, 37.56],
  ["Q33", 0.250126332, 0.253303957, 0.253303957, "column_sidecar", 10, 292.56, 286.13, 20.83, 20.28],
  ["Q34", 0.250751911, 0.250822594, 0.250822594, "columnar_scan", 10, 310.43, 309.22, 21.47, 21.28],
  ["Q35", 0.145149607, 0.145703666, 0.162944388, "columnar_scan", 10, 271.74, 271.68, 21.22, 21.13],
  ["Q36", 0.029149569, 0.030608985, 0.032314355, "columnar_scan", 10, 287.95, 287.22, 20.03, 20.01],
  ["Q37", 0.031738245, 0.035380248, 0.038475912, "columnar_scan", 10, 268.65, 267.61, 19.25, 19.2],
  ["Q38", 0.016515659, 0.018074276, 0.038653245, "columnar_scan", 10, 264.34, 263.02, 20.63, 19.34],
  ["Q39", 0.035366398, 0.03551028, 0.040218903, "columnar_scan", 10, 345.65, 340.41, 20.69, 19.15],
  ["Q40", 0.020667701, 0.021698459, 0.053518025, "columnar_scan", 10, 271.28, 270.99, 20.16, 19.84],
  ["Q41", 0.027574302, 0.028693682, 0.034658465, "columnar_scan", 10, 270.11, 270.01, 19.82, 19.64],
  ["Q42", 0.023318878, 0.024972836, 0.029782451, "columnar_scan", 10, 266.79, 264.55, 19.07, 18.87],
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
