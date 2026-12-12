export const snapshotZip = "/examples/treedb-snapshot.zip";
export const parquetZip = "/examples/treedb-parquet.zip";
export const snapshotRevision = "7ff64ec04d88b8b98fff139831c12a6267900801";
export const snapshotPackage = `https://github.com/snissn/gomap/tree/${snapshotRevision}/TreeDB/objstore`;
export const snapshotRun = "go -C gomap run ../main.go";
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
