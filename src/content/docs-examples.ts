export const doc_install_cmd = "curl -fsSL https://treedb.dev/install.sh | sh\ntreedb-repo-mcp setup\ntreedb-repo-mcp repo add \"$(pwd)\"\ntreedb-repo-mcp sync";

export const doc_multirepo_cmd = "treedb-repo-mcp repo add ~/dev/project-a\ntreedb-repo-mcp repo add ~/dev/project-b --no-github\ntreedb-repo-mcp repos status\ntreedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml\ntreedb-repo-mcp daemon --config ~/.config/treedb-mcp/repos.toml --http 127.0.0.1:7337";

export const doc_dash_cmd = "# Persist local web UI on http://127.0.0.1:7337/dashboard:\ntreedb-repo-mcp repo add \"$(pwd)\" --http 127.0.0.1:7337\n\n# Or run standalone memory + coordination server:\ntreedb-repo-mcp memory-serve --http 127.0.0.1:7338";

export const doc_pi_cmd = "pi install npm:@snissn/pi-treedb";

export const doc_go_cmd = "opts := treedb.OptionsFor(treedb.ProfileCommandWALDurable, \"./data\")\ndb, err := treedb.Open(opts)\nif err != nil {\n\tlog.Fatal(err)\n}\ndefer db.Close()";

export const doc_okf_cmd = "# Index a local OKF v0.3 bundle folder (built from snissn/treedb-repo-mcp main):\ntreedb-repo-mcp sync --dir /path/to/okf-bundle --data-dir ~/.local/share/treedb-okf\ntreedb-repo-mcp mcp --dir /path/to/okf-bundle --data-dir ~/.local/share/treedb-okf --profile=docs\n\n# Example MCP search queries (zero extra schema params):\n#   search(query=\"okf:type=Metric okf:fresh revenue\")\n#   search(query=\"okf:trust=attested okf:bundle=.\")\n#   doc_graph(mode=\"okf\", path=\".\")";

export const examples = [
  {
    "id": "doc-pq-go",
    "buttonId": "tab-doc-pq-go",
    "label": "Go IngestFiles",
    "code": "// Pure-Go (CGO_ENABLED=0) parallel row-group Parquet ingest with leaf-level column projection\nres, err := col.IngestFiles(ctx, []string{\"data/*.parquet\"}, collections.IngestFilesOptions{\n\tFormat:         collections.IngestFilesFormatParquet, // optional: auto-detected for *.parquet\n\tParquetColumns: []string{\"_id\", \"ts\", \"service\", \"body\"},\n})\n// Measured (host111): 1.33M rows/s durable ENGINE=row (1.40M peak, -95.3% allocs, -42% vs Parquet); 266k-322k rows/s mixed OTel (-39% vs Parquet)"
  },
  {
    "id": "doc-pq-sql",
    "buttonId": "tab-doc-pq-sql",
    "label": "SQL COPY",
    "code": "-- Direct Parquet glob ingest via TreeDB/sql (auto-detects .parquet or explicit FORMAT parquet)\nCOPY logs FROM '/data/otel/*.parquet' WITH (FORMAT parquet);\n\n-- Explicit column projection + resilient ingest\nCOPY logs (_id, ts, service, body) FROM '/data/otel/*.parquet' WITH (FORMAT parquet, ON_ERROR ignore);"
  },
  {
    "id": "doc-pq-split",
    "buttonId": "tab-doc-pq-split",
    "label": "S3 BuildSplitSetFromParquet",
    "code": "// Single-pass O(R) bounded-RAM streaming builder (peak producer FDs = 1) -> cols.tcs + extra.tcs + text_v3.tca\nmanifest, err := objstore.BuildSplitSetFromParquet(ctx, backend, \"otel_logs\", []string{\"data/*.parquet\"}, objstore.ParquetSplitBuildOptions{\n\tNumSplits: 64,\n\tWithinSplitSortKeys: []objstore.ParquetSplitSortKey{\n\t\t{Column: \"Timestamp\", BucketDiv: 60e9},\n\t\t{Column: \"ServiceName\"},\n\t\t{Column: \"Timestamp\"},\n\t},\n\tTimestampColumn:    \"Timestamp\",\n\tTimestampBucketDiv: 60e9,\n\tPartitionColumn:    \"ServiceName\",\n\tTextIndexColumn:    \"Body\",\n\tColdColumns:        []string{\"LogAttributes\", \"ResourceAttributes\"},\n})\n// Measured (host111, 16-col OTel Parquet -> 4 sorted splits + TextV3 + splitset.json): 361,330 rows/s"
  }
];
