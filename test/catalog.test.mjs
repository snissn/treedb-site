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
