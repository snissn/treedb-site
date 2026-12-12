import { best, median } from "../data/clickbench.mjs";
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
