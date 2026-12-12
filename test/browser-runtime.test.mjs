import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const digest = data => createHash("sha256").update(data).digest("hex");
const directory = "dist/demo/fc572a5";

test("the browser Worker ships only the pinned runtime, compressed engine and notices", () => {
  const entries = readFileSync("examples/browser/SHA256SUMS", "utf8").trim().split("\n").map(line => line.split("  "));
  assert.deepEqual(readdirSync(directory).sort(), entries.map(([, name]) => name).sort());
  for (const [hash, name] of entries) {
    assert.equal(digest(readFileSync(`${directory}/${name}`)), hash, name);
  }
  const gzip = readFileSync(`${directory}/treedb.wasm.gz`);
  assert.equal(gzip.length, 8_745_080);
  const module = gunzipSync(gzip);
  assert.equal(digest(module), "1d2bb80b328f32694c64d3c1de855665b4ff2c4a33e2784f8ae5627ac36290d1");
  assert.ok(WebAssembly.validate(module));
});
