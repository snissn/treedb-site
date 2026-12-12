import fs from "node:fs";
import { zipSync } from "fflate";
import { eventsZip } from "../src/data/events.mjs";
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

// Ship the same source shown by the workbench with its module checksums.
// Use a fixed local date because ZIP timestamps are local wall-clock values.
const events = Object.fromEntries(["main.go", "go.mod", "go.sum"].map(name => [
  `treedb-events/${name}`, fs.readFileSync(`examples/events/${name}`),
]));
fs.mkdirSync("dist/examples", { recursive: true });
emit(eventsZip, zipSync(events, { mtime: new Date(2026, 0, 1) }));

// Keep the Worker stylesheet URL stable for all catalog components.
for (const name of ["benchmark", "table", "catalog"]) {
  fs.appendFileSync("dist/styles.css", "\n" + fs.readFileSync(`src/design/${name}.css`, "utf8"));
}

// Preserve the historical canonical spelling without rendering a second tree.
fs.mkdirSync("dist/pallette", { recursive: true });
emit("pallette/index.html", fs.readFileSync("dist/palette/index.html"));
