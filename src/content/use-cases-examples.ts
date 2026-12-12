export const traceCommand = [
  "# After registering a repository, configure local trace exporters",
  "treedb-repo-mcp setup --emit-otlp",
  "# Run the receiver in the foreground",
  "treedb-repo-mcp daemon --config ~/.config/treedb-mcp/repos.toml --otlp-http --http 127.0.0.1:7337",
].join("\n");

// Run each script from the repository root. Both use the installed CLI on PATH.
export const demoSource = "https://github.com/snissn/treedb-repo-mcp";
export const demoCheckout = `git clone ${demoSource}\ncd treedb-repo-mcp`;
export const demos = [
  {
    title: "Match one customer across different records",
    code: "./examples/customer-rag-demo/run_demo.sh",
    href: demoSource + "/tree/main/examples/customer-rag-demo",
    detail: "Look for a single customer, cust:acme, behind Acme Corp and Acme Industries LLC. The demo uses explicit aliases in ontology.json to link SQL records and documents.",
    result: "The deterministic run passed 14/14 checks on six files and 11 SQL rows. This measures the supplied examples with known aliases.",
    report: demoSource + "/tree/94bd6878e2353ad000dcf4ba42ad65e2489ab9a1/examples/customer-rag-demo#measured-results-3-way-bake-off",
  },
  {
    title: "Review a change to pricing logic",
    code: "./examples/pr-review-demo/run_pr_review_demo.sh",
    href: demoSource + "/tree/main/examples/pr-review-demo",
    detail: "The script creates a temporary Git repository. Check the report for callers of CalculatePricing and a stale-code warning about rounding prices.",
  },
];
