// Keep each line usable on narrow screens when commands are copied by hand.
const continuation = " \\\n  ";
export const installer = `curl -fsSL${continuation}https://treedb.ai/install.sh | sh`;
export const cliInstall = installer + '\nPATH="$HOME/.local/bin:$PATH"';
export const setupScope = "Run in a Git repository. Setup edits client settings and instructions. For Pi, it installs an extension instead. Sync indexes all registered repositories locally.";
const registry = ["treedb-repo-mcp sync --config", "~/.config/treedb-mcp/repos.toml"];
export const syncRegistry = registry.join(" ");
const sync = ['treedb-repo-mcp repo add "$(pwd)"', registry.join(continuation), "treedb-repo-mcp repos status"];

export const autoSetup = [cliInstall, "treedb-repo-mcp setup", ...sync].join("\n");
export const piExtension = "pi install npm:@snissn/pi-treedb";
export const clients = [
  ["claude", "Claude Code"], ["codex", "Codex"], ["cursor", "Cursor"], ["pi", "Pi"], ["agy", "Antigravity"],
].map(([id, label]) => {
  const commands = id === "pi"
    ? [...sync, piExtension]
    : [`treedb-repo-mcp setup${continuation}--client ${id === "agy" ? "antigravity" : id}`, ...sync];
  const code = [cliInstall, ...commands].join("\n");
  const prompt = [
    `Set up TreeDB for ${label} in this Git repository. See https://treedb.ai/llms.txt for reference.`,
    "Check for an existing installation first. Preserve unrelated settings and skip completed steps.",
    setupScope,
    code,
    "Check that my repository is green with zero commit lag. Tell me how to restart the client and verify the connection.",
  ].join("\n\n");
  return { id, label, code, prompt };
});
