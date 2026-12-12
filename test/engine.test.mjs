import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { policies, mongoComparison, engineBuild, engineSource, engineHighlights, rawRates, count } from "../src/data/engine.mjs";

test("Sprint 36 pairs the same client path, index count and timing window", () => {
  assert.equal(engineBuild, "3534291fa");
  assert.match(engineSource, /7ff64ec04d88b8b98fff139831c12a6267900801\/docs\/benchmarks\/s36_/);
  assert.deepEqual(policies.map(p => [p.profile, p.mongo, p.sqlite]), [
    ["command_wal_durable", "w:1, j:true", "FULL"],
    ["command_wal_relaxed", "w:1", "NORMAL"],
    ["no_wal_fast", "w:1", "OFF"],
  ]);
  for (const [i, p] of policies.entries()) {
    assert.deepEqual(p.inserts.map(row => row[0]), [0, 1, 2, 4, 8, 16, 32]);
    assert.deepEqual(p.collections.map(row => row[0]), [0, 1, 2]);
    const [settled, foreground] = mongoComparison[i].views;
    for (const [j, [n, tree, mongo, treeSettled, mongoSettled]] of p.inserts.entries()) {
      assert.deepEqual(foreground.rows[j], { label: String(n), result: tree, baseline: mongo });
      assert.deepEqual(settled.rows[j], { label: String(n), result: treeSettled, baseline: mongoSettled });
    }
  }
  assert.deepEqual(policies[0].inserts[2], [2, 455115, 356864, 280287, 286135]);
  assert.deepEqual(policies[0].inserts.filter(([, , , a, b]) => a > b).map(([n]) => n), [4, 8, 16, 32]);
  assert.equal(rawRates.rows.length, 16);
  assert.deepEqual(rawRates.rows.find(([name]) => name === "Batch Write"),
    ["Batch Write", "4,367,057", "4,343,128", "8,054,377", "11,045,139"]);
  assert.deepEqual([engineHighlights.treeJSON, engineHighlights.sqliteJSON], ["948,767", "206,526"]);
});

test("HTML and machine-readable results keep the same evidence and scope", () => {
  const read = file => readFileSync("dist/" + file, "utf-8");
  for (const file of ["benchmarks/index.html", "benchmarks.md", "llms-full.txt"]) {
    const content = read(file);
    for (const { report, inserts, collections } of policies) {
      assert.ok(content.includes(report), file);
      for (const row of [...inserts, ...collections]) {
        for (const value of row.slice(1)) assert.ok(content.includes(count(value)), file + " " + value);
      }
    }
    for (const row of rawRates.rows) {
      for (const value of row) assert.ok(content.includes(value), file + " " + value);
    }
    assert.ok(content.includes("age_1") && content.includes("95–96%"), file);
    assert.doesNotMatch(content, /1,904,762|41\/42 foreground|105\/105 clean/);
  }
  for (const file of ["engine/index.html", "engine.md"]) {
    assert.ok(read(file).includes(engineHighlights.treeJSON) && read(file).includes(engineHighlights.sqliteJSON));
  }
  const row = read("benchmarks/index.html").split("Concurrent primary key reads")[1].split("</tr>")[0];
  assert.ok(row.includes("4.94M ops/s") && !row.includes("242,014"));
});

test("the range example includes the lower key and stops before the upper key", async () => {
  const { scanSteps, scanOutput, scanProgram } = await import("../src/data/go.mjs");
  const { examples, engineLinks } = await import("../src/content/engine-examples.ts");
  assert.equal(scanOutput, "city:hnl Honolulu\ncity:lih Lihue");
  assert.ok(scanProgram.includes('db.Iterator([]byte("city:hnl"), []byte("city:ogg"))'));
  assert.ok(scanProgram.includes("defer it.Close()") && scanProgram.includes("it.Error()"));
  assert.equal(examples[1].id, "eng-mongo");
  assert.equal(examples[2].id, "eng-native");
  for (const path of ["engine/index.html", "engine.md"]) {
    const text = readFileSync("dist/" + path, "utf8").replaceAll("&quot;", '"')
      .replaceAll("&lt;", "<").replaceAll("&gt;", ">");
    for (const { code } of [...scanSteps, ...examples]) assert.ok(text.includes(code), path + " " + code);
    assert.ok(text.includes(scanOutput));
    assert.ok(text.includes(engineLinks.gateway));
    assert.ok(text.includes("directConnection=true"));
  }
});
