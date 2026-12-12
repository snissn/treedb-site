import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { storageReports } from "../src/content/object-storage-tables.ts";

const html = readFileSync("dist/object-storage/index.html", "utf8");
const guide = readFileSync("dist/object-storage.md", "utf8");

test("storage results retain the same headers, values and sources for readers and agents", () => {
  assert.ok(readFileSync("dist/llms-full.txt", "utf8").includes(guide));
  for (const { id, title, sections } of storageReports) {
    const panel = html.split(`id="${id}"`)[1].split("</details>")[0];
    const text = guide.split("## " + title + "\n")[1].split("\n## ")[0];
    const tables = [...panel.matchAll(/<table\b[^]*?<\/table>/g)];
    assert.equal(tables.length, sections.length);
    for (const [i, section] of sections.entries()) {
      const expected = [section.results.headings, ...section.results.rows];
      const browser = [...tables[i][0].matchAll(/<tr\b[^]*?<\/tr>/g)].map(row =>
        [...row[0].matchAll(/<t[hd]\b[^>]*>([^<]*)<\/t[hd]>/g)].map(cell => cell[1].trim()));
      const part = text.split("### " + section.title + "\n")[1].split("\n### ")[0];
      const markdown = part.split("\n").filter(line => line.startsWith("| ") && !line.startsWith("| ---"))
        .map(line => line.slice(2, -2).split(" | "));
      assert.deepEqual(browser, expected, section.title);
      assert.deepEqual(markdown, expected, section.title);
      for (const [, href] of section.sources ?? []) {
        assert.ok(panel.includes(`href="${href}"`) && part.includes(`](${href})`), href);
      }
    }
  }
});

test("storage comparisons keep the same-tier baselines separate from follow-up tests", () => {
  const comparison = guide.split("## TreeDB, SlateDB, LanceDB and DuckDB on S3")[1].split("\n## ")[0];
  assert.match(comparison, /c7i\.xlarge in us-west-2a/);
  assert.ok(comparison.includes("| Operation | TreeDB Standard | SlateDB | LanceDB | DuckDB | TreeDB Express |"));
  assert.ok(comparison.includes("| Point read · warm p50 | 8.3 µs | 122.4 ms | 28.98 ms | 6.2 µs |"));
  assert.ok(comparison.includes("| TreeDB Standard | 5.30 s | 4.96 ms | 1.0000 |"));
  assert.ok(comparison.includes("| LanceDB refined | 751.2 ms | 128.4 ms | 1.0000 |"));
  assert.doesNotMatch(comparison, /471\.7 ms|c7i\.4xlarge/);
  const scale = guide.split("## TreeDB vector search at 1 million and 10 million documents")[1].split("\n## ")[0];
  assert.match(scale, /c7i\.4xlarge in us-west-2a/);
  assert.ok(scale.includes("| Express · 10% | 471.7 ms | 11.15 ms | 1.0000 |"));
  assert.ok(scale.includes("| 3% combined | 3.22 s | 210.4 ms | 0.9000 | 3,104 | 881.9 MiB |"));
  assert.doesNotMatch(scale, /LanceDB|DuckDB|SlateDB/);
});
