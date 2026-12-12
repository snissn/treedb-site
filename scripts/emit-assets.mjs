import fs from "node:fs";
import { zipSync } from "fflate";
import { goOpen, keyZip, rangeZip, scanProgram } from "../src/data/go.mjs";
import { eventsProgram, eventsZip } from "../src/data/events.mjs";
import path from "node:path";
import { buildMarkdownPages, studioDefault, studioBrand, studioDarkBrand } from "./markdown.mjs";

const favicon = fs.readFileSync("public/favicon.svg", "utf8");
const emit = (name, content) => fs.writeFileSync(path.join("dist", name), content, { flag: "wx" });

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
for (const [zip, source, deps] of [
  [keyZip, goOpen, "keys"],
  [rangeZip, scanProgram, "keys"],
  [eventsZip, eventsProgram, "events"],
]) {
  const name = path.basename(zip, ".zip");
  const files = {
    [`${name}/main.go`]: Buffer.from(source + "\n"),
    [`${name}/go.mod`]: fs.readFileSync(`examples/${deps}/go.mod`),
    [`${name}/go.sum`]: fs.readFileSync(`examples/${deps}/go.sum`),
  };
  // ZIP timestamps are local wall-clock values. Keep the artifacts reproducible.
  emit(zip, zipSync(files, { mtime: new Date(2026, 0, 1) }));
}

// Keep the Worker stylesheet URL stable for all catalog components.
for (const name of ["benchmark", "table", "catalog"]) {
  fs.appendFileSync("dist/styles.css", "\n" + fs.readFileSync(`src/design/${name}.css`, "utf8"));
}

// Preserve the historical canonical spelling without rendering a second tree.
fs.mkdirSync("dist/pallette", { recursive: true });
emit("pallette/index.html", fs.readFileSync("dist/palette/index.html"));
