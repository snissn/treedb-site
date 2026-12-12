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

export const intro = {
  benefit: "Your coding agent can trace a change to its callers and tests. Save the findings with links to the code for your next session.",
  platform: "Local CLI and MCP server for macOS and Linux",
  clients: "Claude Code, Codex, Cursor, Pi and Antigravity",
};

// The public pack moves. Pin the example to the revision that returned this test.
const source = "https://github.com/snissn/treedb-repo-mcp/blob/94bd6878e2353ad000dcf4ba42ad65e2489ab9a1/internal/ingest/";
export const example = {
  title: "Find the test that protects local edits",
  answer: "TreeDB skips a Git pull when a tracked file has local edits. Follow the check through its caller to the test.",
  steps: [
    {
      label: "Check",
      code: "git_pull.go:336",
      href: source + "git_pull.go#L336-L349",
      detail: "TreeDB checks Git for uncommitted changes.",
    },
    {
      label: "Caller",
      code: "git_pull.go:61",
      href: source + "git_pull.go#L60-L77",
      detail: "FetchRepoForFastForward stops before downloading changes.",
    },
    {
      label: "Test",
      code: "git_pull_test.go:128",
      href: source + "git_pull_test.go#L128-L153",
      detail: "The test edits a README, tries a pull and verifies both the file and the commit are unchanged.",
    },
  ],
};

const symbol = "TestPullRepoFastForward_SkipsDirtyWorktree";
export const trial = {
  query: String.raw`treedb-repo-mcp query \
  --pack snissn/treedb-repo-mcp \
  --remote-range --top-k 1 \
  --target symbol \
${symbol}`,
  symbol,
  path: "internal/ingest/git_pull_test.go",
  href: example.steps[2].href,
};
