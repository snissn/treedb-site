import { findings } from "./workloads.mjs";
import { goResult } from "./go.mjs";

// Each index entry also supplies the detail panel and the text-only guide.
export const databaseCases = [
  {
    id: "embedded-kv", title: "Store application state",
    summary: "Write and read a key inside a Go process.",
    heading: "Keep state between runs",
    detail: `The Go example saves city:hnl in a local directory. Read it back and look for “${goResult}” in the terminal. The application opens the database directly and owns the data directory.`,
    primary: ["/#quickstart", "Run the Go example"],
    more: ["/benchmarks#raw-engine", "Compare read and write rates"],
  },
  {
    id: "document-db", title: "Index JSON or BSON documents",
    summary: "Look up a record by email as well as by ID.",
    heading: "Choose which fields to index",
    detail: "An index speeds up a lookup but adds work to each insert. For example, index email to find a customer without scanning every record. Check the gateway operations your client needs before migrating.",
    finding: findings.engine + " The comparison used one million documents and an age index in both databases.",
    primary: ["/benchmarks#core-engine", "Vary the index count"],
    more: ["/engine#eng-mongo", "Try the MongoDB gateway"],
  },
  {
    id: "column-store", title: "Analyze JSON events",
    summary: "Count events by type and keep the original documents.",
    heading: "Group a billion events by collection",
    detail: "Store a full event and keep the fields you group by in compressed columns. Frequent reads by ID may still favor a row layout.",
    finding: findings.clickhouse,
    primary: ["/analytics", "Choose a storage layout"],
    more: ["/benchmarks#json-analytics-1000m", "See the JSONBench run"],
  },
  {
    id: "remote-search", title: "Search a published index",
    summary: "Query public papers or HTTP standards over the network.",
    heading: "Search without downloading the whole index",
    detail: "Look up the If-Range header in a public index of internet standards. The first hit should point to RFC 9110, section 13.1.5. The client fetches blocks as needed, so cold queries depend on network latency.",
    primary: ["/object-storage#quickstart", "Try a public index"],
    more: ["/object-storage#live-aws-s3", "Compare cold and cached reads"],
  },
];

export const agentCases = [
  {
    id: "code-docs-mcp", title: "Trace a code change",
    summary: "Follow a changed function to a caller and a test.",
    heading: "Find the test to run first",
    detail: "Connect your agent to a local Git checkout. Ask it to cite the commit and line numbers so you can check each step. Use a commit SHA to keep the search on a specific revision.",
    primary: ["https://treedb.ai/", "See a real change"],
    more: ["https://treedb.ai/#setup", "Connect your agent"],
  },
  {
    id: "agent-memory", title: "Resume an agent session",
    summary: "Save a decision alongside the code that supports it.",
    heading: "Hand off a branch to the next session",
    detail: "Ask the agent to link a decision to a file or symbol. When the file changes, check the original evidence before relying on that memory again.",
    primary: ["https://treedb.ai/#try-handoff", "Try the handoff prompt"],
    more: ["https://treedb.ai/#multi-agent-coordination", "Coordinate several agents"],
  },
  {
    id: "enterprise-rag-pr-bot", title: "Build a retrieval or review tool",
    summary: "Run a customer lookup or a pull request review on sample data.",
    heading: "Run the customer and code review demos",
    detail: "Install the agent CLI first. With Git and Python 3 available, clone the examples once. Run either script from the repository root.",
    primary: ["/docs#install", "Install the CLI"],
    more: ["/object-storage#publish-pack", "Publish an index"],
  },
  {
    id: "llm-observability", title: "Inspect agent traces",
    summary: "Follow a single request across OpenTelemetry spans.",
    heading: "Find a slow step in an agent request",
    detail: "After registering a repository, configure local trace exporters and start the receiver. Restart the client, send a request and open the dashboard at http://127.0.0.1:7337/dashboard.",
    finding: findings.observability + " ClickHouse was faster on full scans of seven or thirty days.",
    primary: ["/benchmarks#llm-observability", "Compare trace queries"],
    more: ["/docs#dashboard", "Open the dashboard"],
  },
];
export const cases = [...databaseCases, ...agentCases];
/** @param {typeof cases} items */
export const asLinks = items => items.map(({ id, title, summary }) => ({ href: "#" + id, title, summary }));
