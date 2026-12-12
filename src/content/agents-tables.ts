import type { TableData } from '../data/table';

export const tables = [
  {
    caption: "Embedded /dashboard · Active Agent Fleet & Leases",
    variant: "dashboard",
    stickyFirst: true,
    columns: ["Agent & Lease", "Goal", "Repos", "Owned Paths", "Non-Overlap"],
    rows: [
      [[["strong", [["code", "agent-engine"]]], ["br"], ["status", "heartbeat 14s ago"]], "Add slotted field-patch fast path & unit benchmarks", [["code", "snissn/gomap"]], [["code", "TreeDB/collections/patch*"]], ["Peer-confirmed disjoint from ", ["code", "TreeDB/sql/**"], " & ", ["code", "TreeDB/mongo_gateway/**"]]],
      [[["strong", [["code", "agent-mcp"]]], ["br"], ["status", "heartbeat 22s ago"]], "Wire ontology grounding & PR blast-radius kit", [["code", "snissn/treedb-repo-mcp"]], [["code", "examples/pr-review-bot/**"], ", ", ["code", "internal/ontology/**"]], ["Peer-confirmed disjoint from ", ["code", "internal/dashboard/**"]]],
      [[["strong", [["code", "agent-site"]]], ["br"], ["status", "heartbeat 8s ago"]], "Publish 6-workload showcase & coordination docs", [["code", "snissn/treedb-site"]], [["code", "scripts/build.mjs"], ", ", ["code", "public/llms.txt"]], "Isolated worktree; zero overlap with backend repos"],
    ],
  },
] satisfies TableData[];
