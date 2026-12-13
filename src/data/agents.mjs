// @ts-check
// Paired pilot. The selected TreeDB configuration depends on the task.
// SWE-bench uses arm5_scoped. ORCA and Token-Diet use arm4.
const repo = "https://github.com/tree-db/treedb-repo-mcp";
const revision = "94bd6878e2353ad000dcf4ba42ad65e2489ab9a1";
const directory = "benchmarks/agent-evals";
export const evaluationSource = `${repo}/tree/${revision}/${directory}`;
const source = `${repo}/blob/${revision}/${directory}/`;

// The case is pylint-dev__pylint-4604 in the manifest. 4604 is the PR for issue 4603.
const pylintCommit = "1e55ae64624d28c5fe8b63ad7979880ee2e6ef3f";
export const pylint = {
  report: "https://github.com/pylint-dev/pylint/issues/4603",
  task: source + "swebench_n20_manifest.json#L150-L160",
  handoff: source + "run_agent_evals.py#L742-L779",
  result: source + "results.json#L6673-L6710",
  grader: source + "run_agent_evals.py#L865-L880",
  file: `https://github.com/pylint-dev/pylint/blob/${pylintCommit}/pylint/checkers/variables.py#L1823-L1842`,
  path: "pylint/checkers/variables.py",
  symbol: "_store_type_annotation_node",
};

// Token counts for this one run in results.json, not the 20-issue means.
export const sessionCosts = "The first session used 18,401 tokens and the second used 21,224, for a total of 39,625.";

// A reader exercise using the same revision and symptom as the pilot.
export const exercise = {
  checkout: String.raw`mkdir pylint-4603 &&
cd pylint-4603 &&
git init -q &&
git fetch --depth=1 \
  https://github.com/pylint-dev/pylint.git \
  ${pylintCommit} &&
git switch -c story FETCH_HEAD`,
  report: `Pylint issue 4603. Pylint warns that the import of abc is unused, even though the type comment uses it. I expected no warning.

import abc
from abc import ABC

X = ...  # type: abc.ABC
Y = ...  # type: ABC`,
};

// results.json → suites.swebench, in order arm0, arm2, arm4, arm5_scoped.
// The Pylint column reports one trial. The other columns cover all 20 issues.
const total = 20;
const baseline = { label: "Grep and file reads", match: "No match", hits: 10, mean: "53,762", perHit: "107,524" };
const scoped = { label: "TreeDB with issue handoff", match: "variables.py and function", hits: 15, mean: "58,638", perHit: "78,184" };
export const filePilot = {
  headers: ["Agent setup", "Pylint match", "Issues with a match", "Mean tokens per attempt"],
  rows: [
    baseline,
    { label: "TreeDB tools alone", match: "variables.py", hits: 10, mean: "59,892" },
    { label: "TreeDB with search skill", match: "No match", hits: 12, mean: "85,653" },
    scoped,
  ].map(({ label, match, hits, mean }) => [label, match, `${hits}/${total}`, mean]),
};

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
  };
}

export const agentResults = {
  swe: {
    ...pairedResults(baseline.hits, scoped.hits, total),
    baselineMean: baseline.mean, handoffMean: scoped.mean,
    meanTokens: `${baseline.mean} → ${scoped.mean}`, perHit: `${baseline.perHit} → ${scoped.perHit}`, tokens: "-27.3%",
  },
  orca: pairedResults(12, 20, 23),
  tokenDiet: pairedResults(6, 7, 8),
  claude: pairedResults(2, 2, 3),
};

export const highlights = [baseline, scoped].map(({ hits, label }) =>
  /** @type {const} */ ([`${hits}/${total} (${Math.round(100 * hits / total)}%)`, label]));
export const tokenCosts = [baseline, scoped].map(({ label, mean, perHit }) =>
  /** @type {const} */ ([label, mean, perHit]));

export const intro = {
  benefit: "Give your coding agent a bug report. TreeDB helps it search your repo and save what it finds so the next session knows where to look.",
  platform: "Local CLI and MCP server for macOS and Linux",
  clients: "Claude Code, Codex, Cursor, Pi and Antigravity",
};

export const example = {
  title: "Trace a false warning across two sessions",
  answer: "Pylint flagged “import abc” as unused. A type comment still referred to “abc.ABC”.",
  steps: [
    {
      label: "Trace",
      code: "Pylint #4603",
      href: pylint.report,
      detail: "The agent searched Pylint for the unused import check.",
    },
    {
      label: "Save",
      code: "TreeDB handoff",
      href: pylint.handoff,
      detail: "TreeDB saved a short note for this issue.",
    },
    {
      label: "Resume",
      code: "variables.py",
      href: pylint.file,
      detail: "With the report and note, a fresh session identified the function that missed “abc”.",
    },
  ],
};

export const trial = {
  title: "Look up the code that runs the handoff",
  detail: "Search TreeDB’s public index for the function that starts the second session. This lookup shows the runner’s source location without rerunning the benchmark.",
  query: String.raw`treedb-repo-mcp query \
  --pack tree-db/treedb-repo-mcp \
  --remote-range --top-k 1 \
  --target symbol scoped_handoff`,
  symbol: "run_gemini_scoped_handoff_agent",
  path: directory + "/run_agent_evals.py",
  href: source + "run_agent_evals.py#L711-L810",
};
