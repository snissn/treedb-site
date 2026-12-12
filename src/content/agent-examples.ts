export const quickstart = [
  {
    "id": "qs-mcp",
    "buttonId": "qs-tab-mcp",
    "label": "Code Agent MCP",
    "code": "curl -fsSL https://treedb.ai/install.sh | TREEDB_MCP_AUTO_SETUP=1 sh"
  },
  {
    "id": "qs-memory",
    "buttonId": "qs-tab-memory",
    "label": "server-memory Drop-In",
    "code": "treedb-repo-mcp memory-serve --compat=server-memory --db ~/.treedb/memory"
  },
  {
    "id": "qs-mem0",
    "buttonId": "qs-tab-mem0",
    "label": "mem0 Vector+Graph",
    "code": "treedb-repo-mcp serve --enable-mem0-api --db ~/.treedb/mem0"
  },
  {
    "id": "qs-es",
    "buttonId": "qs-tab-es",
    "label": "ES-Compat",
    "code": "treedb-repo-mcp serve --enable-es-compat --db ~/.treedb/es"
  }
];

export const prompts = [
  {
    id: "callers", label: "Trace a change",
    code: "Use TreeDB to inspect the last commit in this repository. Pick one changed function, trace its callers and show me which test I should run first. Cite the commit, paths and line numbers.",
  },
  {
    id: "review", label: "Review a PR",
    code: "Use TreeDB to find the last merged pull request that touched this file. Link the original discussion and check whether the implementation still matches the decision.",
  },
  {
    id: "handoff", label: "Save a handoff",
    code: "Use TreeDB to save a handoff for this branch. Include what we verified, the files and symbols involved, and one open question. Flag any saved claims that no longer match HEAD.",
  },
];
