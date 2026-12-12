import { example } from "./agents.mjs";
import { findings } from "./workloads.mjs";
import { goKey, goResult } from "./go.mjs";
import { atlasSearch } from "./atlas.mjs";

// The task list and the text-only guide use the same examples and destinations.
export const starters = [
  ["/#browser-demo", "Try in browser"],
  ["/#quickstart", "Run in Go"],
  ["https://treedb.ai/#trace-title", "Trace a bug with an agent"],
];
export const firstTask = `Save “${goResult}” under ${goKey}, then read it back. Use your browser or run the example with Go 1.26.`;

export const databaseCases = [
  {
    id: "embedded-kv", title: "Store application state",
    summary: `Save a city on disk and read back “${goResult}”.`,
    primary: ["/#quickstart", "Write a key in Go"],
    detail: "The application opens the database directly. Use a key for one city or scan a range of keys to list several cities in order. The range example returns Honolulu and Lihue.",
    links: [["/engine#range-scan", "Scan a range in Go"], ["/benchmarks#raw-engine", "Compare read and write rates"]],
  },
  {
    id: "column-store", title: "Analyze JSON events",
    summary: "Read a post by ID and count two posts and one like.",
    primary: ["/analytics#json-example", "Count events in Go"],
    detail: "Keep full events and store selected fields in compressed columns. The example counts events twice. The first query scans three rows. The second reads stored counts and scans none.",
    links: [["#json-results", "Compare five queries on Bluesky data"], ["/analytics#layouts", "Choose a storage layout"], ["/benchmarks#json-analytics-1000m", "Read the JSONBench report"]],
  },
  {
    id: "remote-search", title: "Search a published index",
    summary: "Find “quantum group” in math papers and Lean code.",
    primary: [atlasSearch, "Search in your browser"],
    detail: "The browser fetches index blocks from object storage as needed. Try a single 128 KiB read to see what the server returns. For a CLI example, look up If-Range in the HTTP standards index. The first hit points to RFC 9110, section 13.1.5.",
    links: [["/object-storage#range-example", "Fetch one block"], ["/object-storage#quickstart", "Search HTTP standards"], ["/object-storage#go-snapshot", "Read a snapshot in Go"]],
  },
  {
    id: "document-db", title: "Index JSON or BSON documents",
    summary: "Find a customer by email and reject duplicate addresses.",
    primary: ["/engine#index-example", "Try an email index in Go"],
    detail: "Your app knows Ada’s email. The index returns her customer ID, which you use to read her profile. Each new account also updates that index. Compare insert rates as you add more indexes.",
    finding: findings.engine + " Each database loaded one million documents with an age index.",
    links: [["/benchmarks#core-engine", "Compare insert rates"], ["/engine#eng-mongo", "Try the MongoDB gateway"]],
  },
];

export const agentCases = [
  {
    id: "code-docs-mcp", title: "Trace a bug with a coding agent",
    summary: "Follow a false warning in Pylint to the function in variables.py.",
    primary: ["https://treedb.ai/#trace-title", "Follow the Pylint report"],
    detail: example.answer + " Try the first step with your own issue ID and report.",
    links: [["https://treedb.ai/#setup", "Connect your agent"], ["#agent-memory", "Save for the next session"], ["/benchmarks#agent-results", "See the Pylint result"]],
  },
  {
    id: "agent-memory", title: "Resume the investigation",
    summary: "Carry the evidence into a fresh chat.",
    primary: ["https://treedb.ai/#how-it-works", "Try the three prompts"],
    detail: "Save the findings in the first chat. Start a new chat in the same repo and branch, then send the same issue ID and report with the last prompt. Check the cited lines before you edit.",
    links: [["#code-docs-mcp", "Start with a bug report"], ["https://treedb.ai/#multi-agent-coordination", "Coordinate several agents"]],
  },
  {
    id: "enterprise-rag-pr-bot", title: "Look up a customer or review a PR",
    summary: "Match two aliases or flag outdated pricing code.",
    primary: ["/docs#install", "Install the CLI"],
    detail: "Install the agent CLI first. With Git and Python 3 available, clone the examples once. Run either script from the repository root.",
    links: [["/object-storage#publish-pack", "Publish an index"]],
  },
  {
    id: "llm-observability", title: "Inspect agent traces",
    summary: "Find the slowest step in a single request.",
    primary: ["/docs#dashboard", "Set up the dashboard"],
    detail: "After registering a repository, configure local trace exporters and start the receiver. Restart the client, send a request and open the dashboard at http://127.0.0.1:7337/dashboard.",
    finding: findings.observability + " ClickHouse was faster on full scans of seven or thirty days.",
    links: [["/benchmarks#llm-observability", "Compare trace queries"]],
  },
];
export const cases = [...databaseCases, ...agentCases];
