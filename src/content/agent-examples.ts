import { codeReviewConfig, codeReviewPrompt, traceCommand } from "./use-cases-examples.ts";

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

export const investigate = {
  id: "search", label: "Search",
  code: 'Use TreeDB search_code, find_symbol and code_graph pinned to ref="HEAD" to trace this issue. Cite exact commit and line numbers, separate verified code from guesses and leave files unchanged.',
};
export const handoff = {
  id: "handoff", label: "Memory",
  code: "Using the default MCP profile (memory_handoff is excluded from read-only --profile=review), save a TreeDB memory_handoff for this repo and branch with the commit SHA, verified findings, linked paths and next step. In a new chat, call memory_pack and verify every cited line at HEAD before editing.",
};
export const reviewPR = {
  id: "review", label: "PR Review",
  code: codeReviewPrompt,
};
export const autoReviewDaemon = {
  id: "daemon", label: "Auto-Review",
  code: codeReviewConfig,
};
export const traceWorkflow = {
  id: "traces", label: "Traces",
  code: traceCommand + "\n# Then ask your agent to call search_traces / get_trace for the slowest span.",
};
export const resume = {
  id: "resume", label: "Resume with memory_pack",
  code: "Call TreeDB memory_pack for this repo and branch. Check every linked_path at HEAD and flag any stale_code_warning before making changes.",
};

export const prompts = [investigate, handoff, reviewPR, autoReviewDaemon, traceWorkflow];
