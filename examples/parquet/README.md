# Import three log records from Parquet

Use Go 1.26, a recent Git and a POSIX shell. This example needs internet
access for source and dependencies. It generates its own Parquet file in
a temporary directory. No cloud credentials or existing database required.

Review checkout.sh and main.go. From this directory, run

```sh
sh checkout.sh &&
  go -C gomap run ../main.go
```

The script creates a new gomap directory at a fixed revision. It skips two
large documentation folders. To repeat the example, run only the Go command.

Expect three rows from each import.

```text
SQL rows: 3
Selected rows: 3
Collection rows: 3
```

The first SQL table keeps all four columns. The second leaves out the message
body. The last import uses a Go collection. SQL file access is off by default.
The demo enables it only for the temporary input folder.

The program removes the temporary files on exit. Delete the extracted project
to remove its checkout.
