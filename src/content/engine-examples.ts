import { goAdd } from "../data/go.mjs";

const source = "https://github.com/snissn/gomap/tree/5e53002e2524be63d3ab52de3ec3e25683503140";
export const engineLinks = {
  source,
  architecture: source + "/TreeDB/docs/spec/architecture.md",
  gateway: source + "/TreeDB/mongo_gateway/COMPATIBILITY.md",
  native: source + "/cmd/treedb-native-server",
  collections: source + "/TreeDB/docs/guides/collections-quickstart.md",
  hybrid: source + "/TreeDB/docs/guides/hybrid-search.md",
};

export const examples = [
  { id: "eng-go", label: "Embedded Go", code: goAdd },
  {
    id: "eng-mongo", label: "1. Mongo Adapter",
    code: `GOWORK=off go run ./TreeDB/mongo_gateway/server.go \\
  -dir ./data-mongo -profile command_wal_durable \\
  -addr 127.0.0.1:27130 -document-format bson`,
  },
  {
    id: "eng-native", label: "2. Native Client",
    code: `GOWORK=off go run ./cmd/treedb-native-server \\
  -dir ./data-native -profile command_wal_durable \\
  -addr 127.0.0.1:17130`,
  },
];
