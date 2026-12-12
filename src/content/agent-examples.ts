export const servers = {
  memory: {
    id: "qs-memory", buttonId: "qs-tab-memory", label: "server-memory",
    code: "treedb-repo-mcp memory-serve --compat=server-memory --data-dir ~/.treedb/memory",
    detail: "Use this as your MCP client’s stdio command. It exposes the nine server-memory tools and waits for the client to send a request.",
  },
  mem0: {
    id: "qs-mem0", buttonId: "qs-tab-mem0", label: "mem0 Vector+Graph",
    code: "treedb-repo-mcp memory-serve --enable-mem0-api --data-dir ~/.treedb/mem0 --http 127.0.0.1:7338",
    detail: "Keep this process running. Point the mem0 adapter at http://127.0.0.1:7338 for local vector and graph storage.",
  },
  es: {
    id: "qs-es", buttonId: "qs-tab-es", label: "ES-Compat",
    code: 'treedb-repo-mcp daemon --repo "$(pwd)" --no-github --enable-es-compat --http 127.0.0.1:7339',
    detail: "Run from a Git repository. After indexing, send a POST request to http://127.0.0.1:7339/_search. This Elasticsearch-compatible subset leaves bulk writes disabled.",
  },
};

export const prompts = [
  {
    id: "callers", label: "Trace a change",
    code: "Use TreeDB to find a function changed in the last commit. If the last commit only changed docs, use the most recent code change. Show one caller and the first test I should run. Link to the exact commit, files and lines. Flag anything you can’t verify.",
  },
  {
    id: "review", label: "Review a PR",
    code: "Use TreeDB to find the last merged pull request that touched this file. Link the original discussion and check whether the implementation still matches the decision.",
  },
  {
    id: "handoff", label: "Save a handoff",
    code: "Use TreeDB to save what we verified on this branch. Link the commit, functions and test, and record the next step. In the next session, check those links against HEAD before relying on the note.",
  },
];
