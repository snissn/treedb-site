# Read a TreeDB snapshot over HTTP

Use Go 1.26, a recent Git and a POSIX shell. This example needs internet access
for source and dependencies. It serves the data on localhost and needs no cloud
credentials. The v0.6.1 release predates TreeDB/objstore.

Read checkout.sh and main.go. From this directory, run

```sh
sh checkout.sh &&
  go -C gomap run ../main.go
```

The script creates a new gomap directory at a fixed revision. It skips two
large documentation folders. To repeat the demo, run only the Go command.

Look for Honolulu twice. In the tested checkout, the cold reader made two HTTP
range requests and the second reader used two disk hits. These counts exclude
metadata requests. Each run starts with a fresh temporary database and cache
and removes them on exit. Delete the extracted project to remove the checkout.
