// @ts-check
// Paired pilot. The selected TreeDB configuration depends on the task.
// SWE-bench uses arm5_scoped. ORCA and Token-Diet use arm4.
export const evaluationSource = "https://github.com/snissn/treedb-repo-mcp/tree/94bd6878e2353ad000dcf4ba42ad65e2489ab9a1/benchmarks/agent-evals";

/** @param {number} before @param {number} after @param {number} total */
function pairedResults(before, after, total) {
  const baseline = 100 * before / total;
  const result = 100 * after / total;
  const gain = result - baseline;
  return {
    baselineHits: before, resultHits: after, total,
    before: `${before} / ${total} (${baseline.toFixed(1)}%)`,
    after: `${after} / ${total} (${result.toFixed(1)}%)`,
    gain: gain === 0 ? "Tie" : `${gain > 0 ? "+" : ""}${gain.toFixed(1)} pp`,
    rates: `${Math.round(baseline)}% → ${Math.round(result)}%`,
  };
}

export const agentResults = {
  swe: {
    ...pairedResults(10, 15, 20),
    meanTokens: "53,762 → 58,638", perHit: "107,524 → 78,184", tokens: "-27.3%",
  },
  orca: pairedResults(12, 20, 23),
  tokenDiet: pairedResults(6, 7, 8),
  claude: pairedResults(2, 2, 3),
};

export const highlights = /** @type {const} */ ([
  [agentResults.swe.rates, "Relevant file identified", "https://treedb.dev/benchmarks#agent-results"],
  [agentResults.swe.meanTokens, "Mean tokens per attempt", "https://treedb.dev/benchmarks#token-efficiency"],
]);

// These permalinks follow one changed method, its caller and the filesystem
// assertion in snissn/gomap#7287. Keep the three locations on the same tree.
const source = "https://github.com/snissn/gomap/blob/5e53002e2524be63d3ab52de3ec3e25683503140/TreeDB/db/";
export const example = {
  title: "Can vacuum safely return early?",
  steps: [
    {
      label: "Change",
      code: "vacuum_online.go:650",
      href: source + "vacuum_online.go#L650-L657",
      detail: "pristineVacuumIndex lets vacuum skip rebuilding a brand-new index.",
    },
    {
      label: "Caller",
      code: "compact_storage.go:1582",
      href: source + "compact_storage.go#L1580-L1586",
      detail: "Compaction checks WorkCompleted. A successful return alone would let it assume the index was replaced.",
    },
    {
      label: "Test",
      code: "vacuum_online_pristine_test.go:52",
      href: source + "vacuum_online_pristine_test.go#L44-L54",
      detail: "TestVacuumIndexOnlinePristine checks that the original index stays in place.",
    },
  ],
};

// This query follows the latest published pack. The source link records a
// checked example, independently of the PR revision used in the walkthrough.
export const trial = {
  query: String.raw`treedb-repo-mcp query \
  --pack snissn/gomap \
  --remote-range --top-k 1 \
  --target symbol VacuumIndexOnline`,
  symbol: "DB.VacuumIndexOnline",
  path: "TreeDB/db/vacuum_online.go",
  href: "https://github.com/snissn/gomap/blob/65c4c391ef682be42552521537ae9a5b7df3686c/TreeDB/db/vacuum_online.go#L434-L436",
};
