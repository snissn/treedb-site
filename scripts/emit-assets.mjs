import fs from "node:fs";
import path from "node:path";
import { buildMarkdownPages, studioDefault, studioBrand, studioDarkBrand } from "./build.mjs";

const favicon = fs.readFileSync("public/favicon.svg", "utf8");
const emit = (name, content) => fs.writeFileSync(path.join("dist", name), content, { flag: "wx" });

// The standalone icon follows the OS. The theme switch can override it.
for (const [theme, disk, index] of [["light", studioBrand, 2], ["dark", studioDarkBrand, 3]]) {
  const branch = studioDefault.paper[index].split(" ")[3];
  const style = `<style>:root { --tdb-disk: ${disk}; --tdb-branch: ${branch}; }</style>`;
  emit(`favicon-${theme}.svg`, favicon.replace(/<style>[\s\S]*?<\/style>/, style));
}

for (const [name, content] of buildMarkdownPages()) emit(name, content);

// Keep the Worker stylesheet URL stable as each component moves into src/design.
fs.appendFileSync("dist/styles.css", "\n" + fs.readFileSync("src/design/benchmark.css", "utf8"));
