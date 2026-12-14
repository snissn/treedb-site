export const snapshotZip = "/examples/treedb-snapshot.zip";
export const parquetZip = "/examples/treedb-parquet.zip";
export const snapshotRevision = "f7772ee3c129e240c77c9b823b5bae6045ca6ceb";
export const snapshotPackage = `https://github.com/tree-db/treedb/tree/${snapshotRevision}/objstore`;
export const snapshotRun = "go -C treedb run ../main.go";
export const snapshotSetup = `sh checkout.sh &&
  ${snapshotRun}`;
export const snapshotCopies = [
  { label: "Mirror", code: "3 copied, 0 skipped", detail: "TreeDB copies the data and metadata to an empty folder." },
  { label: "Repeat", code: "0 copied, 3 skipped", detail: "All three files match their hashes. TreeDB reuses them." },
];
export const snapshotReads = [
  { label: "Cold", code: "2 range requests · 0 disk hits", detail: "The reader fetches data blocks over HTTP and saves them to disk." },
  { label: "Reopen", code: "0 range requests · 2 disk hits", detail: "A new reader finds both blocks in the same disk cache." },
];
