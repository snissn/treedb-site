import fs from "node:fs";
import { zipSync } from "fflate";
import { goOpen, keyReadme, keyZip, rangeZip, scanProgram } from "../src/data/go.mjs";
import { eventsProgram, eventsZip, indexProgram, indexZip } from "../src/data/collections.mjs";
import { parquetZip, snapshotZip } from "../src/data/snapshot.mjs";
import path from "node:path";
import { buildMarkdownPages, studioDefault, studioBrand, studioDarkBrand } from "./markdown.mjs";

const favicon = fs.readFileSync("public/favicon.svg", "utf8");
const emit = (name, content) => {
  const full = path.join("dist", name);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, { flag: "wx" });
};

// The standalone icon follows the OS. The theme switch can override it.
for (const [theme, disk, index] of [["light", studioBrand, 2], ["dark", studioDarkBrand, 3]]) {
  const branch = studioDefault.paper[index].split(" ")[3];
  const style = `<style>:root { --tdb-disk: ${disk}; --tdb-branch: ${branch}; }</style>`;
  emit(`favicon-${theme}.svg`, favicon.replace(/<style>[\s\S]*?<\/style>/, style));
}

for (const [name, content] of buildMarkdownPages()) emit(name, content);

// Package the exact examples shown in the workbenches. Key and range import
// the same packages. The JSON demo also needs the collections dependencies.
fs.mkdirSync("dist/examples", { recursive: true });
const packageExample = (zip, files) => {
  const name = path.basename(zip, ".zip");
  const entries = Object.fromEntries(Object.entries(files).map(([file, data]) => [`${name}/${file}`, data]));
  // ZIP timestamps are local wall-clock values. Keep the artifacts reproducible.
  emit(zip, zipSync(entries, { mtime: new Date(2026, 0, 1) }));
};
for (const [zip, source, deps] of [
  [keyZip, goOpen, "keys"],
  [rangeZip, scanProgram, "keys"],
  [eventsZip, eventsProgram, "collections"],
  [indexZip, indexProgram, "collections"],
]) {
  packageExample(zip, {
    ...(zip === keyZip ? { "README.md": Buffer.from(keyReadme) } : {}),
    "main.go": Buffer.from(source + "\n"),
    "go.mod": fs.readFileSync(`examples/${deps}/go.mod`),
    "go.sum": fs.readFileSync(`examples/${deps}/go.sum`),
  });
}

// These APIs postdate the release. Both run inside the pinned checkout.
for (const [zip, name] of [[snapshotZip, "snapshot"], [parquetZip, "parquet"]]) {
  packageExample(zip, {
    "checkout.sh": fs.readFileSync("examples/snapshot/checkout.sh"),
    "main.go": fs.readFileSync(`examples/${name}/main.go`),
    "README.md": fs.readFileSync(`examples/${name}/README.md`),
  });
}

// Keep the Worker stylesheet URL stable for all catalog components.
for (const name of ["benchmark", "table", "catalog"]) {
  fs.appendFileSync("dist/styles.css", "\n" + fs.readFileSync(`src/design/${name}.css`, "utf8"));
}

// Preserve the historical canonical spelling without rendering a second tree.
fs.mkdirSync("dist/pallette", { recursive: true });
emit("pallette/index.html", fs.readFileSync("dist/palette/index.html"));
