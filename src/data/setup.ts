export const installer = "curl -fsSL https://treedb.dev/install.sh | sh";
export const prompt = "Follow https://treedb.dev/llms.txt to install treedb-repo-mcp, wire its search and scoped-memory skills (treedb-repo-mcp setup), and index this workspace.";

export const clients = [
  ["claude", "Claude Code"], ["codex", "Codex"], ["cursor", "Cursor"], ["pi", "Pi"], ["agy", "Antigravity"],
].map(([id, label]) => {
  const sync = ['treedb-repo-mcp repo add "$(pwd)"', "treedb-repo-mcp sync"];
  const commands = id === "pi"
    ? [...sync, "pi install npm:@snissn/pi-treedb"]
    : [`treedb-repo-mcp setup --client ${id === "agy" ? "antigravity" : id}`, ...sync];
  return { id, label, code: [installer, ...commands].join("\n") };
});
