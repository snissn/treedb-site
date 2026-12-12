export { cliInstall as packInstall } from "../data/setup.ts";

export const publicPacks = [
  {
    id: "obj-gh-release", buttonId: "tab-obj-gh-release", label: "HTTP standards",
    code: 'treedb-repo-mcp query \\\n  --remote-range --top-k 1 \\\n  --pack snissn/treedb-repo-mcp@treedb-pack-ietf-rfcs \\\n  "If-Range"',
    result: "RFC 9110, section 13.1.5 (If-Range)",
    href: "https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.5",
  },
  {
    id: "obj-papers", label: "Research papers",
    code: 'treedb-repo-mcp query \\\n  --remote-range --top-k 1 \\\n  --pack snissn/treedb-repo-mcp@treedb-pack-arxiv-classics \\\n  "scaled dot-product attention"',
    result: "Attention Is All You Need, page 4, section 3.2.1",
    href: "https://arxiv.org/pdf/1706.03762#page=4",
  },
];

export const templates = [
  {
    id: "obj-bucket", buttonId: "tab-obj-bucket", label: "Code",
    code: "treedb-repo-mcp mcp --remote-range \\\n  --pack https://example.org/code-pack/",
  },
  {
    id: "obj-docs", label: "Documents",
    code: "treedb-repo-mcp mcp --remote-range \\\n  --pack https://example.org/docs-pack/ \\\n  --profile=docs",
  },
  {
    id: "obj-gh-actions", buttonId: "tab-obj-gh-actions", label: "GitHub Actions",
    code: `- name: Publish a TreeDB pack
  uses: snissn/treedb-repo-mcp@06f59ff220af8b3b74833011c345cb00f8237297 # v0.18.1
  with:
    release-tag: treedb-index-latest
    publish-remote-range: "true"`,
  },
];

export const mirrorExample = `func mirrorCities(ctx context.Context, client *http.Client,
	region, directoryBucket, archiveBucket string,
) (objstore.MirrorStats, error) {
	key := os.Getenv("AWS_ACCESS_KEY_ID")
	secret := os.Getenv("AWS_SECRET_ACCESS_KEY")
	token := os.Getenv("AWS_SESSION_TOKEN")

	src, err := objstore.NewS3ExpressBackend(objstore.S3ExpressConfig{
		Bucket:          directoryBucket,
		SessionMode:     "ReadOnly",
		Region:          region,
		AccessKeyID:     key,
		SecretAccessKey: secret,
		SessionToken:    token,
	}, client, nil)
	if err != nil {
		return objstore.MirrorStats{}, err
	}

	archiveURL := "https://" + archiveBucket + ".s3." + region + ".amazonaws.com"
	dst, err := objstore.NewS3SigV4Backend(archiveURL, objstore.SigV4Config{
		Region:          region,
		Service:         "s3",
		AccessKeyID:     key,
		SecretAccessKey: secret,
		SessionToken:    token,
	}, client, nil)
	if err != nil {
		return objstore.MirrorStats{}, err
	}

	_, stats, err := objstore.MirrorSnapshot(ctx, src, dst, "cities",
		objstore.MirrorOptions{VerifyDestination: true})
	return stats, err
}`;

export const parquetExample = "// Stream Parquet globs directly into immutable S3 ColumnSplit (T3CS) + TextV3 splits in O(R) bounded RAM\nmanifest, err := objstore.BuildSplitSetFromParquet(ctx, backend, \"otel_logs\", []string{\"data/*.parquet\"}, objstore.ParquetSplitBuildOptions{\n    NumSplits: 64,\n    WithinSplitSortKeys: []objstore.ParquetSplitSortKey{\n        {Column: \"Timestamp\", BucketDiv: 60e9},\n        {Column: \"ServiceName\"},\n        {Column: \"Timestamp\"},\n    },\n    TimestampColumn:    \"Timestamp\",\n    TimestampBucketDiv: 60e9,\n    PartitionColumn:    \"ServiceName\",\n    TextIndexColumn:    \"Body\",\n    ColdColumns:        []string{\"LogAttributes\", \"ResourceAttributes\"},\n})\n// Emits SHA-256 content-addressed cols.tcs + extra.tcs + text_v3.tca and publishes splitset.json atomically";
