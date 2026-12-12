import { snapshotRevision } from "../data/snapshot.mjs";
import { parquetExample } from "./object-storage-examples.ts";
import { syncRegistry } from "../data/setup.ts";

export const addRepo = [
  'treedb-repo-mcp repo add "$(pwd)" --no-github',
  syncRegistry,
  "treedb-repo-mcp repos status",
].join("\n");

export const dashboards = [
  {
    id: "dash-repos", label: "Repositories",
    code: "treedb-repo-mcp daemon --config ~/.config/treedb-mcp/repos.toml --http 127.0.0.1:7337",
    url: "http://127.0.0.1:7337/dashboard",
  },
  {
    id: "dash-memory", label: "Memory only",
    code: "treedb-repo-mcp memory-serve --http 127.0.0.1:7338",
    url: "http://127.0.0.1:7338/dashboard",
  },
];

export const okfSource = "https://github.com/snissn/treedb-repo-mcp/commit/745a9bcc7cc84fff2991b2156f7ad3148b00e9f4";
const corpus = "--dir /path/to/okf-bundle --data-dir ~/.local/share/treedb-okf";
export const indexFolder = `treedb-repo-mcp sync ${corpus}`;
export const serveFolder = `treedb-repo-mcp mcp ${corpus} --profile=docs`;

export const sourceRequirements = "Use Go 1.26, a recent version of Git and a POSIX shell.";
export const exampleSource = `https://github.com/snissn/gomap/tree/${snapshotRevision}/TreeDB`;
export const parquetOutput = `SQL rows: 3
Selected rows: 3
Collection rows: 3`;

export const examples = [
  {
    id: "doc-pq-sql", label: "All fields", language: "sql",
    code: `CREATE TABLE logs (
    _id TEXT PRIMARY KEY,
    ts BIGINT NOT NULL,
    service TEXT NOT NULL,
    body TEXT NOT NULL
) ENGINE = row;

COPY logs FROM 'data/*.parquet' WITH (FORMAT parquet);
SELECT COUNT(*) FROM logs;`,
    detail: "The sample file has four columns and three records. Change the schema and path to match your data. COPY stops on errors by default.",
  },
  {
    id: "doc-pq-columns", label: "Pick fields", language: "sql",
    code: `CREATE TABLE selected (
    _id TEXT PRIMARY KEY,
    ts BIGINT NOT NULL,
    service TEXT NOT NULL
) ENGINE = row;

COPY selected (_id, ts, service)
FROM 'data/*.parquet' WITH (FORMAT parquet);
SELECT COUNT(*) FROM selected;`,
    detail: "Keep the ID, timestamp and service. Expect three rows with no message body. Adding ON_ERROR ignore can skip records.",
  },
  {
    id: "doc-pq-setup", label: "SQL setup", language: "go",
    code: `conn := tdsql.NewConnector(manager,
	tdsql.WithAllowCopyFromFile(true),
	tdsql.WithCopyFromRoots([]string{root}),
)`,
    detail: "Import database/sql and alias github.com/snissn/gomap/TreeDB/sql as tdsql. Use an open collection manager and set root to the absolute path of a trusted input folder. Call sql.OpenDB(conn) and close both when done.",
  },
  {
    id: "doc-pq-go", label: "Go collection", language: "go",
    code: `func importLogs(ctx context.Context, col *collections.Collection) (collections.IngestFilesResult, error) {
	return col.IngestFiles(ctx, []string{"data/*.parquet"}, collections.IngestFilesOptions{
		Format:         collections.IngestFilesFormatParquet,
		ParquetColumns: []string{"_id", "ts", "service", "body"},
	})
}`,
    detail: "Pass an open collection and a context. Check the error before reading RowsInserted. ParquetColumns selects which fields to read.",
  },
  {
    id: "doc-pq-split", label: "Object storage", language: "go",
    code: parquetExample,
    detail: "This separate example uses OpenTelemetry logs with nanosecond timestamps. Pass a writable backend and check the error before reading manifest.TotalRows.",
  },
];
