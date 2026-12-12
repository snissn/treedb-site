// Repository reads from the S3 Standard run. Keep the reported precision.
// The source table and estimator must use the same measurements.
export const repositoryReads = [
  { query: "Symbol", times: ["288.8 ms", "0.91 ms", "0.017 ms"], gets: 4, size: 473, unit: "KiB" },
  { query: "Callers", times: ["317.4 ms", "1.95 ms", "0.071 ms"], gets: 3, size: 384, unit: "KiB" },
  { query: "Text (BM25)", times: ["1,432.2 ms", "31.64 ms", "4.35 ms"], gets: 37, size: 4.49, unit: "MiB" },
  { query: "Phrase", times: ["840.5 ms", "50.57 ms", "3.19 ms"], gets: 26, size: 3.25, unit: "MiB" },
] as const;

export const transferGuide = {
  title: "Estimate S3 requests and downloads",
  intro: "Compare symbol lookups with full-text searches on snissn/gomap. Each row assumes every query is of that type.",
  method: "Fully cached queries make no S3 requests. A cold query fetches all the blocks it needs from S3. We round the cold query count to the nearest whole number and multiply by the measured GETs and bytes for one query on S3 Standard. Partial cache hits and other search terms can change the totals.",
  exclusions: "Budget another 1.59 MiB for metadata each time you set up this index from scratch. Check your provider’s rates for requests, storage and data transfer.",
  sources: [
    ["Amazon S3 pricing", "https://aws.amazon.com/s3/pricing/"],
    ["Cloudflare R2 pricing", "https://developers.cloudflare.com/r2/pricing/"],
  ],
} as const;

export const transferDefaults = { queries: 1000, cached: 90, maxQueries: 1_000_000 };
export const transferHeadings = ["Query", "GETs per cold query", "Data per cold query", "Total GETs", "Total data"];
const numbers = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

function formatData(kib: number) {
  const units = ["KiB", "MiB", "GiB", "TiB"];
  let unit = 0;
  while (kib >= 1024 && unit < units.length - 1) {
    kib /= 1024;
    unit++;
  }
  return numbers.format(kib) + " " + units[unit];
}

export function estimateReads(queries: number, cached: number) {
  if (!Number.isInteger(queries) || queries < 1 || queries > transferDefaults.maxQueries ||
      !Number.isInteger(cached) || cached < 0 || cached > 100) {
    throw new RangeError("Invalid query count or cache percentage");
  }
  const cold = Math.round(queries * (100 - cached) / 100);
  const summary = `${numbers.format(queries)} ${queries === 1 ? "query" : "queries"} · ${numbers.format(cold)} cold · ${numbers.format(queries - cold)} fully cached`;
  const rows = repositoryReads.map(({ query, gets, size, unit }) => [
    query, String(gets), `${size} ${unit}`,
    numbers.format(cold * gets),
    formatData(cold * size * (unit === "MiB" ? 1024 : 1)),
  ]);
  return { summary, rows };
}
