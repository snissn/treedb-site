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

test("published guides use the shared navigation, disclosures and query measurements", async () => {
  const { scanReadings, autoReadings } = await import("../src/data/queries.mjs");
  const docs = readFileSync("dist/docs/index.html", "utf8");
  assert.doesNotMatch(docs, /&amp;amp;/);
  assert.match(docs, /data-ui="Navigation.contents"/);
  const guide = readFileSync("dist/use-cases/index.html", "utf8");
  const markdown = readFileSync("dist/use-cases.md", "utf8");
  for (const { warm, cold } of [...scanReadings, ...autoReadings]) {
    for (const { ms, ratio } of [warm, cold]) {
      assert.ok(guide.includes(ms + " ms") && guide.includes(ratio + "×"));
      assert.ok(markdown.includes(ms + " ms") && markdown.includes(ratio + "x"));
    }
  }
  const count = ["docs", "analytics", "engine", "use-cases"].reduce((total, route) =>
    total + (readFileSync("dist/" + route + "/index.html", "utf8").match(/<details\b/g)?.length ?? 0), 0);
  assert.equal(count, 10);
});

test("Object Storage and the benchmark hub show the same two SearchBench cohorts", () => {
  const site = readFileSync("dist/object-storage/index.html", "utf8");
  const hub = readFileSync("dist/benchmarks/index.html", "utf8");
  assert.equal(site.match(/<table\b/g)?.length, 8);
  const results = page => [...page.split('id="searchbench-1b-s3"')[1].matchAll(/<table\b[^]*?<\/table>/g)].map(m => m[0]);
  assert.equal(results(site).length, 2);
  assert.deepEqual(results(site), results(hub));
});
