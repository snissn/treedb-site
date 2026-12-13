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
  ["Q00", 0.000515465, 0.000622116, 0.001428864, "columnar_scan", 1, 0.03, 0.0, 0.0, 0.0],
  ["Q01", 0.066741282, 0.090330495, 0.392727272, "columnar_scan", 1, 234.93, 228.34, 18.75, 17.56],
  ["Q02", 0.001544805, 0.002534865, 0.021808336, "columnar_scan", 1, 235.02, 234.34, 18.42, 17.55],
  ["Q03", 0.001259112, 0.001268633, 0.001349484, "columnar_scan", 1, 233.88, 233.54, 17.35, 17.26],
  ["Q04", 0.53596118, 0.53696155, 0.58349525, "columnar_scan", 1, 252.33, 250.83, 19.58, 18.74],
  ["Q05", 0.367891205, 0.369307138, 0.532546896, "columnar_scan", 1, 238.73, 237.93, 19.16, 18.75],
  ["Q06", 0.001265282, 0.001753508, 0.003580165, "columnar_scan", 1, 232.58, 232.07, 17.72, 17.52],
  ["Q07", 0.06656926, 0.067116155, 0.069472648, "columnar_scan", 18, 236.91, 236.04, 18.04, 17.6],
  ["Q08", 0.512295315, 0.528258924, 0.5399645, "columnar_scan", 10, 258.25, 255.94, 21.0, 20.92],
  ["Q09", 0.771054139, 0.780823655, 0.797498791, "columnar_scan", 10, 263.23, 261.25, 20.57, 20.52],
  ["Q10", 0.173673271, 0.176235166, 0.213860778, "columnar_scan", 10, 240.09, 239.6, 18.3, 18.08],
  ["Q11", 0.235791156, 0.237324051, 0.2543436, "columnar_scan", 10, 241.27, 241.17, 18.34, 18.2],
  ["Q12", 0.196236034, 0.213749578, 0.230002569, "column_sidecar", 10, 239.11, 237.99, 18.95, 18.79],
  ["Q13", 1.094688085, 1.164372416, 1.171571567, "columnar_scan", 10, 248.87, 248.49, 20.06, 19.94],
  ["Q14", 0.37242944, 0.386181375, 0.433592776, "columnar_scan", 10, 244.38, 241.7, 18.62, 18.39],
  ["Q15", 0.303478327, 0.306426176, 0.320108651, "columnar_scan", 10, 248.23, 246.38, 19.67, 19.09],
  ["Q16", 0.652624796, 0.658555604, 0.70961329, "columnar_scan", 10, 260.63, 257.3, 19.85, 19.67],
  ["Q17", 0.389125425, 0.393388837, 0.389125425, "columnar_scan", 10, 254.33, 253.24, 19.38, 19.04],
  ["Q18", 1.2875002549999999, 1.37477693, 1.595910932, "columnar_scan", 10, 339.2, 330.27, 23.62, 23.52],
  ["Q19", 0.047535481, 0.051667941, 0.051667941, "columnar_scan", 4, 340.35, 237.23, 17.83, 17.72],
  ["Q20", 0.179040674, 0.17971227, 0.95895799, "columnar_scan", 1, 235.19, 233.69, 17.83, 17.48],
  ["Q21", 0.231239431, 0.231374122, 0.256938216, "columnar_scan", 10, 239.09, 238.28, 18.14, 17.67],
  ["Q22", 0.479601591, 0.482035706, 0.835628209, "columnar_scan", 10, 243.62, 242.54, 19.41, 18.97],
  ["Q23", 0.478475461, 0.47950157, 0.537930509, "late_materialized_topn", 10, 240.56, 237.45, 17.67, 17.41],
  ["Q24", 0.382947974, 0.39466223, 0.382947974, "columnar_scan", 10, 239.19, 236.66, 18.24, 18.12],
  ["Q25", 0.355391351, 0.359891726, 0.362278349, "columnar_scan", 10, 236.79, 235.37, 17.92, 17.63],
  ["Q26", 0.574091367, 0.621404067, 0.66725651, "columnar_scan", 10, 238.21, 234.78, 18.82, 17.95],
  ["Q27", 0.687193749, 0.717500508, 0.717500508, "columnar_scan", 25, 251.06, 250.77, 19.3, 19.14],
  ["Q28", 2.57991524, 2.666222385, 3.267868365, "columnar_scan", 25, 338.16, 336.22, 27.56, 27.15],
  ["Q29", 0.001632126, 0.001650656, 0.003136091, "columnar_scan", 1, 274.68, 271.9, 21.76, 21.67],
  ["Q30", 0.470036577, 0.483339679, 0.658196801, "columnar_scan", 10, 249.93, 248.7, 19.57, 19.16],
  ["Q31", 0.515925261, 0.517675458, 0.567128609, "columnar_scan", 10, 258.29, 255.14, 22.08, 21.74],
  ["Q32", 1.880759053, 1.91176138, 1.937131991, "columnar_scan", 10, 506.74, 506.08, 38.74, 37.56],
  ["Q33", 0.888890957, 0.909850954, 1.227955285, "column_sidecar", 10, 292.56, 286.13, 20.83, 20.28],
  ["Q34", 0.878010299, 0.881027638, 0.898888186, "columnar_scan", 10, 310.43, 309.22, 21.47, 21.28],
  ["Q35", 0.285953103, 0.290111624, 0.290111624, "columnar_scan", 10, 271.74, 271.68, 21.22, 21.13],
  ["Q36", 0.196007092, 0.197235024, 0.214143501, "columnar_scan", 10, 287.95, 287.22, 20.03, 20.01],
  ["Q37", 0.183122304, 0.184023974, 0.218838498, "columnar_scan", 10, 268.65, 267.61, 19.25, 19.2],
  ["Q38", 0.175329097, 0.176190905, 0.177092285, "columnar_scan", 10, 264.34, 263.02, 20.63, 19.34],
  ["Q39", 0.379334859, 0.379892313, 0.382870963, "columnar_scan", 10, 345.65, 340.41, 20.69, 19.15],
  ["Q40", 0.183348087, 0.193640748, 0.195582148, "columnar_scan", 10, 271.28, 270.99, 20.16, 19.84],
  ["Q41", 0.192882751, 0.194036283, 0.195758849, "columnar_scan", 10, 270.11, 270.01, 19.82, 19.64],
  ["Q42", 0.200192524, 0.201404725, 0.202519456, "columnar_scan", 10, 266.79, 264.55, 19.07, 18.87],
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
export const querySource = "https://github.com/snissn/gomap/blob/157589defaf811a0a6ae8cd672d83523b53c2306/cmd/clickbench_treedb/queries.go";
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
export const grouped = queries[28].best + queries[32].best;
export const groupedPct = (100 * grouped / best.sum).toFixed(1) + "%";
