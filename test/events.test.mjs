import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { unzipSync } from "fflate";
import { eventsOutput, eventsSteps, eventsZip } from "../src/data/events.mjs";
import { goVersion } from "../src/data/go.mjs";

test("the JSON download contains just the example, pinned module and checksums", () => {
  const files = unzipSync(readFileSync("dist" + eventsZip));
  const names = ["go.mod", "go.sum", "main.go"];
  assert.deepEqual(Object.keys(files).sort(), names.map(name => "treedb-events/" + name));
  for (const name of names) {
    const bytes = Buffer.from(files["treedb-events/" + name]);
    assert.deepEqual(bytes, readFileSync("examples/events/" + name));
  }
  assert.ok(readFileSync("examples/events/go.mod", "utf8").includes("github.com/snissn/gomap " + goVersion + "\n"));
  assert.ok(eventsSteps[0].code.includes("github.com/snissn/gomap@" + goVersion));
  assert.equal(eventsSteps[1].code, readFileSync("examples/events/main.go", "utf8").trimEnd());
});

test("the plain text guide includes the same JSON example and expected result", () => {
  const guide = readFileSync("dist/analytics.md", "utf8");
  for (const { code } of eventsSteps) assert.ok(guide.includes(code));
  assert.ok(guide.includes("https://treedb.dev" + eventsZip));
  assert.ok(guide.includes(eventsOutput));
  assert.deepEqual(JSON.parse(eventsOutput.split("\n")[0]), {
    data: { commit: { collection: "post" } }, text: "Aloha",
  });
  assert.ok(eventsOutput.endsWith("map[like:1 post:2]\nRows scanned: 3\nWith stored counts: 0"));
  for (const route of ["index", "docs"]) {
    assert.ok(readFileSync(`dist/${route}.md`, "utf8").includes("https://treedb.dev/analytics#json-example"));
  }
});
