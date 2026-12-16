// Keep each line usable on narrow screens when commands are copied by hand.
const continuation = " \\\n  ";
const installerUrl = "https://treedb.ai/install.sh";
export const installer = `curl -fsSL${continuation}${installerUrl} | sh`;
export const releaseUrl = "https://github.com/tree-db/treedb-repo-mcp/releases/latest";
const runVerifiedInstaller = [
  '  if _tdb_inst="$(mktemp)"; then',
  `    if curl -fsSL ${installerUrl} -o "$_tdb_inst"; then`,
  '      if sh "$_tdb_inst"; then',
  '        rm -f "$_tdb_inst"',
  "        hash -r 2>/dev/null || true",
  "      else",
  '        rm -f "$_tdb_inst"',
  "        false",
  "      fi",
  "    else",
  '      rm -f "$_tdb_inst"',
  "      false",
  "    fi",
  "  else",
  "    false",
  "  fi",
];
export const cliInstall = [
  'PATH="$HOME/.local/bin:$PATH"',
  "if ! command -v treedb-repo-mcp >/dev/null 2>/dev/null; then",
  ...runVerifiedInstaller,
  "fi",
].join("\n");
export const piCliInstall = [
  'PATH="$HOME/.local/bin:$PATH"',
  "if ! treedb-repo-mcp setup --client pi --dry-run >/dev/null 2>/dev/null; then",
  ...runVerifiedInstaller,
  "fi",
].join("\n");
const gateCommands = (guard: string, commands: string[]) => [
  `if ${guard}; then`,
  ...commands,
  "fi",
].join("\n");
export const setupScope = "Run at your Git repo root. Setup edits client settings, skills and instructions. Sync indexes all registered repos and may fetch GitHub data or a local model.";
export const lightRegistration = 'treedb-repo-mcp repo add --no-github --lexical-only "$(pwd)"';
const registry = ["treedb-repo-mcp sync --config", "~/.config/treedb-mcp/repos.toml"];
export const syncRegistry = registry.join(" ");
const sync = ['treedb-repo-mcp repo add "$(pwd)"', registry.join(continuation), "treedb-repo-mcp repos status"];

export const autoSetup = [
  cliInstall,
  gateCommands("command -v treedb-repo-mcp >/dev/null 2>/dev/null", ["treedb-repo-mcp setup", ...sync]),
].join("\n");
export const piExtension = "pi install npm:@snissn/pi-treedb";
export const clients = [
  ["claude", "Claude Code"], ["codex", "Codex"], ["cursor", "Cursor"], ["pi", "Pi"], ["agy", "Antigravity"],
].map(([id, label]) => {
  const clientFlag = id === "agy" ? "antigravity" : id;
  const isPi = id === "pi";
  const commands = isPi
    ? [`treedb-repo-mcp setup${continuation}--client pi`, ...sync, piExtension]
    : [`treedb-repo-mcp setup${continuation}--client ${clientFlag}`, ...sync];
  const installBlock = isPi ? piCliInstall : cliInstall;
  const guard = isPi
    ? "treedb-repo-mcp setup --client pi --dry-run >/dev/null 2>/dev/null"
    : "command -v treedb-repo-mcp >/dev/null 2>/dev/null";
  const code = [installBlock, gateCommands(guard, commands)].join("\n");
  const prompt = [
    `Set up TreeDB for ${label} in this Git repository. See https://treedb.ai/llms.txt for reference.`,
    "Show me the planned changes before running them. Preserve unrelated settings and skip completed steps.",
    setupScope,
    code,
    "Check that my repository is green with zero commit lag. Tell me how to restart the client and verify the connection.",
  ].join("\n\n");
  return { id, label, code, prompt };
});
