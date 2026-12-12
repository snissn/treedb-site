// @ts-check

/** @typedef {{ ms: string, ratio: string | null }} Reading */
/** @typedef {{ scan: Reading | null, auto: Reading | null }} Modes */
/** @typedef {{ clickhouse: string | null, postLoad: Modes, compacted: Modes }} CacheResult */
/** @typedef {{ id: string, title: string, sql: string, shortSql?: string, compactionLabel: string, warm: CacheResult, cold: CacheResult }} Query */

export const cacheModes = /** @type {const} */ ([
  { key: "warm", label: "Warm" },
  { key: "cold", label: "Cold" },
]);

// Preserve reported precision and ratios, which were rounded from the measurements.
/** @param {string} clickhouse @param {[string, string]} scan @param {[string, string]} auto
 * @param {[string, string]} compactedScan @param {[string, string]} compactedAuto
 * @returns {CacheResult}
 */
function result(clickhouse, [scanMs, scanRatio], [autoMs, autoRatio], [compactedScanMs, compactedScanRatio], [compactedAutoMs, compactedAutoRatio]) {
  return {
    clickhouse,
    postLoad: { scan: { ms: scanMs, ratio: scanRatio }, auto: { ms: autoMs, ratio: autoRatio } },
    compacted: {
      scan: { ms: compactedScanMs, ratio: compactedScanRatio },
      auto: { ms: compactedAutoMs, ratio: compactedAutoRatio },
    },
  };
}

/** @type {Query[]} */
export const clickhouseQueries = [
  {
    id: "Q1",
    title: "Event Volume Breakdown",
    compactionLabel: "Event Volume",
    sql: `SELECT data.commit.collection AS event,
       COUNT(*) AS count
FROM bluesky
GROUP BY event ORDER BY count DESC;`,
    warm: result("173", ["44.0", "3.93"], ["0.079", "2,190"], ["43.1", "4.01"], ["0.085", "2,035"]),
    cold: result("225", ["82.8", "2.72"], ["28.3", "7.94"], ["53.4", "4.22"], ["3.34", "67.4"]),
  },
  {
    id: "Q2",
    title: "Filtered Unique-Author Reach",
    compactionLabel: "Unique-Author Reach",
    sql: `SELECT data.commit.collection AS event, COUNT(*) AS count,
       COUNT(DISTINCT data.did) AS users
FROM bluesky
WHERE data.kind = 'commit' AND data.commit.operation = 'create'
GROUP BY event ORDER BY count DESC;`,
    shortSql: `SELECT data.commit.collection AS event, COUNT(*), …
FROM bluesky WHERE data.kind = 'commit' AND …
GROUP BY event ORDER BY count DESC;`,
    warm: result("2,985", ["574.2", "5.20"], ["571.3", "5.23"], ["740.7", "4.03"], ["743.6", "4.01"]),
    cold: result("3,316", ["604.4", "5.49"], ["659.2", "5.03"], ["758.1", "4.37"], ["771.6", "4.30"]),
  },
  {
    id: "Q3",
    title: "Hourly Feed Engagement Histogram",
    compactionLabel: "Hourly Feed Histogram",
    sql: `SELECT data.commit.collection AS event,
       toHour(fromUnixTimestamp64Micro(data.time_us)) AS hour_of_day,
       COUNT(*) AS count
FROM bluesky
WHERE data.kind = 'commit' AND data.commit.operation = 'create'
  AND data.commit.collection IN ('app.bsky.feed.post', 'app.bsky.feed.repost', 'app.bsky.feed.like')
GROUP BY event, hour_of_day ORDER BY hour_of_day, event;`,
    shortSql: `SELECT data.commit.collection AS event,
       …, COUNT(*)
FROM bluesky WHERE data.kind = 'commit' AND …
GROUP BY event, hour_of_day
ORDER BY hour_of_day, event;`,
    warm: result("1,033", ["513.1", "2.01"], ["0.130", "7,946"], ["520.8", "1.98"], ["0.129", "8,008"]),
    cold: result("6,992", ["555.6", "12.6"], ["25.9", "270"], ["538.4", "13.0"], ["2.74", "2,554"]),
  },
  {
    id: "Q4",
    title: "Earliest Post per Author (Top 3)",
    compactionLabel: "Earliest Post Top-3",
    sql: `SELECT data.did AS user_id,
       MIN(fromUnixTimestamp64Micro(data.time_us)) AS first_post_ts
FROM bluesky
WHERE data.kind = 'commit' AND data.commit.operation = 'create'
  AND data.commit.collection = 'app.bsky.feed.post'
GROUP BY user_id ORDER BY first_post_ts ASC LIMIT 3;`,
    shortSql: `SELECT data.did AS user_id, MIN(…) AS first_post_ts
FROM bluesky WHERE data.kind = 'commit' AND …
GROUP BY user_id ORDER BY first_post_ts ASC LIMIT 3;`,
    warm: result("383", ["4.68", "81.9"], ["4.48", "85.4"], ["4.98", "76.9"], ["4.71", "81.4"]),
    cold: result("1,067", ["45.7", "23.3"], ["145.9", "7.31"], ["16.3", "65.5"], ["9.99", "107"]),
  },
  {
    id: "Q5",
    title: "Longest Author Activity Span (Top 3)",
    compactionLabel: "Activity Span Top-3",
    sql: `SELECT data.did AS user_id,
       date_diff('milliseconds', MIN(fromUnixTimestamp64Micro(data.time_us)),
                 MAX(fromUnixTimestamp64Micro(data.time_us))) AS activity_span
FROM bluesky
WHERE data.kind = 'commit' AND data.commit.operation = 'create'
  AND data.commit.collection = 'app.bsky.feed.post'
GROUP BY user_id ORDER BY activity_span DESC LIMIT 3;`,
    shortSql: `SELECT data.did AS user_id, date_diff(…) AS activity_span
FROM bluesky WHERE data.kind = 'commit' AND …
GROUP BY user_id ORDER BY activity_span DESC LIMIT 3;`,
    warm: result("562", ["324.0", "1.73"], ["333.7", "1.68"], ["346.5", "1.62"], ["346.8", "1.62"]),
    cold: result("795", ["384.6", "2.07"], ["443.2", "1.79"], ["384.8", "2.07"], ["362.7", "2.19"]),
  },
];

