export const traceCommand = [
  "# After registering a repository, configure local trace exporters",
  "treedb-repo-mcp setup --emit-otlp",
  "# Run the receiver in the foreground",
  "treedb-repo-mcp daemon --config ~/.config/treedb-mcp/repos.toml --otlp-http --http 127.0.0.1:7337",
].join("\n");
