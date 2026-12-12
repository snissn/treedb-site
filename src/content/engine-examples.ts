import { goInstall } from "../data/go.mjs";

export const examples = [
  {
    "id": "eng-go",
    "buttonId": "tab-eng-go",
    "label": "Embedded Go",
    "code": goInstall
  },
  {
    "id": "eng-mongo",
    "buttonId": "tab-eng-mongo",
    "label": "Mongo Gateway",
    "code": "go build -o bin/treedb-mongo-gateway ./TreeDB/mongo_gateway/server.go\n./bin/treedb-mongo-gateway   -dir ./data-mongo   -profile command_wal_durable   -addr 127.0.0.1:27130"
  },
  {
    "id": "eng-native",
    "buttonId": "tab-eng-native",
    "label": "Native Wire",
    "code": "go build -o bin/treedb-native-server ./cmd/treedb-native-server\n./bin/treedb-native-server   -dir ./data-native   -profile command_wal_durable   -addr 127.0.0.1:17130"
  }
];
