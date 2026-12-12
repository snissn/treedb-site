import { goModule, goPackage, goVersion } from "./go-package.ts";

export const keyZip = "/examples/treedb-key.zip";
export const rangeZip = "/examples/treedb-range.zip";
// Pin the module before saving main.go. Tidy then resolves its imports.
export const goInstall = `go get \\
  ${goModule}@${goVersion}`;
export const goAdd = `go get ${goPackage}@${goVersion}`;
export const runKeyZip = "cd treedb-key\ngo run .";
export const goKey = "city:hnl";
export const goResult = "Honolulu";
export const keyReadme = `# Save a city and read it back with TreeDB

Open a terminal in this folder, next to main.go. With Go 1.26 installed, run

\`\`\`sh
go run .
\`\`\`

Go downloads dependencies on the first run. The program prints ${goResult}.
TreeDB saves the city under ${goKey} in ./data and reads it back.
Running the program again reopens the database and writes the same value.

Use this example in its own folder. To add TreeDB to your app, follow
https://treedb.dev/docs#add-to-project
`;

const program = (body) => `package main

import (
    "fmt"

    treedb "${goPackage}"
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

${body}
}`;

export const goOpen = program(`    key := []byte("${goKey}")
    if err := db.SetSync(key, []byte("${goResult}")); err != nil {
        panic(err)
    }

    value, err := db.Get(key)
    if err != nil {
        panic(err)
    }
    fmt.Println(string(value))`);

export const goQuickstart = [
  { id: "go-install", label: "1. Install", code: `go mod init example.com/demo\n${goInstall}` },
  { id: "go-open", label: "2. main.go", code: goOpen, language: "go" },
  { id: "go-run", label: "3. Run", code: "go mod tidy\ngo run ." },
];

export const goPreview = [
  { label: "Key", code: `key := []byte("${goKey}")` },
  { label: "Write", code: `db.SetSync(key, []byte("${goResult}"))` },
  { label: "Read", code: "value, err := db.Get(key)" },
  { label: "Output", code: goResult },
];

const cities = [
  ["ogg", "Kahului"],
  ["hnl", goResult],
  ["lih", "Lihue"],
];
const start = goKey;
const end = "city:ogg";
const rows = cities.map(([id, city]) => [`city:${id}`, city]);
const selected = rows.filter(([key]) => key >= start && key < end).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
export const scanOutput = selected.map(([key, value]) => `${key} ${value}`).join("\n");
export const scanPreview = [
  { label: "Write", code: rows.map(([key]) => key).join(", "), detail: "Insert three airport codes in any order." },
  { label: "Get", code: `${start} → ${goResult}`, detail: "Look up a single key." },
  { label: "Scan", code: `[${start}, ${end})`, detail: `Include ${start}. Stop before ${end}.` },
  { label: "Result", code: selected.map(([, city]) => city).join(", ") },
];
export const scanProgram = program(`    cities := map[string]string{
${rows.map(([key, city]) => `        "${key}": "${city}",`).join("\n")}
    }
    for key, city := range cities {
        if err := db.SetSync([]byte(key), []byte(city)); err != nil {
            panic(err)
        }
    }

    it, err := db.Iterator([]byte("${start}"), []byte("${end}"))
    if err != nil {
        panic(err)
    }
    defer it.Close()
    for ; it.Valid(); it.Next() {
        fmt.Printf("%s %s\\n", it.Key(), it.Value())
    }
    if err := it.Error(); err != nil {
        panic(err)
    }`);

export const scanSteps = [
  { ...goQuickstart[0], id: "scan-install" },
  { id: "scan-example", label: "2. main.go", code: scanProgram, language: "go" },
  { ...goQuickstart[2], id: "scan-run" },
];
