# Read a TreeDB snapshot over HTTP

Use Go 1.26, a recent Git and a POSIX shell. This example needs internet access
for source and dependencies. It serves the data on localhost and needs no cloud
credentials. It uses `treedb.dev/objstore` from `v0.1.1`.

Read checkout.sh and main.go. From this directory, run

```sh
sh checkout.sh &&
  go -C treedb run ../main.go
```

The script creates a new treedb directory at the pinned v0.1.1 revision. To repeat the demo, run only the Go command.

The program publishes a snapshot and copies it to a second folder. Look for
`3 copied, 0 skipped`, then `0 copied, 3 skipped`. The second pass reads the
files to verify their hashes. Both passes write manifests separately.

The server reads only from the copy. Look for Honolulu twice. In the tested
checkout, the cold reader made two HTTP range requests and the second reader
used two disk hits. These counts exclude manifest and metadata requests.

Each run removes the temporary database, both snapshots and the disk cache on
exit. Delete the extracted project to remove the checkout.
