export const quickstart = [
  {
    "id": "qs-mcp",
    "buttonId": "qs-tab-mcp",
    "label": "Code Agent MCP",
    "code": "curl -fsSL https://treedb.dev/install.sh | TREEDB_MCP_AUTO_SETUP=1 sh"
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
