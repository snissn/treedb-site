import type { TableData } from '../data/table';

export const tables = [
  {
    caption: "Side-by-side layout comparison",
    stickyFirst: true,
    columns: ["10M Layout (WAL-Durable)", {"content": "Point Read (p50 / p99)", "align": "numeric"}, {"content": "6 Analytical Queries", "align": "numeric"}, {"content": "Load + Prep", "align": "numeric"}, {"content": "WAL-Excl. Disk", "align": "numeric"}, "Best Fit"],
    rows: [
      [[["strong", "Row Store"]], [["strong", "8.9 µs"], " / 36.0 µs"], "562–1,374 ms", "27.27 s + 0 s", "1.99 GiB", "Zero-schema operational docs"],
      {"cells": [[["strong", "Hybrid Row + Column Sidecars"]], [["strong", "13.7 µs"], " / 128.1 µs"], [["strong", "0.71–47.27 ms"]], "24.27 s + 2.07 s", "2.21 GiB", "Mixed lookups + real-time analytics"], "highlight": true},
      [[["strong", "Lossless Column Store"]], "38.4 ms / 52.4 ms", [["strong", "0.66–47.24 ms"]], "23.68 s + 2.06 s", [["strong", "1.05 GiB"]], "Highest density with lossless JSON"],
      ["ClickHouse 26.11.6.4 (Analytics-Only)", "N/A (no primary index)", "28.0–116.0 ms", "24.21 s load", "988.3 MiB", "Dedicated external OLAP server"],
    ],
  },
] satisfies TableData[];
