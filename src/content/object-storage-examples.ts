export const examples = [
  {
    "id": "obj-bucket",
    "buttonId": "tab-obj-bucket",
    "label": "S3 / R2 / HTTP Bucket",
    "code": "# Available in treedb-repo-mcp v0.16.0+:\ncurl -fsSL https://treedb.dev/install.sh | sh\n\n# Query a published code or PDF/doc TreeDB pack directly over S3, R2, Latitude.sh, or any HTTP Range host\ntreedb-repo-mcp mcp --pack https://my-bucket.s3.amazonaws.com/gomap/ --remote-range\ntreedb-repo-mcp mcp --pack https://my-bucket.s3.amazonaws.com/docs-pack/ --remote-range --profile=docs"
  },
  {
    "id": "obj-gh-release",
    "buttonId": "tab-obj-gh-release",
    "label": "GitHub Releases",
    "code": "# Available in treedb-repo-mcp v0.16.0+ with a release published via publish-remote-range: \"true\"\ncurl -fsSL https://treedb.dev/install.sh | sh\ntreedb-repo-mcp mcp --pack snissn/gomap@treedb-index-latest --remote-range"
  },
  {
    "id": "obj-gh-actions",
    "buttonId": "tab-obj-gh-actions",
    "label": "GitHub Actions CI",
    "code": "# .github/workflows/treedb-index.yml\n- name: Publish TreeDB remote-range pack\n  uses: snissn/treedb-repo-mcp@v0.16.0\n  with:\n    release-tag: treedb-index-latest\n    publish-remote-range: \"true\""
  }
];

export const example = "// 1. Hot tier: turnkey S3 Express One Zone (auto CreateSession + proactive refresh, zero SDK deps)\nexpress, err := objstore.NewS3ExpressBackend(objstore.S3ExpressConfig{\n    Bucket:          \"my-lakehouse--usw2-az1--x-s3\", // AZID \"usw2-az1\" auto-extracted\n    Region:          \"us-west-2\",\n    AccessKeyID:     os.Getenv(\"AWS_ACCESS_KEY_ID\"),\n    SecretAccessKey: os.Getenv(\"AWS_SECRET_ACCESS_KEY\"),\n}, httpClient, nil)\n\n// 2. Durable multi-AZ archive tier: standard S3 (zero-dep SigV4)\nstandard, err := objstore.NewS3SigV4Backend(\"https://my-archive.s3.us-west-2.amazonaws.com\", objstore.SigV4Config{\n    AccessKeyID:     os.Getenv(\"AWS_ACCESS_KEY_ID\"),\n    SecretAccessKey: os.Getenv(\"AWS_SECRET_ACCESS_KEY\"),\n    Region:          \"us-west-2\",\n    Service:         \"s3\",\n}, httpClient, nil)\n\n// 3. Publish O(delta) to Express, then asynchronously mirror missing immutable objects to Standard\n_, err = objstore.PublishIncrementalSnapshot(ctx, db, localDir, express, \"prod\", prevManifest, objstore.PublishOptions{})\n_, stats, err := objstore.MirrorSnapshot(ctx, express, standard, \"prod\", objstore.MirrorOptions{Concurrency: 8})\n// Initial 1.58 GiB mirror: 8.99s (176 MiB/s) · Repeat idempotent mirror: 96.2ms (0 objects / 0 B copied)";

export const example2 = "// Stream Parquet globs directly into immutable S3 ColumnSplit (T3CS) + TextV3 splits in O(R) bounded RAM\nmanifest, err := objstore.BuildSplitSetFromParquet(ctx, backend, \"otel_logs\", []string{\"data/*.parquet\"}, objstore.ParquetSplitBuildOptions{\n    NumSplits: 64,\n    WithinSplitSortKeys: []objstore.ParquetSplitSortKey{\n        {Column: \"Timestamp\", BucketDiv: 60e9},\n        {Column: \"ServiceName\"},\n        {Column: \"Timestamp\"},\n    },\n    TimestampColumn:    \"Timestamp\",\n    TimestampBucketDiv: 60e9,\n    PartitionColumn:    \"ServiceName\",\n    TextIndexColumn:    \"Body\",\n    ColdColumns:        []string{\"LogAttributes\", \"ResourceAttributes\"},\n})\n// Emits SHA-256 content-addressed cols.tcs + extra.tcs + text_v3.tca and publishes splitset.json atomically";
