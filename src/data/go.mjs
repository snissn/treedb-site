// Use the published module until the standalone module cutover.
export const goInstall = "go get github.com/snissn/gomap/TreeDB@v0.6.1";
export const goResult = "Honolulu";
export const goOpen = `package main

import (
    "fmt"

    treedb "github.com/snissn/gomap/TreeDB"
)

func main() {
    opts := treedb.OptionsFor(
        treedb.ProfileCommandWALDurable, "./data",
    )
    db, err := treedb.Open(opts)
    if err != nil {
        panic(err)
    }
    defer db.Close()

    key := []byte("city:hnl")
    if err := db.SetSync(key, []byte("${goResult}")); err != nil {
        panic(err)
    }

    value, err := db.Get(key)
    if err != nil {
        panic(err)
    }
    fmt.Println(string(value))
}`;

export const goQuickstart = [
  { id: "go-install", label: "1. Install", code: `go mod init example.com/demo\n${goInstall}` },
  { id: "go-open", label: "2. main.go", code: goOpen },
  { id: "go-run", label: "3. Run", code: "go run ." },
];

export const goPreview = [
  { label: "Key", code: 'key := []byte("city:hnl")' },
  { label: "Write", code: `db.SetSync(key, []byte("${goResult}"))` },
  { label: "Read", code: "value, err := db.Get(key)" },
  { label: "Output", code: goResult },
];
