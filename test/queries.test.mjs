import assert from "node:assert/strict";
import test from "node:test";
import { clickhouseQueries, validateClickHouseQueries } from "../src/data/queries.mjs";

const readings = (result) => [
  result.clickhouse,
  [result.postLoad.scan.ms, result.postLoad.scan.ratio],
  [result.postLoad.auto.ms, result.postLoad.auto.ratio],
];

test("ClickHouse suite pairs each cache, latency and ratio with the right query and mode", () => {
  assert.deepEqual(clickhouseQueries.map(({ id, warm, cold }) => [id, readings(warm), readings(cold)]), [
    ["Q1", ["173", ["44.0", "3.93"], ["0.079", "2,190"]], ["225", ["82.8", "2.72"], ["28.3", "7.94"]]],
    ["Q2", ["2,985", ["574.2", "5.20"], ["571.3", "5.23"]], ["3,316", ["604.4", "5.49"], ["659.2", "5.03"]]],
    ["Q3", ["1,033", ["513.1", "2.01"], ["0.130", "7,946"]], ["6,992", ["555.6", "12.6"], ["25.9", "270"]]],
    ["Q4", ["383", ["4.68", "81.9"], ["4.48", "85.4"]], ["1,067", ["45.7", "23.3"], ["145.9", "7.31"]]],
    ["Q5", ["562", ["324.0", "1.73"], ["333.7", "1.68"]], ["795", ["384.6", "2.07"], ["443.2", "1.79"]]],
  ]);
});

test("ZSTD compaction keeps the reported precision and the same baseline", () => {
  const readings = ({ compacted: { scan, auto } }) => [scan.ms, scan.ratio, auto.ms, auto.ratio];
  assert.deepEqual(clickhouseQueries.map(({ warm, cold }) => [readings(warm), readings(cold)]), [
    [["43.1", "4.01", "0.085", "2,035"], ["53.4", "4.22", "3.34", "67.4"]],
    [["740.7", "4.03", "743.6", "4.01"], ["758.1", "4.37", "771.6", "4.30"]],
    [["520.8", "1.98", "0.129", "8,008"], ["538.4", "13.0", "2.74", "2,554"]],
    [["4.98", "76.9", "4.71", "81.4"], ["16.3", "65.5", "9.99", "107"]],
    [["346.5", "1.62", "346.8", "1.62"], ["384.8", "2.07", "362.7", "2.19"]],
  ]);
});

test("result validation accepts explicit missing and non-comparable cells and identifies invalid cells", () => {
  const candidate = structuredClone(clickhouseQueries);
  const result = candidate[2].cold;
  result.clickhouse = null;
  result.postLoad.scan = null;
  result.postLoad.auto.ratio = null;
  result.compacted.scan.ratio = null;
  result.compacted.auto.ratio = null;
  assert.doesNotThrow(() => validateClickHouseQueries(candidate));
  result.compacted.auto.ratio = "2,554";
  assert.throws(() => validateClickHouseQueries(candidate), /Q3 cold compacted auto.*ClickHouse baseline/);
  result.clickhouse = "6,992";
  result.postLoad.auto.ms = "25.9 s";
  assert.throws(() => validateClickHouseQueries(candidate), /Q3 cold postLoad auto.*latency/);
  result.postLoad.auto.ms = "25.9";
  result.postLoad.auto.ratio = "Infinity";
  assert.throws(() => validateClickHouseQueries(candidate), /Q3 cold postLoad auto.*ratio/);
  candidate[2].id = "Q2";
  assert.throws(() => validateClickHouseQueries(candidate), /expected Q3/);
});

test("speedup summaries sort reported ratios numerically, including thousands separators", async () => {
  const { speedups } = await import("../src/data/queries.mjs");
  assert.deepEqual(speedups.warmScan, { min: "1.73", max: "81.9" });
  assert.deepEqual(speedups.warmAuto, { min: "1.68", max: "7,946" });
  assert.equal(speedups.coldAuto.max, "270");
  assert.equal(speedups.compactedColdAuto.max, "2,554");
});
