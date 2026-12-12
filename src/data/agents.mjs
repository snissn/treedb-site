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
