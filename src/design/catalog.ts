// Stable public names. Each variant has a rendered example on /palette.
export const catalog = {
  SharePreview: ["wide"],
  Action: ["primary", "blue", "red", "secondary", "copy"],
  Badge: ["green", "blue", "red", "ivory"],
  Notice: ["green", "blue", "red"],
  Card: ["plain", "split", "recessed"],
  Grid: ["two", "three"],
  Group: ["stack", "row"],
  Kicker: ["default"],
  Metrics: ["strip"],
  CodeBlock: ["plain", "copy"],
  Disclosure: ["default"],
  DataTable: ["standard", "phase-history", "ingest", "dashboard", "numeric", "comparison"],
  ResultList: ["index", "tasks"],
  QueryResults: ["timings"],
  AdoptionPath: ["steps"],
  RateComparison: ["paired", "tiered"],
  OperationsComparison: ["matrix"],
  BenchmarkTable: ["stacked"],
  Navigation: ["contents", "links", "suites"],
  BrowserExample: ["local"],
  RangeExample: ["atlas"],
  TransferEstimate: ["repository"],
  Walkthrough: ["example"],
  Workbench: ["setup", "quickstart"],
  Hero: ["headline", "intro"],
  Section: ["standard", "compact"],
  Band: ["default"],
  DocSearch: ["reference"],
  DocProse: ["guide"],
  GoPackageDoc: ["reference"],
  Page: ["landing", "product", "documentation", "benchmarks"],
} as const;

export type Variant<K extends keyof typeof catalog> = (typeof catalog)[K][number];

export function sample<K extends keyof typeof catalog>(name: K, variant: Variant<K>) {
  if (!(catalog[name] as readonly string[]).includes(variant)) {
    throw new Error(`Unknown catalog entry ${name}.${variant}`);
  }
  return `${name}.${variant}`;
}
