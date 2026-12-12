import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkRoutes } from "../scripts/build.mjs";

test("temporary page owners cannot shadow each other or a native route", () => {
  assert.throws(() => checkRoutes(["agents", "agents"], ["404"]), /agents/);
  assert.throws(() => checkRoutes(["404"], ["404"]), /404/);
  const page = readFileSync("dist/404.html", "utf8");
  assert.match(page, /<title>404 — TreeDB<\/title>/);
  assert.match(page, /<h1[^>]*>Page not found\.<\/h1>/);
  assert.doesNotMatch(page, /<astro-island|<main>[^]*?style=/);
});
