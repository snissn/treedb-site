// Use the current module until the standalone module cutover.
export const goInstall = "go get github.com/snissn/gomap/TreeDB@5e53002e2524";
export const goOpen = `package main

import (
    "log"

    treedb "github.com/snissn/gomap/TreeDB"
)

func main() {
    opts := treedb.OptionsFor(
        treedb.ProfileCommandWALDurable, "./data",
    )
    db, err := treedb.Open(opts)
    if err != nil {
        log.Fatal(err)
    }
    defer db.Close()
    log.Println("Opened ./data")
}`;
export const goQuickstart = [
  { id: "go-install", label: "1. Install", code: `go mod init example.com/demo\n${goInstall}` },
  { id: "go-open", label: "2. main.go", code: goOpen },
  { id: "go-run", label: "3. Run", code: "go run ." },
];
