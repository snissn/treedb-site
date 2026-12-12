// @ts-check
// Paired pilot. The selected TreeDB configuration depends on the task.
// SWE-bench uses arm5_scoped. ORCA and Token-Diet use arm4.
export const evaluationSource = "https://github.com/snissn/treedb-repo-mcp/tree/94bd6878e2353ad000dcf4ba42ad65e2489ab9a1/benchmarks/agent-evals";
export const agentResults = {
  swe: {
    before: "10 / 20 (50.0%)", after: "15 / 20 (75.0%)", gain: "+25.0 pp",
    meanTokens: "53,762 → 58,638", perHit: "107,524 → 78,184", tokens: "-27.3%",
  },
  orca: { before: "12 / 23 (52.2%)", after: "20 / 23 (87.0%)", gain: "+34.8 pp" },
  tokenDiet: { before: "6 / 8 (75.0%)", after: "7 / 8 (87.5%)", gain: "+12.5 pp" },
  claude: { before: "2 / 3 (66.7%)", after: "2 / 3 (66.7%)", gain: "Tie" },
};

export const highlights = /** @type {const} */ ([
  ["50% → 75%", "Relevant file identified", "https://treedb.dev/benchmarks#agent-results"],
  [agentResults.swe.meanTokens, "Mean tokens per attempt", "https://treedb.dev/benchmarks#token-efficiency"],
]);
