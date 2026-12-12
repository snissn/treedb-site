import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { unzipSync } from "fflate";
import { eventsOutput, eventsSteps, eventsZip } from "../src/data/events.mjs";
import { goQuickstart, goVersion, keyZip, rangeZip, scanSteps } from "../src/data/go.mjs";

for (const [name, zip, steps, deps, page] of [
  ["treedb-key", keyZip, goQuickstart, "keys", "index"],
  ["treedb-range", rangeZip, scanSteps, "keys", "engine"],
  ["treedb-events", eventsZip, eventsSteps, "events", "analytics"],
]) {
  test(`${name} ships the displayed program with pinned dependencies`, () => {
    const files = unzipSync(readFileSync("dist" + zip));
    assert.deepEqual(Object.keys(files).sort(), ["go.mod", "go.sum", "main.go"].map(file => `${name}/${file}`));
    for (const file of ["go.mod", "go.sum"]) {
      assert.deepEqual(Buffer.from(files[`${name}/${file}`]), readFileSync(`examples/${deps}/${file}`));
    }
    assert.ok(readFileSync(`examples/${deps}/go.mod`, "utf8").includes("github.com/snissn/gomap " + goVersion + "\n"));
    assert.ok(steps[0].code.includes("github.com/snissn/gomap@" + goVersion));
    assert.equal(Buffer.from(files[`${name}/main.go`]).toString(), steps[1].code + "\n");
    const guide = readFileSync(`dist/${page}.md`, "utf8");
    assert.ok(guide.includes("https://treedb.dev" + zip));
    assert.ok(guide.includes(steps[1].code));
  });
}

test("the plain text guide includes the same JSON example and expected result", () => {
  const guide = readFileSync("dist/analytics.md", "utf8");
  for (const { code } of eventsSteps) assert.ok(guide.includes(code));
  assert.equal(eventsSteps[1].code, readFileSync("examples/events/main.go", "utf8").trimEnd());
  assert.ok(guide.includes(eventsOutput));
  assert.deepEqual(JSON.parse(eventsOutput.split("\n")[0]), {
    data: { commit: { collection: "post" } }, text: "Aloha",
  });
  assert.ok(eventsOutput.endsWith("map[like:1 post:2]\nRows scanned: 3\nWith stored counts: 0"));
  for (const route of ["index", "docs"]) {
    assert.ok(readFileSync(`dist/${route}.md`, "utf8").includes("https://treedb.dev/analytics#json-example"));
  }
});
