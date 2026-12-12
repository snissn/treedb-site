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

export const parquetSource = "https://github.com/snissn/gomap/tree/5e53002e2524be63d3ab52de3ec3e25683503140/TreeDB";
export const examples = [
  {
    id: "doc-pq-sql", label: "SQL COPY", language: "sql",
    code: "COPY logs FROM '/data/otel/*.parquet' WITH (FORMAT parquet);",
    detail: "Create a matching logs table first. Change the path to your files. The default stops on errors.",
  },
  {
    id: "doc-pq-columns", label: "Selected fields", language: "sql",
    code: "COPY logs (_id, ts, service, body) FROM '/data/otel/*.parquet' WITH (FORMAT parquet, ON_ERROR ignore);",
    detail: "Use this instead of the first COPY to select four columns. ON_ERROR ignore can skip rows. Remove it if every row must load.",
  },
  {
    id: "doc-pq-go", label: "Go collection", language: "go",
    code: `res, err := col.IngestFiles(ctx, []string{"data/*.parquet"}, collections.IngestFilesOptions{
    Format:         collections.IngestFilesFormatParquet,
    ParquetColumns: []string{"_id", "ts", "service", "body"},
})`,
    detail: "Use an open collection and a context. ParquetColumns selects which fields to read. Check err before using res.",
  },
  {
    id: "doc-pq-split", label: "Object storage", language: "go",
    code: `manifest, err := objstore.BuildSplitSetFromParquet(ctx, backend, "otel_logs", []string{"data/*.parquet"}, objstore.ParquetSplitBuildOptions{
    NumSplits: 64,
    WithinSplitSortKeys: []objstore.ParquetSplitSortKey{
        {Column: "Timestamp", BucketDiv: 60e9},
        {Column: "ServiceName"},
        {Column: "Timestamp"},
    },
    TimestampColumn:    "Timestamp",
    TimestampBucketDiv: 60e9,
    PartitionColumn:    "ServiceName",
    TextIndexColumn:    "Body",
    ColdColumns:        []string{"LogAttributes", "ResourceAttributes"},
})`,
    detail: "Pass a configured storage backend and a context. This example uses OpenTelemetry fields and nanosecond timestamps. Check err before reading the manifest.",
  },
];
