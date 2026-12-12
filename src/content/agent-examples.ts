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

// Preserve published tab links while giving the prompts a single order across the site.
export const investigate = {
  id: "callers", label: "1. Trace",
  code: "Use TreeDB to trace this bug report at HEAD. Ask for the issue ID and report if missing. Find the likely file and function. Cite the commit and lines, separate evidence from guesses and leave the code unchanged.",
};
export const handoff = {
  id: "handoff", label: "2. Save",
  code: "Save a short TreeDB memory_handoff for this repo and branch. Use the issue ID as the namespace. Include the commit, verified findings, linked paths and one open question. Leave out secrets. Confirm the saved issue ID.",
};
export const resume = {
  id: "review", label: "3. Resume",
  code: "Ask for the issue ID and report if missing. Use TreeDB memory_pack for this repo and branch with the issue ID as the namespace. If no matching note exists, stop and tell me. Check the cited lines at HEAD. Name the file, function and next check. Flag anything that changed.",
};
export const prompts = [investigate, handoff, resume];
