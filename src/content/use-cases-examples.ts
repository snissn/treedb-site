export const command = "# Wire Claude Code & Codex CLI OTLP exporters\ntreedb-repo-mcp setup --emit-otlp\n\n# Start daemon with embedded /dashboard Trace Explorer\ntreedb-repo-mcp daemon --http 127.0.0.1:7337 --otlp-http 127.0.0.1:4318\n\n# Incrementally tail local AGY transcript.jsonl files\ntreedb-repo-mcp trace-tail";

export const command1 = "curl -fsSL https://treedb.dev/install.sh | sh\ntreedb-repo-mcp setup\ntreedb-repo-mcp repo add \"$(pwd)\"\ntreedb-repo-mcp sync";
