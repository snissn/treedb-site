import { best, first, median } from "../data/clickbench.mjs";
import type { TableData } from "../data/table";

const numeric = (content: string) => ({ content, align: "numeric" as const });
const seconds = (time: number) => time.toFixed(3) + " s";

export const distribution = {
  variant: "numeric",
  caption: "Distribution of 43 query times on AWS EC2 c6a.4xlarge (100M rows, 12 GiB cache)",
  columns: ["Statistic", numeric("Best (hot)"), numeric("Median"), numeric("First (cold)")],
  rows: [
    ["Sum", best.sum.toFixed(2) + " s", median.sum.toFixed(2) + " s", first.sum.toFixed(2) + " s"],
    ["Geometric mean", seconds(best.geometric), seconds(median.geometric), seconds(first.geometric)],
    ["Middle query", seconds(best.middle), seconds(median.middle), seconds(first.middle)],
    ["p90 (interpolated)", seconds(best.interpolated), seconds(median.interpolated), seconds(first.interpolated)],
    ["38th of 43", seconds(best.lower), seconds(median.lower), seconds(first.lower)],
  ],
} satisfies TableData;

export const calibration = {
  variant: "numeric",
  caption: "Official EC2 c6a.4xlarge and same-host bare-metal 100M calibration (Ryzen 7 9700X, 29 GiB RAM, NVMe)",
  columns: ["Engine & host", numeric("Disk"), numeric("Cold sum"), numeric("Hot sum"), numeric("Hot geomean (10 ms floor)")],
  rows: [
    ["TreeDB · EC2 c6a.4xlarge · 12 GiB cache (Balanced)", "8.42 GiB", first.sum.toFixed(2) + " s", best.sum.toFixed(2) + " s", "0.059 s"],
    ["TreeDB · EC2 c6a.4xlarge · 4 GiB cache (Balanced)", "8.42 GiB", "13.70 s", "8.04 s", "0.071 s"],
    ["TreeDB · Ryzen 9700X · 12 GiB cache (MinLZ)", "9.13 GiB", "7.20 s", "3.79 s", "0.040 s"],
    ["TreeDB · Ryzen 9700X · 12 GiB cache (Balanced)", "8.47 GiB", "9.44 s", "4.33 s", "0.043 s"],
    ["TreeDB · Ryzen 9700X · 4 GiB cache (MinLZ)", "9.13 GiB", "10.54 s", "6.58 s", "0.050 s"],
    ["ClickHouse 26.11.18.10 (Ryzen 9700X)", "8.83 GiB", "34.03 s", "9.20 s", "0.124 s"],
    ["Rayforce v3.5.0 (Ryzen 9700X)", "19.55 GiB", "6.78 s", "4.32 s", "0.040 s"],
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
