// Old .dev fragments that moved to TreeDB.ai. Each fallback is also a
// normal link to the relevant guide when scripts are disabled.
export const bookmarks: Record<string, { path: string; label: string; ids: string }> = {
  "/docs": {
    path: "/docs", label: "MCP docs",
    ids: "install local-only-setup doc-install-cmd multirepo doc-multirepo-cmd dashboard doc-dash-cmd tab-dash-repos tab-dash-memory dash-repos dash-memory commit-pinning agent-memory code-review-setup pi-extension doc-pi-cmd okf-bundles doc-okf-cmd",
  },
  "/object-storage": {
    path: "/docs#quickstart", label: "MCP pack guide",
    ids: "quickstart publish-pack tab-obj-gh-release tab-obj-papers obj-gh-release obj-papers tab-obj-bucket tab-obj-docs tab-obj-gh-actions obj-bucket obj-docs obj-gh-actions",
  },
  "/use-cases": {
    path: "/use-cases", label: "MCP examples",
    ids: "code-docs-mcp agent-memory code-review enterprise-rag-pr-bot llm-observability runnable-kits footprint-tco",
  },
  "/benchmarks": {
    path: "/benchmarks", label: "MCP benchmarks",
    ids: "token-diet codegraph compat code-review observability suite-token-diet suite-codegraph suite-xerj suite-compat suite-code-review suite-observability compat-adapters search-api-settings server-memory mem0 agent-results token-efficiency code-only-tasks okf-benchmarks agent-suites indexing-method xerj code-review-bench llm-observability trace-ingest trace-method",
  },
};
