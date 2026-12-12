// @ts-check
// Reported deltas are independent of the rounded whole percentages on the landing page.
export const agentResults = {
  swe: { before: "10 / 20 (50.0%)", after: "15 / 20 (75.0%)", gain: "+25.0 pp", tokens: "-27.3%" },
  orca: { before: "12 / 23 (52.2%)", after: "20 / 23 (87.0%)", gain: "+34.8 pp" },
  tokenDiet: { before: "6 / 8 (75.0%)", after: "7 / 8 (87.5%)", gain: "+12.5 pp", tokens: "-15.4%" },
};

/** @param {string} result */
function percent(result) {
  const value = Number(result.split("(")[1]?.split("%")[0]);
  if (!Number.isFinite(value)) throw new Error(`Invalid agent result: ${result}`);
  return Math.round(value) + "%";
}

export const solveRates = [agentResults.swe, agentResults.orca].map(({ before, after }) =>
  [percent(before), percent(after)].join(" → ")
);
export const highlights = /** @type {const} */ ([
  [solveRates[0], "Solve rate", "/benchmarks#agent-results"],
  [agentResults.swe.tokens, "Change in tokens per solve", "/benchmarks#token-efficiency"],
]);
