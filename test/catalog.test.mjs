import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalog, sample } from "../src/design/catalog.ts";

const html = readFileSync("dist/palette/index.html", "utf8");
test("Studio renders all public catalog variants and unique fragment destinations", () => {
  const examples = new Set([...html.matchAll(/ data-ui="([^"]+)"/g)].map(m => m[1]));
  const expected = Object.entries(catalog).flatMap(([name, variants]) => variants.map(v => sample(name, v)));
  assert.deepEqual(examples, new Set(expected));
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  assert.throws(() => sample("Card", "bespoke"), /Card.bespoke/);
});

test("landing, Agents and the detailed benchmark report share measured outcomes", async () => {
  const { agentResults, highlights } = await import("../src/data/agents.mjs");
  const { clients, prompt } = await import("../src/data/setup.ts");
  const home = readFileSync("dist/index.html", "utf8");
  const agents = readFileSync("dist/agents/index.html", "utf8");
  const benchmarks = readFileSync("dist/benchmarks/index.html", "utf8");
  for (const page of [home, agents]) {
    assert.ok(page.includes(prompt));
    for (const [value, label] of highlights) {
      assert.ok(page.includes(value) && page.includes(label));
    }
  }
  for (const { id } of clients) assert.ok(agents.includes('id="agents-' + id + '"'));
  for (const { before, after } of Object.values(agentResults)) {
    assert.ok(benchmarks.includes(before) && benchmarks.includes(after));
  }
  assert.ok(agents.includes(agentResults.swe.tokens));
  assert.ok(home.includes('data-no-hash'));
  assert.equal(home.match(/data-copy-source=/g)?.length, 4);
});
