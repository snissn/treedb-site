// The original engine and agent images keep their URLs for old shares.
export const previews = [
  { route: "/", image: "og-engine.png", lines: ["An embedded", "database for Go."] },
  { route: "/agents", image: "og-agents.png", lines: ["Local search", "and memory for", "coding agents."] },
  { route: "/object-storage", image: "og-browser.png", lines: ["Search object", "storage with", "WebAssembly."] },
  { route: "/engine", image: "og-btree.png", lines: ["Inside TreeDB’s", "B+Tree."] },
  { route: "/analytics", image: "og-analytics.png", lines: ["Read one event", "or count millions."] },
  { route: "/benchmarks", image: "og-benchmarks.png", lines: ["Compare results", "by workload."] },
  { route: "/clickbench", image: "og-clickbench.png", lines: ["43 ClickBench", "queries in Go."] },
  { route: "/docs", image: "og-docs.png", lines: ["Run your first", "TreeDB example."] },
  { route: "/use-cases", image: "og-examples.png", lines: ["What you can", "build on TreeDB."] },
  { route: "/pallette", image: "og-palette.png", lines: ["Palette studio", "and design kit."] },
].map(card => ({ ...card, host: card.route === "/agents" ? "treedb.ai" : "treedb.dev" }));
