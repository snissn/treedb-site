// Keep each line usable on narrow screens when commands are copied by hand.
const continuation = " \\\n  ";
export const installer = `curl -fsSL${continuation}https://treedb.ai/install.sh | sh`;
export const releaseUrl = "https://github.com/tree-db/treedb-repo-mcp/releases/latest";
export const cliInstall = [
  'PATH="$HOME/.local/bin:$PATH"',
  "if ! command -v treedb-repo-mcp >/dev/null || \\",
  "  ! treedb-repo-mcp setup --client pi --dry-run >/dev/null 2>/dev/null; then",
  "  if " + installer.replace("\n", "\n  ") + "; then",
  "    hash -r 2>/dev/null || true",
  "  else",
  "    false",
  "  fi",
  "fi",
].join("\n");
export const setupScope = "Run at your Git repo root. Setup edits client settings, skills and instructions. Sync indexes all registered repos and may fetch GitHub data or a local model.";
export const lightRegistration = 'treedb-repo-mcp repo add --no-github --lexical-only "$(pwd)"';
const registry = ["treedb-repo-mcp sync --config", "~/.config/treedb-mcp/repos.toml"];
export const syncRegistry = registry.join(" ");
const sync = ['treedb-repo-mcp repo add "$(pwd)"', registry.join(continuation), "treedb-repo-mcp repos status"];

export const autoSetup = [cliInstall, "treedb-repo-mcp setup", ...sync].join("\n");
export const piExtension = "pi install npm:@snissn/pi-treedb";
export const clients = [
  ["claude", "Claude Code"], ["codex", "Codex"], ["cursor", "Cursor"], ["pi", "Pi"], ["agy", "Antigravity"],
].map(([id, label]) => {
  const clientFlag = id === "agy" ? "antigravity" : id;
  const commands = id === "pi"
    ? [`treedb-repo-mcp setup${continuation}--client pi`, ...sync, piExtension]
    : [`treedb-repo-mcp setup${continuation}--client ${clientFlag}`, ...sync];
  const code = [cliInstall, ...commands].join("\n");
  const prompt = [
    `Set up TreeDB for ${label} in this Git repository. See https://treedb.ai/llms.txt for reference.`,
    "Show me the planned changes before running them. Preserve unrelated settings and skip completed steps.",
    setupScope,
    code,
    "Check that my repository is green with zero commit lag. Tell me how to restart the client and verify the connection.",
  ].join("\n\n");
  return { id, label, code, prompt };
});