/** @param {string} value @param {string} field */
function positiveNumber(value, field) {
  const decimal = /^(?:0|[1-9]\d*|[1-9]\d{0,2}(?:,\d{3})+)(?:\.\d+)?$/;
  if (typeof value !== "string" || !decimal.test(value) || Number(value.replaceAll(",", "")) <= 0 ||
      !Number.isFinite(Number(value.replaceAll(",", "")))) {
    throw new Error(`${field}: expected a positive decimal string, got ${value}`);
  }
}

/** @param {Query[]} queries */
export function validateClickHouseQueries(queries) {
  if (queries.length !== 5) throw new Error("ClickHouse query suite: expected Q1 to Q5");
  for (const [index, query] of queries.entries()) {
    const expected = `Q${index + 1}`;
    if (query?.id !== expected) throw new Error(`ClickHouse query suite: expected ${expected}, got ${query?.id}`);
    if (!query.title?.trim() || !query.compactionLabel?.trim() || !query.sql?.trim().endsWith(";") ||
        (query.shortSql !== undefined && !query.shortSql.includes("…"))) {
      throw new Error(`${expected}: invalid title, compaction label or SQL`);
    }

    for (const { key } of cacheModes) {
      const cache = query[key];
      const context = `${expected} ${key}`;
      if (!cache) throw new Error(`${context}: missing cache results`);
      if (cache.clickhouse !== null) positiveNumber(cache.clickhouse, `${context} ClickHouse latency (ms)`);
      for (const stage of /** @type {const} */ (["postLoad", "compacted"])) {
        for (const mode of /** @type {const} */ (["scan", "auto"])) {
          const field = `${context} ${stage} ${mode}`;
          const reading = cache[stage]?.[mode];
          if (reading === null) continue;
          if (!reading) throw new Error(`${field}: expected a reading or an explicit null`);
          positiveNumber(reading.ms, `${field} latency (ms)`);
          if (reading.ratio === null) continue;
          if (cache.clickhouse === null) throw new Error(`${field}: ratio requires a ClickHouse baseline`);
          positiveNumber(reading.ratio, `${field} ratio`);
        }
      }
    }
  }
}

validateClickHouseQueries(clickhouseQueries);

// The curated Studio sample uses the same query records as the full table.
export const studioQueries = clickhouseQueries.filter(({ id }) => id === "Q1" || id === "Q3");

// The use-case guide quotes all five scans and the two auto results with compaction.
/** @param {Reading | null} value */
function required(value) {
  if (!value?.ratio) throw new Error("The use-case comparison needs a measured time and speedup");
  return { ms: value.ms, ratio: value.ratio };
}

export const scanReadings = clickhouseQueries.map(({ id, title, warm, cold }) => ({
  title: id === "Q5" ? "Longest Author Activity Span" : title,
  warm: required(warm.postLoad.scan), cold: required(cold.postLoad.scan),
}));
export const autoReadings = studioQueries.map(({ title, warm, cold }) => ({
  title, warm: required(warm.postLoad.auto), cold: required(cold.postLoad.auto), compacted: required(cold.compacted.auto),
}));

// Compare the numeric speeds, but keep the reported precision in the summaries.
/** @param {(query: Query) => Reading | null} select */
function speedRange(select) {
  const ratios = clickhouseQueries.map(q => required(select(q)).ratio);
  const sorted = ratios.sort((a, b) => Number(a.replaceAll(",", "")) - Number(b.replaceAll(",", "")));
  return { min: sorted[0], max: sorted[sorted.length - 1] };
}

export const speedups = {
  warmScan: speedRange(q => q.warm.postLoad.scan),
  warmAuto: speedRange(q => q.warm.postLoad.auto),
  coldAuto: speedRange(q => q.cold.postLoad.auto),
  compactedColdAuto: speedRange(q => q.cold.compacted.auto),
};
