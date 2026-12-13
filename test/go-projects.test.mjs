import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { unzipSync } from "fflate";
import { eventsOutput, eventsSteps, eventsZip, indexOutput, indexSteps, indexZip } from "../src/data/collections.mjs";
import { examples as parquetExamples, parquetOutput, sourceRequirements } from "../src/content/docs-examples.ts";
import { mirrorExample, parquetExample } from "../src/content/object-storage-examples.ts";
import { parquetZip, snapshotCopies, snapshotPackage, snapshotReads, snapshotRevision, snapshotRun, snapshotSetup, snapshotZip } from "../src/data/snapshot.mjs";
import { goApi, goExamples, goVersion } from "../src/data/go-package.ts";
import { goAdd, goQuickstart, keyZip, rangeZip, runKeyZip, scanSteps } from "../src/data/go.mjs";

for (const page of ["index", "docs"]) {
  test(`${page} offers browser, server and Go ZIP options and separates installation`, () => {
    const html = readFileSync(page === "index" ? "dist/index.html" : "dist/docs/index.html", "utf8");
    const intro = html.match(/<header class="intro"[^>]*>([\s\S]*?)<\/header>/)?.[1];
    assert.ok(intro.includes(`href="${keyZip}"`));
    assert.ok(intro.includes('href="/engine#eng-native"'));
    assert.ok(intro.includes(page === "index" ? 'href="#browser-demo"' : 'href="/#browser-demo"'));
    assert.match(html, /Go 1\.26/);
    assert.match(html, /Honolulu/);
    if (page === "docs") assert.ok(intro.includes('href="#add-to-project"'));
    assert.ok(html.includes('data-copy-text="cd treedb-key\ngo run ."'));
    assert.ok(html.includes(`data-copy-text="go get github.com/snissn/gomap/TreeDB@${goVersion}"`));
    assert.ok(html.includes('id="add-to-project"'));
  });
}

test("all Go guides separate the downloaded project from installation and a scratch build", () => {
  assert.equal(goAdd, `go get github.com/snissn/gomap/TreeDB@${goVersion}`);
  assert.equal(runKeyZip, "cd treedb-key\ngo run .");
  for (const path of ["index.md", "docs.md", "engine.md", "llms.txt", "llms-full.txt"]) {
    const guide = readFileSync("dist/" + path, "utf8");
    const run = guide.indexOf(runKeyZip);
    const add = guide.indexOf(goAdd);
    const init = guide.indexOf(goQuickstart[0].code);
    assert.ok(run >= 0 && run < add && add < init, path);
  }
});

