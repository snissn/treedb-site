import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  bugsCaught,
  leanModules,
  reproduceCommands,
  trustBoundary,
  verificationLinks,
  verificationMeta,
} from "../src/data/verification.mjs";

const decodeEntities = text => text
  .replaceAll("&quot;", '"')
  .replaceAll("&#34;", '"')
  .replaceAll("&#39;", "'")
  .replaceAll("&lt;", "<")
  .replaceAll("&gt;", ">")
  .replaceAll("&amp;", "&");

test("verification HTML, Markdown, and LLM guides share exact counts, modules, bugs, and links", () => {
  const html = decodeEntities(readFileSync("dist/verification/index.html", "utf8"));
  const md = readFileSync("dist/verification.md", "utf8");
  const llms = readFileSync("dist/llms.txt", "utf8");
  const llmsFull = readFileSync("dist/llms-full.txt", "utf8");

  assert.ok(llmsFull.includes(md.trim()), "llms-full.txt must include verification.md");
  assert.ok(llms.includes("https://treedb.dev/verification.md"), "llms.txt must link to verification.md");

  assert.equal(leanModules.reduce((sum, item) => sum + item.theorems, 0), verificationMeta.exportedTheorems);
  assert.equal(leanModules.length, verificationMeta.protocolModules);
  assert.equal(bugsCaught.length, verificationMeta.bugsFound);

  const requiredTokens = [
    verificationMeta.toolchain,
    String(verificationMeta.exportedTheorems),
    verificationMeta.elaboratedConstants,
    "0 sorry",
    "0 admit",
    "propext",
    "Classical.choice",
    "Quot.sound",
    "treedb-lean-oracle",
    "TREEDB_REQUIRE_LEAN_ORACLE=1",
    "TREEDB_LEAN_DEEP=1",
    verificationMeta.deepInputs,
    "TestProofContracts",
    verificationMeta.goldenVectorMaxSize,
    "durabilitycut",
    "CrashProtocol",
    "internal/storagefuzz",
    "FuzzStorageKV",
    "FuzzStorageCollections",
    "bare-metal AC power pulls",
    "dm-flakey",
    "Level-5 Go-to-Lean compiler refinement proof",
  ];

  for (const [label, body] of [["verification/index.html", html], ["verification.md", md]]) {
    for (const token of requiredTokens) {
      assert.ok(body.includes(token), `${label} missing ${token}`);
    }
    for (const [name, href] of Object.entries(verificationLinks)) {
      assert.ok(body.includes(href), `${label} missing link ${name}: ${href}`);
    }
    for (const item of leanModules) {
      assert.ok(body.includes(item.module) && body.includes(item.href) && body.includes(String(item.theorems)), `${label} missing module ${item.module}`);
    }
    for (const bug of bugsCaught) {
      assert.ok(body.includes(bug.file) && body.includes(bug.href) && body.includes(bug.summary), `${label} missing bug ${bug.file}`);
    }
    for (const row of trustBoundary) {
      assert.ok(body.includes(row.tier) && body.includes(row.detail), `${label} missing trust boundary ${row.tier}`);
    }
    for (const [key, cmd] of Object.entries(reproduceCommands)) {
      assert.ok(body.includes(cmd), `${label} missing command ${key}`);
    }
  }
});

test("verification page exposes all expected section anchors and entry points across treedb.dev", () => {
  const html = readFileSync("dist/verification/index.html", "utf8");
  for (const id of ["lean-proofs", "differential", "mutation", "power-loss", "bugs-found", "scope", "reproduce"]) {
    assert.ok(html.includes(`id="${id}"`), `verification/index.html missing #${id}`);
  }

  const indexHtml = readFileSync("dist/index.html", "utf8");
  const indexMd = readFileSync("dist/index.md", "utf8");
  for (const href of ["/verification", "/verification#lean-proofs", "/verification#power-loss", "/verification#scope"]) {
    assert.ok(indexHtml.includes(`href="${href}"`), `index.html missing ${href}`);
  }
  assert.ok(indexMd.includes("https://treedb.dev/verification.md"));

  const engineHtml = readFileSync("dist/engine/index.html", "utf8");
  const engineMd = readFileSync("dist/engine.md", "utf8");
  for (const href of ["/verification", "/verification#power-loss", "/verification#lean-proofs", "/verification#scope"]) {
    assert.ok(engineHtml.includes(`href="${href}"`), `engine/index.html missing ${href}`);
  }
  assert.ok(engineMd.includes("https://treedb.dev/verification.md") && engineMd.includes("https://treedb.dev/verification#power-loss"));

  const docsHtml = readFileSync("dist/docs/index.html", "utf8");
  const docsMd = readFileSync("dist/docs.md", "utf8");
  assert.ok(docsHtml.includes('href="/verification"'), "docs/index.html missing /verification link");
  assert.ok(docsMd.includes("https://treedb.dev/verification.md") && docsMd.includes("https://treedb.dev/verification)"));
});
