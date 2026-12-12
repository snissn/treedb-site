export const installer = "curl -fsSL https://treedb.ai/install.sh | sh";
const path = 'export PATH="$HOME/.local/bin:$PATH"';
export const syncRegistry = "treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml";
const sync = ['treedb-repo-mcp repo add "$(pwd)"', syncRegistry, "treedb-repo-mcp repos status"];

export const autoSetup = [installer, path, "treedb-repo-mcp setup", ...sync].join("\n");
export const piExtension = "pi install npm:@snissn/pi-treedb";
export const clients = [
  ["claude", "Claude Code"], ["codex", "Codex"], ["cursor", "Cursor"], ["pi", "Pi"], ["agy", "Antigravity"],
].map(([id, label]) => {
  const commands = id === "pi"
    ? [...sync, piExtension]
    : [`treedb-repo-mcp setup --client ${id === "agy" ? "antigravity" : id}`, ...sync];
  const code = [installer, path, ...commands].join("\n");
  const prompt = [
    `Set up TreeDB for ${label} in this Git repository. See https://treedb.ai/llms.txt for reference.`,
    "Check for an existing installation first. Preserve unrelated settings and skip completed steps.",
    code,
    "Check that my repository is green with zero commit lag. Tell me how to restart the client and verify the connection.",
  ].join("\n\n");
  return { id, label, code, prompt };
});