for (const [name, zip, steps, deps, page] of [
  ["treedb-key", keyZip, goQuickstart, "keys", "index"],
  ["treedb-range", rangeZip, scanSteps, "keys", "engine"],
  ["treedb-events", eventsZip, eventsSteps, "collections", "analytics"],
  ["treedb-index", indexZip, indexSteps, "collections", "engine"],
]) {
  test(`${name} ships the displayed program with pinned dependencies`, () => {
    const files = unzipSync(readFileSync("dist" + zip));
    const entries = ["go.mod", "go.sum", "main.go"];
    if (zip === keyZip) {
      entries.unshift("README.md");
      const readme = Buffer.from(files[`${name}/README.md`]).toString();
      for (const text of ["Go 1.26", "go run .", "city:hnl", "Honolulu", "./data", "https://treedb.dev/docs#add-to-project"]) {
        assert.ok(readme.includes(text), text);
      }
    }
    assert.deepEqual(Object.keys(files).sort(), entries.map(file => `${name}/${file}`));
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

for (const [page, example, steps] of [
  ["index", "key", goQuickstart], ["docs", "key", goQuickstart],
  ["engine", "range", scanSteps], ["engine", "index", indexSteps], ["analytics", "events", eventsSteps],
]) {
  test(`${page} links to the installed Go release and shows the ${example} starter's imports`, () => {
    const html = readFileSync(page === "index" ? "dist/index.html" : `dist/${page}/index.html`, "utf8");
    const guide = readFileSync(`dist/${page}.md`, "utf8");
    const imports = Array.from(steps[1].code.matchAll(/"(github\.com\/snissn\/gomap\/TreeDB[^"]*)"/g), m => m[1]);
    assert.deepEqual(imports.sort(), [...goExamples[example].imports].sort());
    const setup = html.split(`id="${steps[0].id}"`)[1].split("</div>")[0].replaceAll("<wbr>", "");
    for (const pkg of imports) assert.ok(setup.includes(`<code>${pkg}</code>`), pkg);
    for (const { name, href } of goApi(example)) {
      assert.ok(href.startsWith(`https://pkg.go.dev/github.com/snissn/gomap@${goVersion}/TreeDB`));
      assert.ok(html.includes(`href="${href}"`), href);
      assert.ok(guide.includes(`[${name}](${href})`), href);
    }
  });
}

test("the plain text guide includes the same JSON example and expected result", () => {
  const guide = readFileSync("dist/analytics.md", "utf8");
  for (const { code } of eventsSteps) assert.ok(guide.includes(code));
  assert.equal(eventsSteps[1].code, readFileSync("examples/collections/events/main.go", "utf8").trimEnd());
  assert.ok(guide.includes(eventsOutput));
  assert.deepEqual(JSON.parse(eventsOutput.split("\n")[0]), {
    data: { commit: { collection: "post" } }, text: "Aloha",
  });
  assert.ok(eventsOutput.endsWith("map[like:1 post:2]\nRows scanned: 3\nWith stored counts: 0"));
  for (const route of ["index", "docs"]) {
    assert.ok(readFileSync(`dist/${route}.md`, "utf8").includes("https://treedb.dev/analytics#json-example"));
  }
});

test("the email index guide shows the customer and the rejected duplicate", () => {
  const source = readFileSync("examples/collections/index/main.go", "utf8").trimEnd();
  assert.equal(indexSteps[1].code, source);
  for (const path of ["engine.md", "llms-full.txt"]) {
    const guide = readFileSync("dist/" + path, "utf8");
    for (const { code } of indexSteps) assert.ok(guide.includes(code), path);
    assert.ok(guide.includes(indexOutput), path);
  }
  assert.equal(indexOutput, 'Found Ada (ID u1)\nDuplicate email rejected');
  assert.ok(readFileSync("dist/use-cases.md", "utf8").includes("https://treedb.dev/engine#index-example"));
});

test("the docs lead with the database tasks and starter projects", () => {
  const html = readFileSync("dist/docs/index.html", "utf8");
  const before = (text, marker) => {
    const index = text.indexOf(marker);
    assert.ok(index > 0, marker);
    return text.slice(0, index);
  };
  const md = readFileSync("dist/docs.md", "utf8");
  assert.doesNotMatch(html + md, /id="install"|## Index a Git repository/);
  const guide = readFileSync("dist/llms.txt", "utf8");
  for (const page of [html, md, guide]) {
    const release = before(page, "Go examples from source");
    const source = page.slice(release.length);
    for (const text of [goVersion, keyZip, rangeZip, indexZip, eventsZip]) assert.ok(release.includes(text), text);
    for (const text of [snapshotRevision, snapshotZip, parquetZip]) assert.ok(source.includes(text), text);
  }
  for (const [url, folder] of [[snapshotZip, "treedb-snapshot"], [parquetZip, "treedb-parquet"]]) {
    const section = md.split("### ").find(part => part.includes(url));
    for (const text of [sourceRequirements, folder, snapshotSetup, snapshotRun]) assert.ok(section?.includes(text), url + " " + text);
  }
  for (const url of [
    keyZip, rangeZip, indexZip, eventsZip, snapshotZip, parquetZip, "/engine#range-scan", "/engine#index-example", "/analytics#json-example",
    "/#browser-demo", "/engine#browser", "/object-storage#browser-demo", "/object-storage#wasm-build", "/object-storage#go-snapshot",
  ]) {
    assert.ok(html.includes(`href="${url}"`), url);
    assert.ok(md.includes(`(https://treedb.dev${url})`), url);
  }
  const mcp = readFileSync("dist/agent-docs/index.html", "utf8");
  for (const [doc, ids] of [
    [html, ["engine-quickstart", "parquet-ingest"]],
    [mcp, ["install", "multirepo", "dashboard", "commit-pinning", "agent-memory", "pi-extension", "okf-bundles"]],
  ]) {
    for (const id of ids) assert.ok(doc.includes(`href="#${id}"`) && doc.includes(`id="${id}"`), id);
  }
});

test("the HTTP snapshot project uses the same pinned source, commands and counts as the guide", () => {
  const files = unzipSync(readFileSync("dist" + snapshotZip));
  const names = ["README.md", "checkout.sh", "main.go"];
  assert.deepEqual(Object.keys(files).sort(), names.map(file => `treedb-snapshot/${file}`));
  for (const name of names) {
    assert.deepEqual(Buffer.from(files["treedb-snapshot/" + name]), readFileSync("examples/snapshot/" + name));
  }
  const checkout = readFileSync("examples/snapshot/checkout.sh", "utf8");
  assert.match(snapshotRevision, /^[a-f0-9]{40}$/);
  assert.ok(checkout.includes(` origin ${snapshotRevision}\n`));
  assert.ok(snapshotPackage.includes(`/tree/${snapshotRevision}/TreeDB/objstore`));
  const readme = readFileSync("examples/snapshot/README.md", "utf8");
  assert.ok(readme.includes(snapshotSetup));
  for (const copy of snapshotCopies) assert.ok(readme.includes(copy.code));
  for (const code of [mirrorExample, readFileSync("examples/snapshot/main.go", "utf8")]) {
    assert.ok(code.includes("objstore.MirrorSnapshot("));
    assert.ok(code.includes("VerifyDestination: true"));
  }
  assert.ok(snapshotSetup.includes(snapshotRun));
  assert.ok(readFileSync("dist/docs.md", "utf8").includes("https://treedb.dev" + snapshotZip));
  for (const file of ["dist/object-storage/index.html", "dist/object-storage.md", "dist/llms-full.txt"]) {
    const guide = readFileSync(file, "utf8");
    if (!file.endsWith(".html")) {
      assert.ok(guide.includes(snapshotSetup), file);
      assert.ok(guide.includes(mirrorExample), file);
    }
    for (const text of [snapshotPackage, snapshotZip, "v0.6.1", "TreeDB/objstore", ...[...snapshotCopies, ...snapshotReads].map(step => step.code)]) {
      assert.ok(guide.includes(text), file + " " + text);
    }
  }
});

test("the Parquet download matches the published commands, queries and input columns", () => {
  const files = unzipSync(readFileSync("dist" + parquetZip));
  const unzip = name => Buffer.from(files["treedb-parquet/" + name]).toString();
  assert.equal(unzip("checkout.sh"), readFileSync("examples/snapshot/checkout.sh", "utf8"));
  assert.equal(unzip("README.md"), readFileSync("examples/parquet/README.md", "utf8"));
  assert.ok(unzip("README.md").includes(snapshotSetup));
  assert.ok(unzip("README.md").includes(parquetOutput));
  const program = unzip("main.go");
  assert.equal(program, readFileSync("examples/parquet/main.go", "utf8"));
  for (const { code, language, id } of parquetExamples) {
    if (id === "doc-pq-split") {
      assert.equal(code, parquetExample);
    } else if (language === "sql") {
      for (const statement of code.split(";").filter(Boolean)) {
        assert.ok(program.includes("`" + statement.trim() + ";`"), statement);
      }
    } else {
      assert.ok(program.replace(/\s+/g, " ").includes(code.replace(/\s+/g, " ")), id);
    }
  }
  for (const file of ["docs/index.html", "docs.md", "llms-full.txt"]) {
    const page = readFileSync("dist/" + file, "utf8");
    for (const text of [parquetZip, parquetOutput, snapshotRevision, "WithCopyFromRoots"]) {
      assert.ok(page.includes(text), file + " " + text);
    }
    if (!file.endsWith("html")) assert.ok(page.includes(snapshotSetup));
  }
  for (const file of ["object-storage/index.html", "object-storage.md"]) {
    const page = readFileSync("dist/" + file, "utf8").replaceAll("&quot;", '"');
    assert.ok(page.includes(parquetExample), file);
  }
});
