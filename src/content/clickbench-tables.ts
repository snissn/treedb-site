import { best, first, median } from "../data/clickbench.mjs";
import type { TableData } from "../data/table";

const numeric = (content: string) => ({ content, align: "numeric" as const });
const seconds = (time: number) => time.toFixed(3) + " s";

export const distribution = {
  variant: "numeric",
  caption: "Distribution of 43 query times on 100M rows",
  columns: ["Statistic", numeric("Best"), numeric("Median")],
  rows: [
    ["Sum", best.sum.toFixed(2) + " s", median.sum.toFixed(2) + " s"],
    ["Geometric mean", seconds(best.geometric), seconds(median.geometric)],
    ["Middle query", seconds(best.middle), seconds(median.middle)],
    ["p90 (interpolated)", seconds(best.interpolated), seconds(median.interpolated)],
    ["38th of 43", seconds(best.lower), seconds(median.lower)],
  ],
} satisfies TableData;

export const calibration = {
  variant: "numeric",
  caption: "Same-host 100M calibration on AMD Ryzen 7 9700X (29 GiB RAM, NVMe)",
  columns: ["Engine", numeric("Disk"), numeric("First run sum"), numeric("Best run sum"), numeric("Geomean (10 ms floor)")],
  rows: [
    ["TreeDB Stage F · 12 GiB cache", "9.63 GiB", first.sum.toFixed(2) + " s", best.sum.toFixed(2) + " s", "0.187 s"],
    ["TreeDB Stage F · 4 GiB cache", "9.63 GiB", "27.87 s", "23.24 s", "0.215 s"],
    ["ClickHouse 26.11.18.10", "8.83 GiB", "34.03 s", "9.14 s", "0.124 s"],
    ["Rayforce v3.5.0", "19.55 GiB", "6.78 s", "4.32 s", "0.020 s"],
  ],
} satisfies TableData;

export const baselines = {
  variant: "numeric",
  caption: "Separate row-store runs on AMD Ryzen 7 9700X",
  columns: ["Metric", numeric("1M rows"), numeric("100k rows")],
  rows: [
    ["Queries completed", "43 / 43", "43 / 43"],
    ["Bulk load", "16.41 s", "1.74 s"],
    ["Throughput", "60,940 rows/s", "57,463 rows/s"],
    ["Disk without WAL", "423.18 MiB", "48.71 MiB"],
    ["Per row", "443.7 B", "510.8 B"],
    ["Sum of best times", "11,062.06 ms", "829.27 ms"],
    ["Sum of medians", "11,243.36 ms", "845.41 ms"],
    ["Median of medians", "251.06 ms", "19.38 ms"],
    ["p90 of medians", "332.62 ms", "21.70 ms"],
  ],
} satisfies TableData;
