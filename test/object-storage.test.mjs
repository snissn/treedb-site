import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { estimateReads, transferGuide, transferHeadings } from "../src/data/transfer.ts";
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

test("S3 estimates scale each cold measurement independently and exclude metadata", () => {
  const example = estimateReads(1000, 90);
  assert.equal(example.summary, "1,000 queries · 100 cold · 900 fully cached");
  assert.deepEqual(example.rows, [
    ["Symbol", "4", "473 KiB", "400", "46.19 MiB"],
    ["Callers", "3", "384 KiB", "300", "37.5 MiB"],
    ["Text (BM25)", "37", "4.49 MiB", "3,700", "449 MiB"],
    ["Phrase", "26", "3.25 MiB", "2,600", "325 MiB"],
  ]);
  assert.equal(estimateReads(5, 50).summary, "5 queries · 3 cold · 2 fully cached");
  assert.ok(estimateReads(1, 100).rows.every(row => row[3] === "0" && row[4] === "0 KiB"));
  assert.deepEqual(estimateReads(1_000_000, 0).rows[2].slice(3), ["37,000,000", "4.28 TiB"]);
  for (const [queries, cached] of [[0, 0], [1.1, 90], [1_000_001, 0], [NaN, 0], [1, -1], [1, 101], [1, 2.5], [1, Infinity]]) {
    assert.throws(() => estimateReads(queries, cached), RangeError);
  }
});

test("the S3 estimate works as a static example and links to the measured queries", () => {
  const panel = html.split('id="landscape"')[1].split("</details>")[0];
  const text = guide.split("## " + transferGuide.title + "\n")[1].split("\n## ")[0];
  const { summary, rows } = estimateReads(1000, 90);
  for (const copy of [guide, html]) {
    assert.doesNotMatch(copy, /Published vendor claim|\$0 compute/);
  }
  for (const value of [summary, transferGuide.method, transferGuide.exclusions, ...transferGuide.sources.flat()]) {
    assert.ok(panel.includes(value) && text.includes(value), value);
  }
  assert.ok(panel.includes('href="#live-aws-s3"') && text.includes("object-storage#live-aws-s3"));
  const cells = [...panel.matchAll(/<t[hd]\b[^>]*>([^<]*)<\/t[hd]>/g)].map(match => match[1].trim());
  assert.deepEqual(cells, [transferHeadings, ...rows].flat());
  for (const row of [transferHeadings, ...rows]) assert.ok(text.includes("| " + row.join(" | ") + " |"));
});
