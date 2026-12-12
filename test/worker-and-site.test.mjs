import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import {
  blues, greens, reds, papers, oklch, collections, contrast, defaultCollection, luminance,
  accentScale, brandGreen, harmonizePaper, parseHex, weightedMix,
} from "../public/palette-colors.js";
import { labelPair, measureHarmony } from "../public/palette.js";
import { goVersion } from "../src/data/go-package.ts";
import { clickhouseQueries, studioQueries } from "../src/data/queries.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");

async function loadWorker() {
  const esbuild = await import("esbuild");
  const result = await esbuild.build({
    entryPoints: [path.join(ROOT, "src/index.ts")],
    bundle: true,
    format: "esm",
    write: false,
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
  return import(dataUrl);
}

function makeMockEnv() {
  return {
    ASSETS: {
      async fetch(req) {
        const u = new URL(typeof req === "string" ? req : req.url);
        let rel = u.pathname === "/" ? "index.html" : u.pathname.replace(/^\//, "");
        let candidate = path.join(DIST, rel);
        if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
          candidate = path.join(candidate, "index.html");
        } else if (!fs.existsSync(candidate) && fs.existsSync(`${candidate}/index.html`)) {
          candidate = `${candidate}/index.html`;
        }
        if (!fs.existsSync(candidate)) {
          const notFound = path.join(DIST, "404.html");
          return new Response(fs.readFileSync(notFound), {
            status: 404,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        }
        const ext = path.extname(candidate);
        const ct = {
          ".html": "text/html; charset=utf-8",
          ".css": "text/css",
          ".js": "application/javascript",
          ".png": "image/png",
        }[ext] ?? "application/octet-stream";
        return new Response(req.method === "HEAD" ? null : fs.readFileSync(candidate), {
          status: 200,
          headers: { "Content-Type": ct },
        });
      },
    },
  };
}

function foundationDeclarations(css, selector) {
  const start = css.indexOf(`\n${selector} {`);
  assert.ok(start >= 0, `missing ${selector} block`);
  const block = css.slice(start, css.indexOf("}", start));
  return new Map([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]));
}

test("shared foundations match the selected Studio preset in both themes", () => {
  const css = fs.readFileSync(path.join(DIST, "styles.css"), "utf-8");
  const preset = collections[defaultCollection];
  for (const [theme, selector, index] of [["light", ":root", 2], ["dark", ':root[data-theme="dark"]', 3]]) {
    const vars = foundationDeclarations(css, selector);
    const [canvas, recessed, surface, ink] = preset.paper[index].split(" ");
    assert.deepEqual(["--bg", "--bg-secondary", "--surface", "--text"].map(name => vars.get(name)),
      [canvas, recessed, surface, ink]);
    for (const [family, name] of [["green", "--accent"], ["blue", "--accent-secondary"], ["red", "--accent-red"]]) {
      const swatches = preset[family][index].split(" ");
      assert.deepEqual(["", "-bright", "-soft", "-tint"].map(suffix => vars.get(name + suffix)), swatches);
      assert.equal(vars.get(name + "-ink"), labelPair(swatches[0]).text);
      assert.equal(vars.get(name + "-hover-ink"), labelPair(swatches[1]).text);
      assert.ok(contrast(swatches[0], vars.get(name + "-ink")) >= 4.5, `${theme} ${family} label`);
      assert.ok(contrast(swatches[1], vars.get(name + "-hover-ink")) >= 4.5, `${theme} ${family} hover label`);
    }
    const [base, bright] = preset.green[index].split(" ");
    assert.equal(vars.get("--brand-green"), brandGreen(base, theme, bright));
    if (theme === "dark") {
      assert.ok(contrast(surface, canvas) >= 1.12, "cards stand out from the page");
      assert.ok(contrast(recessed, surface) >= 1.1, "headers stand out from cards");
      assert.ok(contrast(vars.get("--accent-tint"), canvas) >= 1.12, "highlighted benchmark column");
      assert.ok(contrast(base, vars.get("--accent-ink")) >= 7, "primary action and selected tab labels");
      for (const bg of [surface, recessed, vars.get("--accent-soft")]) {
        assert.ok(contrast(vars.get("--accent-secondary-text"), bg) >= 6, `dark links on ${bg}`);
      }
    }
    for (const token of ["--accent-secondary-soft", "--accent-secondary-tint"]) {
      assert.ok(contrast(vars.get("--accent-secondary-text"), vars.get(token)) >= 4.5, `${theme} blue text on ${token}`);
    }
    for (const background of [canvas, recessed, surface]) {
      assert.ok(contrast(ink, background) >= 4.5, `${theme} paper ink on ${background}`);
      for (const name of ["--accent-text", "--accent-secondary-text"]) {
        assert.ok(contrast(vars.get(name), background) >= 4.5, `${theme} ${name} on ${background}`);
      }
    }
  }
});

test("theme control uses the shared shell colors and icons across saved and system preferences", () => {
  const script = fs.readFileSync(path.join(DIST, "app.js"), "utf-8");
  const [light, dark] = [2, 3].map(index => collections[defaultCollection].paper[index].split(" ")[0]);
  const root = { dataset: {}, style: {} };
  const favicon = { dataset: { light: "/light.svg", dark: "/dark.svg" } };
  const meta = { dataset: { light, dark }, setAttribute(name, value) { this[name] = value; } };
  const toggle = {
    setAttribute(name, value) { this[name] = value; },
    addEventListener(name, callback) { this[name] = callback; },
  };
  const mq = { matches: false, addEventListener(name, callback) { this[name] = callback; } };
  const saved = new Map([["treedb-theme", "dark"]]);
  const window = {
    matchMedia: () => mq,
    localStorage: {
      getItem: key => saved.get(key),
      setItem: (key, value) => saved.set(key, value),
      removeItem: key => saved.delete(key),
    },
    addEventListener(name, callback) { this[name] = callback; },
    location: { hash: "" },
  };
  const document = {
    documentElement: root,
    querySelectorAll: selector => selector === "[data-theme-toggle]" ? [toggle] : [],
    querySelector: selector => selector.startsWith("link") ? favicon : selector.startsWith("meta") ? meta : null,
    getElementById: () => null,
  };
  const check = (theme) => {
    assert.equal(root.dataset.theme, theme);
    assert.equal(root.style.colorScheme, theme);
    assert.equal(favicon.href, favicon.dataset[theme]);
    assert.equal(meta.content, meta.dataset[theme]);
    assert.equal(toggle["aria-label"], `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
    assert.equal(toggle.title, toggle["aria-label"]);
  };

  runInNewContext(script, { document, window });
  check("dark");
  toggle.click();
  check("light");
  assert.equal(saved.has("treedb-theme"), false);
  mq.matches = true;
  mq.change();
  check("dark");
  toggle.click();
  check("light");
  assert.equal(saved.get("treedb-theme"), "light");
  mq.change();
  check("light");
  saved.delete("treedb-theme");
  window.storage({ key: "treedb-theme" });
  check("dark");
});

test("static build outputs, color tokens, zero-motion rules, and content guardrails pass", () => {
  assert.ok(fs.existsSync(path.join(ROOT, "BRAND_GUIDE.md")), "missing BRAND_GUIDE.md");
  assert.ok(!fs.existsSync(path.join(DIST, "images")), "unexpected background images directory");

  const required = [
    "index.html",
    "agents/index.html",
    "use-cases/index.html",
    "engine/index.html",
    "object-storage/index.html",
    "analytics/index.html",
    "benchmarks/index.html",
    "clickbench/index.html",
    "docs/index.html",
    "pallette/index.html",
    "palette/index.html",
    "404.html",
    "index.md",
    "agents.md",
    "use-cases.md",
    "engine.md",
    "object-storage.md",
    "analytics.md",
    "benchmarks.md",
    "clickbench.md",
    "docs.md",
    "pallette.md",
    "llms.txt",
    "agents-llms.txt",
    "llms-full.txt",
    "styles.css",
    "app.js",
    "palette.js",
    "palette-colors.js",
    "favicon.svg",
    "favicon-light.svg",
    "favicon-dark.svg",
    "treedb-logo-light.svg",
    "treedb-logo-dark.svg",
    "install.sh",
    "og-engine.png",
    "og-agents.png",
    "fonts/SourceSansPro-Regular.otf",
    "fonts/SourceSansPro-Semibold.otf",
    "fonts/SourceSansPro-Bold.otf",
    "fonts/SIL Open Font License.txt",
  ];
  for (const rel of required) {
    const full = path.join(DIST, rel);
    assert.ok(fs.existsSync(full), `missing dist/${rel}`);
    assert.ok(fs.statSync(full).size > 0, `empty dist/${rel}`);
  }

  const css = fs.readFileSync(path.join(DIST, "styles.css"), "utf-8");
  assert.match(css, /\.ch-row--warm \.ch-mode-label::before\s*\{[^}]*background: var\(--accent-red\)/);
  assert.match(css, /\.ch-mode-label::before\s*\{[^}]*background: var\(--accent-secondary\)/);
  assert.ok(!css.includes("overscroll-behavior-x: contain"), "tables must not trap horizontal trackpad scroll");
  assert.ok(css.includes(':root[data-theme="dark"]'), "missing dark theme CSS block");
  assert.ok(css.includes(".theme-toggle"), "missing theme-toggle styles");
  assert.match(css, /scroll-padding-top\s*:/i, "missing scroll-padding-top for sticky header fragment jumps");
  for (const cls of [".panel", '[data-ui="Card.split"]', '[data-ui="Card.recessed"]']) {
    assert.ok(css.includes(cls), `missing reusable component class ${cls}`);
  }
  assert.doesNotMatch(
    css,
    /@keyframes|(?:^|[^a-z-])(?:animation|transition|transform|scroll-behavior)\s*:/i,
    "styles.css must have zero motion",
  );
  assert.doesNotMatch(
    css,
    /--mono|JetBrains Mono|\.mono\b|monospace/i,
    "styles.css must not use a mono font or .mono class",
  );

  const js = fs.readFileSync(path.join(DIST, "app.js"), "utf-8");
  assert.doesNotMatch(js, /IntersectionObserver|--hero-shift|requestAnimationFrame/i, "app.js must have zero scroll/reveal motion");
  assert.ok(js.includes("treedb-theme") && js.includes("prefers-color-scheme: dark"), "app.js must wire system-default theme switcher");

  const htmlPages = [
    "index.html",
    "agents/index.html",
    "use-cases/index.html",
    "engine/index.html",
    "object-storage/index.html",
    "analytics/index.html",
    "benchmarks/index.html",
    "clickbench/index.html",
    "docs/index.html",
    "pallette/index.html",
    "404.html",
  ];
  for (const rel of htmlPages) {
    const html = fs.readFileSync(path.join(DIST, rel), "utf-8");
    assert.match(html, /rel="icon" href="\/favicon\.svg\?v=[a-f0-9]+"/, `missing versioned favicon in dist/${rel}`);
    assert.doesNotMatch(html, /pebble/i, `unexpected Pebble reference in dist/${rel}`);
    assert.doesNotMatch(html, /hero-engine\.jpg|hero-agents\.jpg/i, `unexpected hero background image in dist/${rel}`);
    assert.doesNotMatch(html, /JetBrains Mono|class="mono"|fonts\.googleapis\.com/i, `unexpected mono font/class in dist/${rel}`);
    const bannerIdx = html.indexOf('class="preview-banner"');
    const headerIdx = html.indexOf('<header class="site-header">');
    assert.ok(bannerIdx > -1 && bannerIdx < headerIdx, `missing top preview-banner above header in dist/${rel}`);
    assert.ok(
      html.includes('<span class="preview-banner-badge">Pre-Alpha</span>') &&
        html.includes("TreeDB is in Pre-Alpha Developer Preview") &&
        html.includes("— APIs &amp; on-disk formats may evolve. Test it out &amp; share feedback on ") &&
        html.includes(`<a class="preview-banner-link" href="https://github.com/snissn/${rel === "agents/index.html" ? "treedb-repo-mcp" : "gomap"}" target="_blank" rel="noopener">GitHub`) &&
        !html.includes("data-preview-dismiss"),
      `missing Pre-Alpha Developer Preview copy or project link in dist/${rel}`,
    );
    if (rel !== "404.html") {
      assert.ok(html.includes('rel="alternate" type="text/markdown"'), `missing markdown alternate link in dist/${rel}`);
      assert.ok(html.includes('type="application/ld+json"'), `missing JSON-LD in dist/${rel}`);
    }
  }

  for (const machineDoc of ["index.md", "llms.txt", "llms-full.txt"]) {
    const content = fs.readFileSync(path.join(DIST, machineDoc), "utf-8");
    assert.ok(
      content.includes("TreeDB is in Pre-Alpha Developer Preview — APIs & on-disk formats may evolve.") &&
        content.includes("https://github.com/snissn/gomap"),
      `missing Pre-Alpha Developer Preview notice in dist/${machineDoc}`,
    );
  }

  const indexHtml = fs.readFileSync(path.join(DIST, "index.html"), "utf-8");
  for (const route of ["", "agents/", "benchmarks/", "docs/", "palette/"]) {
    const page = fs.readFileSync(path.join(DIST, route, "index.html"), "utf-8");
    assert.equal(page.match(/id="studio-tree"/g)?.length, 1, route);
    assert.ok(page.includes('<use href="#studio-tree"'), route);
    assert.ok(page.includes('data-light="#fafffa" data-dark="#0f1419"'), route);
  }
  assert.ok(indexHtml.includes('<span class="brand-wordmark">Tree<span class="brand-wordmark-db">DB</span></span>'), "missing two-tone TreeDB wordmark on /");
  assert.ok(indexHtml.includes('class="theme-toggle"') && indexHtml.includes("data-theme-toggle"), "missing single-icon theme toggle button on /");
  assert.ok(indexHtml.includes('treedb-theme') && indexHtml.includes('prefers-color-scheme: dark'), "missing zero-FOUC theme bootstrap script on /");
  assert.match(indexHtml, /<h1[^>]*>An embedded database for Go\.<\/h1>/);
  assert.doesNotMatch(indexHtml, /SWE-bench|treedb-repo-mcp setup/);
  for (const snippet of [
    'href="https://treedb.ai/"',
    'href="/use-cases"',
    'role="tablist" aria-label="Go quickstart"',
    "go get \\\n  github.com/snissn/gomap@v0.6.1",
    "ProfileCommandWALDurable",
    "go run .",
    'href="/benchmarks#clickhouse"',
    "data-copy-active",
    "data-nav-toggle",
  ]) {
    assert.ok(indexHtml.includes(snippet), `missing quickstart/nav snippet ${snippet} on /`);
  }

  const useCasesHtml = fs.readFileSync(path.join(DIST, "use-cases/index.html"), "utf-8");
  const useCasesMd = fs.readFileSync(path.join(DIST, "use-cases.md"), "utf-8");
  for (const snippet of [
    "14/14", "ontology.json", "CalculatePricing", "customer-rag-demo/run_demo.sh",
    "pr-review-demo/run_pr_review_demo.sh", "treedb-repo-mcp trace-tail",
    "memory-serve --compat=server-memory", "--enable-mem0-api", "--enable-es-compat",
    "94bd6878e2353ad000dcf4ba42ad65e2489ab9a1", "1,278.03 MiB", "238.62 MiB",
    "38,403 docs/s", "96,389 docs/s", "one million documents", "age index",
  ]) {
    assert.ok(useCasesHtml.includes(snippet), `missing ${snippet} on /use-cases`);
    assert.ok(useCasesMd.includes(snippet), `missing ${snippet} in use-cases.md`);
  }
  for (const guide of [useCasesHtml, useCasesMd]) {
    assert.doesNotMatch(guide, /Production Workloads|\$0|0\.89 ms|1 Binary vs\. 5 Services/);
  }
  for (const snippet of ['id="workloads"', "#runnable-kits", "#footprint-tco", "examples/es-compat-bench",
    "examples/server-memory-bench", "adapters/mem0", "/benchmarks#compat-adapters",
  ]) {
    assert.ok(useCasesHtml.includes(snippet), `missing ${snippet} on /use-cases`);
  }

  const agentsHtml = fs.readFileSync(path.join(DIST, "agents/index.html"), "utf-8");
  assert.doesNotMatch(agentsHtml, /solve rate|per solved issue|go-import/);
  for (const snippet of [
    "20 SWE-bench Verified issues",
    "10/20 (50%)", "15/20 (75%)",
    "53,762 with grep to 58,638 with the handoff",
    'href="https://treedb.dev/benchmarks#agent-results"',
    'href="https://treedb.dev/benchmarks#token-efficiency"',
    "https://snissn.github.io/treedb-repo-mcp/v1/registry.json",
    "setup --emit-templates",
    "memory-serve --compat=server-memory",
    "integrations/mem0-treedb",
    'id="multi-agent-coordination"',
    "agent_activity", "agent_message", "agent_lease", "register_turn",
    "Copy install prompt", "Try a prompt", "ES-Compat", "mem0 Vector+Graph",
  ]) {
    assert.ok(agentsHtml.includes(snippet), `missing ${snippet} on /agents`);
  }

  const llmsTxt = fs.readFileSync(path.join(DIST, "llms.txt"), "utf-8");
  assert.ok(llmsTxt.includes("`v0.16.0`"), "missing v0.16.0 in llms.txt");
  assert.ok(llmsTxt.includes("snissn/gomap@4baa97d4"), "missing snissn/gomap@4baa97d4 in llms.txt");
  assert.ok(!llmsTxt.includes("v0.15.0"), "stale v0.15.0 found in llms.txt");
  assert.ok(!llmsTxt.includes("v0.14.0"), "stale v0.14.0 found in llms.txt");
  assert.ok(!llmsTxt.includes("v0.13.0"), "stale v0.13.0 found in llms.txt");
  assert.ok(!llmsTxt.includes("v0.11.0"), "stale v0.11.0 found in llms.txt");
  assert.ok(llmsTxt.includes("https://snissn.github.io/treedb-repo-mcp/v1/registry.json"), "missing live registry URL in llms.txt");
  assert.ok(llmsTxt.includes("setup --emit-templates"), "missing setup --emit-templates in llms.txt");
  assert.ok(llmsTxt.includes("--compat=server-memory"), "missing --compat=server-memory in llms.txt");
  assert.ok(llmsTxt.includes("--auto-compact-interval"), "missing --auto-compact-interval in llms.txt");
  assert.ok(llmsTxt.includes("--enable-mem0-api"), "missing --enable-mem0-api in llms.txt");
  assert.ok(llmsTxt.includes("adapters/mem0/"), "missing adapters/mem0/ in llms.txt");
  assert.ok(llmsTxt.includes("integrations/mem0-treedb/"), "missing integrations/mem0-treedb/ in llms.txt");
  assert.ok(llmsTxt.includes("examples/pr-review-demo/"), "missing examples/pr-review-demo/ in llms.txt");
  assert.ok(llmsTxt.includes("examples/customer-rag-demo/"), "missing examples/customer-rag-demo/ in llms.txt");
  assert.ok(llmsTxt.includes("https://treedb.dev/use-cases"), "missing /use-cases in llms.txt");
  assert.ok(llmsTxt.includes("https://treedb.dev/use-cases.md"), "missing /use-cases.md in llms.txt");
  assert.ok(indexHtml.includes("Events by collection"));
  assert.equal(indexHtml.match(/class="ch-query-group"/g)?.length, 1);
  assert.doesNotMatch(indexHtml, /qexpr|data-sql-toggle-all/);

  const benchHtml = fs.readFileSync(path.join(DIST, "benchmarks/index.html"), "utf-8");
  assert.ok(benchHtml.includes('data-suite="clickhouse"'), "missing ClickHouse benchmark suite on /benchmarks");
  assert.ok(benchHtml.includes('data-suite-filter="clickhouse"'), "missing ClickHouse filter chip on /benchmarks");
  assert.ok(benchHtml.includes("ClickHouse 26.12"), "missing ClickHouse 26.12 comparator label on /benchmarks");
  for (const label of [
    "Events by collection",
    "Distinct authors by collection",
    "Posts, reposts and likes by hour",
    "First three authors to post",
    "Longest posting spans by author · top 3",
  ]) {
    assert.ok(benchHtml.includes(label), `missing query label ${label} on /benchmarks`);
  }
  const appJs = fs.readFileSync(path.join(DIST, "app.js"), "utf-8");
  assert.ok(appJs.includes("hashchange") && appJs.includes("replaceState"), "app.js must support deep-linkable tab hashes");
  assert.ok(benchHtml.includes("Lossless Column Store"), "missing Lossless Column Store on /benchmarks");
  assert.ok(benchHtml.includes('id="json-analytics-1000m"'), "missing 1000M ClickHouse benchmark section on /benchmarks");
  assert.ok(!benchHtml.includes('id="json-analytics-auto-agg"'), "separate Automatic Aggregate Metadata table section should be consolidated into the single table");
  assert.ok(!benchHtml.includes('id="json-analytics-100m"'), "home-box 100M section must be removed from /benchmarks");
  assert.ok(!benchHtml.includes('id="json-analytics-10m"'), "home-box 10M section must be removed from /benchmarks");
  assert.ok(benchHtml.includes("1 billion Bluesky events"), "missing ClickHouse dataset size");

  for (const id of ["phase11-execution-tiers", "postgres-phase-history", "xerj"]) {
    assert.ok(benchHtml.includes('id="' + id + '"'), "missing benchmark anchor " + id);
  }
  const costs = benchHtml.split('id="token-efficiency"')[1].split("</table>")[0];
  assert.match(costs, /Grep and file reads.*53,762.*107,524.*TreeDB with issue handoff.*58,638.*78,184/s);
  for (const file of ["benchmarks/index.html", "agents.md", "benchmarks.md", "llms-full.txt"]) {
    const report = fs.readFileSync(path.join(DIST, file), "utf8");
    assert.ok(report.includes("2 / 3 (66.7%)"), file);
    if (!file.endsWith(".html")) assert.ok(report.includes("53,762 → 58,638") && report.includes("107,524 → 78,184"), file);
    assert.doesNotMatch(report, /SWE-bench Verified[^\n<]*tokens per solved issue|Tokens per SWE-bench solve|2\/4 \(50.0%\) tie/);
  }
  const clickhouseSuiteMatch = benchHtml.match(/<section id="json-analytics"[^>]*data-suite="clickhouse">([\s\S]*?)<\/section>\s*<\/section>/);
  assert.ok(clickhouseSuiteMatch, "missing #json-analytics ClickHouse suite container on /benchmarks");
  const clickhouseSuiteHtml = clickhouseSuiteMatch[1];
  const baseline = clickhouseSuiteHtml.split('id="json-compaction"')[0];
  const clickhouseTables = baseline.match(/<table\b/g) || [];
  assert.equal(clickhouseTables.length, 2, "Baseline ClickHouse comparison must have 2 tables (Table 1: Load + Disk, Table 2: q1-q5 queries)");
  assert.doesNotMatch(clickhouseSuiteHtml, /\bqexpr\b/i, "ClickHouse benchmark suite must omit qexpr");
  assert.equal((baseline.match(/class="ch-row--warm"/g) || []).length, 5, "expected 5 Warm query sub-rows (q1-q5)");
  assert.equal((baseline.match(/class="ch-row--cold"/g) || []).length, 5, "expected 5 Cold query sub-rows (q1-q5)");
  const posLoad = clickhouseSuiteHtml.indexOf("ch-row--load-parallel");
  const posDisk = clickhouseSuiteHtml.indexOf("excludes TreeDB’s write-ahead log");
  const posQ1 = clickhouseSuiteHtml.indexOf("Events by collection");
  assert.ok(posLoad > 0 && posLoad < posDisk && posDisk < posQ1, "Table 1 (Load Time + Disk Footprint) must appear before Table 2 (q1-q5)");
  assert.ok(!clickhouseSuiteHtml.includes("ch-row--load-single"), "Single-stream load row should be omitted in favor of parallel COPY FROM");
  for (const sqlSnippet of [
    "data.commit.collection",
    "FROM</span> bluesky",
    "DISTINCT</span> data.did",
    "toHour(fromUnixTimestamp64Micro(data.time_us))",
    "date_diff(&#39;milliseconds&#39;",
  ]) {
    assert.ok(clickhouseSuiteHtml.includes(sqlSnippet), `missing SQL snippet ${sqlSnippet} in ClickHouse table`);
  }
  for (const snippet of [
    "97.94 GiB",
    "94.80 GiB",
    "185.79 GiB",
    "1.90×",
    "999,999,245",
    "999,999,258",
    "13 rows",
    "10.59 s",
    "1,834-byte",
    "1h 40m 36s",
    "16m 11s",
    "1,029,638 rows/s",
    "7.03× faster",
    "34m 15s",
    "a62c87de",
    "no_aggregate_metadata",
    "auto_aggregate_metadata",
    "26.12.1.1997",
  ]) {
    assert.ok(clickhouseSuiteHtml.includes(snippet), `missing 1B JSONBench snippet ${snippet} in ClickHouse suite`);
  }
  assert.ok(benchHtml.includes('data-suite="postgres"'), "missing PostgreSQL 17 benchmark suite on /benchmarks");
  assert.ok(benchHtml.includes('data-suite-filter="postgres"'), "missing PostgreSQL 17 filter chip on /benchmarks");
  assert.ok(benchHtml.includes("PostgreSQL 17.5 Heap"), "missing PostgreSQL 17.5 Heap comparator label on /benchmarks");
  assert.ok(benchHtml.includes("14.57 ms"), "missing PostgreSQL 17 settled GROUP BY ORDER BY result on /benchmarks");
  const phaseHistory = benchHtml.match(/<table [^>]*class="data-table[^"]*phase-history-table[^"]*"[^>]*>([\s\S]*?)<\/table>/);
  assert.ok(phaseHistory, "PostgreSQL phase history must use the shared benchmark table");
  const phaseGroups = [...phaseHistory[1].matchAll(/<tbody>([\s\S]*?)<\/tbody>/g)].map((match) => match[1]);
  for (const issue of [6322, 6343, 6405, 6480, 6510, 6574, 6678]) {
    const group = phaseGroups.find((html) => html.includes(`/issues/${issue}"`));
    assert.ok(group?.includes('scope="rowgroup"') && group.includes("/pull/"), `missing phase group or source for #${issue}`);
  }
  const benchMd = fs.readFileSync(path.join(DIST, "benchmarks.md"), "utf-8");
  assert.ok(benchMd.includes("codebase-memory-mcp finished Kubernetes (1/2)"));
  assert.ok(benchMd.includes("PostgreSQL 17 Foreign Data Wrapper"), "missing PostgreSQL 17 section in benchmarks.md");
  assert.ok(benchMd.includes("JSON analytics on a billion Bluesky events") && benchMd.includes("AWS EC2 m6i.8xlarge"), "missing 1B EC2 JSON Analytics section in benchmarks.md");
  assert.ok(benchMd.includes("16m 11s") && benchMd.includes("1,029,638 rows/s") && benchMd.includes("a62c87de"), "missing 1B EC2 16m 11s durable ingest results in benchmarks.md");
  assert.ok(benchMd.includes("97.94 GiB") && benchMd.includes("94.80 GiB") && benchMd.includes("185.79 GiB"), "missing 1B EC2 disk footprint in benchmarks.md");
  assert.ok(benchMd.includes("auto_aggregate_metadata") && benchMd.includes("no_aggregate_metadata"), "missing Automatic Aggregate Metadata section in benchmarks.md");
  assert.ok(!benchMd.includes("100M Bluesky Lossless Column Store"), "home-box 100M section must be removed from benchmarks.md");
  assert.ok(!benchMd.includes("10M Bluesky Lossless Column Store"), "home-box 10M section must be removed from benchmarks.md");

  const clickbenchHtml = fs.readFileSync(path.join(DIST, "clickbench/index.html"), "utf-8");
  for (const snippet of [
    "TreeDB ran all 43 ClickBench queries",
    "ClickBench’s reference machine has 32 GiB",
    "99,997,497",
    "4d037d86b",
    "370.27 s",
    "386.03 s",
    "396.00 s",
    "3.672 s",
    "3.813 s",
    "2.555 s",
    "19.724 s",
    "20.345 s",
    "20.408 s",
    "13.57 s",
    "51.98 GiB",
    "63.95 GiB",
    "0.127 s",
    "0.130 s",
    "0.142 s",
    "4.040 s",
    "67.409 s",
    "RowLocators",
    "TypedStorageOwnerColumnPart",
    "c6a.4xlarge",
    "DocumentFormatTemplateV1",
    "845.41 ms",
    "11,243.36 ms",
    "251.06 ms",
    "60,940 rows/s",
    "Q00",
    "Q18",
    "Q23",
    "Q28",
    "Q32",
    "Q42",
  ]) {
    assert.ok(clickbenchHtml.includes(snippet), `missing ${snippet} on /clickbench`);
  }
  assert.ok(
    !clickbenchHtml.includes("full 100M columnar ClickBench on <code>hits</code> is the next milestone"),
    "stale 'next milestone' text must be removed from /clickbench",
  );
  const clickbenchMd = fs.readFileSync(path.join(DIST, "clickbench.md"), "utf-8");
  for (const snippet of [
    "43 / 43 (100%)",
    "99,997,497",
    "4d037d86b",
    "370.27 s",
    "386.03 s",
    "396.00 s",
    "3.672 s",
    "13.57 s",
    "51.98 GiB",
    "63.95 GiB",
    "67.409 s",
    "20.345 s",
    "20.408 s",
    "c6a.4xlarge",
    "11,243.36 ms",
    "845.41 ms",
  ]) {
    assert.ok(clickbenchMd.includes(snippet), `missing ${snippet} in clickbench.md`);
  }
  assert.ok(
    !clickbenchMd.includes("Full 100M columnar ClickBench on `hits` is the next milestone"),
    "stale 'next milestone' text must be removed from clickbench.md",
  );
  for (const snippet of ["4d037d86b", "99,997,497", "370.27 s", "386.03 s", "3.672 s", "19.724 s", "20.345 s", "13.57 s", "51.98 GiB", "63.95 GiB"]) {
    assert.ok(benchMd.includes(snippet), `missing ClickBench 100M ${snippet} in benchmarks.md`);
    assert.ok(llmsTxt.includes(snippet), `missing ClickBench 100M ${snippet} in llms.txt`);
  }

  const analyticsHtml = fs.readFileSync(path.join(DIST, "analytics/index.html"), "utf-8");
  for (const layout of ["Row Store", "Hybrid Row + Column Sidecars", "Lossless Column Store"]) {
    assert.ok(analyticsHtml.includes(layout), `missing ${layout} on /analytics`);
  }

  const objectStorageHtml = fs.readFileSync(path.join(DIST, "object-storage/index.html"), "utf-8");
  for (const snippet of [
    "Search a remote index in your browser.",
    'id="wasm-build"',
    "GOOS=js GOARCH=wasm",
    "1.53 MiB",
    'id="landscape"',
    'data-ui="TransferEstimate.repository"',
    "Estimate S3 requests and downloads",
    "Amazon S3 pricing",
    "Cloudflare R2 pricing",
    "publish-remote-range",
    "Latitude.sh",
    "TreeDB/objstore",
    "AllowHybridRemoteReadWrite",
    'id="searchbench-1b-s3"',
    "hippo-20261105",
    "109.1 ms",
    "85.5 ms",
    "3.25 GB",
    "14,521",
    "$1.31",
    "3.51",
    "41.89 GB",
    "4,521.3 ms",
    "21.76 GB",
    "$3.18",
    "5,698.9 ms",
    "43.88 GB",
    "snissn/gomap#6718",
    "https://github.com/snissn/searchbench/tree/feat/treedb-adapter",
  ]) {
    assert.ok(objectStorageHtml.includes(snippet), `missing ${snippet} on /object-storage`);
  }

  const objectStorageMd = fs.readFileSync(path.join(DIST, "object-storage.md"), "utf-8");
  for (const snippet of ["hippo-20261105", "109.1 ms", "85.5 ms", "3.25 GB", "14,521", "41.89 GB", "$1.31", "4,521.3 ms", "21.76 GB", "$3.18", "5,698.9 ms", "snissn/gomap#6718"]) {
    assert.ok(objectStorageMd.includes(snippet), `missing ${snippet} in object-storage.md`);
  }

  assert.ok(llmsTxt.includes("hippo-20261105") && llmsTxt.includes("109.1 ms") && llmsTxt.includes("3.25 GB") && llmsTxt.includes("41.89 GB") && llmsTxt.includes("$1.31") && llmsTxt.includes("21.76 GB"), "missing 1B S3 SearchBench summary in llms.txt");

  const semanticGuardFiles = [
    "index.html",
    "agents/index.html",
    "use-cases/index.html",
    "engine/index.html",
    "object-storage/index.html",
    "analytics/index.html",
    "clickbench/index.html",
    "docs/index.html",
    "index.md",
    "use-cases.md",
    "engine.md",
    "object-storage.md",
    "benchmarks.md",
    "clickbench.md",
    "llms.txt",
  ];
  for (const rel of semanticGuardFiles) {
    const text = fs.readFileSync(path.join(DIST, rel), "utf-8");
    // Only the comparison table pairs the dataset's query IDs with human-readable names.
    let prose = text;
    if (rel === "use-cases/index.html") {
      for (const { id, title } of clickhouseQueries) {
        const key = "bench-production-" + id.toLowerCase();
        const tag = `<span class="ch-query-tag" id="${key}-tag">${id}</span>`;
        assert.ok(text.includes(tag) && text.includes(`id="${key}-title">${title}</span>`), title);
        prose = prose.replace(tag, "").replaceAll(key, "");
      }
    }
    assert.doesNotMatch(
      prose,
      /\b(q1|q2|q3|q4|q5|qexpr)\b/i,
      `dist/${rel} must use semantic query descriptions instead of q1..q5/qexpr shorthand`,
    );
  }

  execFileSync("sh", ["-n", path.join(DIST, "install.sh")]);
});

test("both palette routes expose the same swatches and complete light and dark presets", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();
  async function readPalette(route, accept) {
    const req = new Request(`https://treedb.dev/${route}`, { headers: { Accept: accept } });
    const res = await worker.handleRequest(req, env);
    assert.equal(res.status, 200);
    return res.text();
  }

  const html = await readPalette("palette", "text/html");
  assert.equal(await readPalette("pallette", "text/html"), html);
  assert.equal(defaultCollection, "Sunrise Mix");
  assert.ok(html.includes('data-collection="Sunrise Mix" aria-pressed="true"'));
  assert.ok(html.includes("Restore Sunrise Mix in both themes"));
  assert.equal([...html.matchAll(/data-label-pair="/g)].length, 8);
  assert.ok(html.includes('href="#harmony"') && html.includes('id="harmony"'));
  assert.deepEqual([...html.matchAll(/data-point="(\w+)"/g)].map(([, role]) => role), ["green", "blue", "red", "paper"]);
  assert.equal([...html.matchAll(/class="swatch-hex"/g)].length, 16);
  assert.equal([...html.matchAll(/type="color"/g)].length, 16);
  assert.equal([...html.matchAll(/data-lock="/g)].length, 4);
  assert.ok(html.includes('data-paper-mode="manual" aria-pressed="false"'));
  assert.ok(html.includes('data-paper-mode="harmonized" aria-pressed="true"'));
  assert.match(html, /<meta name="theme-color" content="#fafffa"[^>]*>/);
  assert.ok(html.includes("data-paper-contrast"));
  assert.deepEqual([...html.matchAll(/data-collection="([^"]+)"/g)].map(([, name]) => name), Object.keys(collections));
  assert.ok(html.includes('id="compare"') && html.includes("data-pin"));
  assert.ok(html.includes("data-actual-line") && html.includes("data-target-line"));
  const markdown = fs.readFileSync(path.join(DIST, "pallette.md"), "utf-8");
  assert.ok(markdown.includes("Sunrise Mix · Default palette"));
  assert.ok(markdown.includes("Paper & Ink starts in Harmonized mode"));
  assert.ok(markdown.includes("13.2° average gap difference"));
  assert.ok(markdown.includes("`--brand-green` (`#31951d`)"));
  assert.ok(markdown.includes("## Color harmony"));
  for (const route of ["palette", "pallette"]) {
    assert.equal(await readPalette(route, "text/markdown"), markdown);
  }

  // Contrast and hue calculations require six-digit sRGB values for every swatch.
  const tokens = [...html.matchAll(/data-token="([^"]+)"/g)].map(([, token]) => token);
  assert.equal(tokens.length, 17);
  assert.ok(tokens.includes("--brand-green"));
  assert.equal(new Set(tokens).size, tokens.length);
  const css = fs.readFileSync(path.join(DIST, "styles.css"), "utf-8");
  const favicon = fs.readFileSync(path.join(DIST, "favicon.svg"), "utf-8");
  const [lightIcon, darkIcon] = favicon.split("@media (prefers-color-scheme: dark)");
  for (const [theme, selector] of [["light", ":root"], ["dark", ':root[data-theme="dark"]']]) {
    const colors = foundationDeclarations(css, selector);
    for (const token of tokens) assert.ok(colors.has(token), `missing ${theme} color for ${token}`);
    assert.equal(colors.get("--brand-green"), brandGreen(colors.get("--accent"), theme, colors.get("--accent-bright")));
    const icon = theme === "light" ? lightIcon : darkIcon;
    const themeIcon = fs.readFileSync(path.join(DIST, `favicon-${theme}.svg`), "utf-8");
    assert.ok(html.includes(`data-${theme}="/favicon-${theme}.svg?v=`));
    assert.ok(!themeIcon.includes("prefers-color-scheme"));
    for (const artwork of [icon, themeIcon]) {
      assert.ok(artwork.includes(`--tdb-disk: ${colors.get("--brand-green")};`));
      assert.ok(artwork.includes(`--tdb-branch: ${colors.get("--text")};`));
    }

    for (const [family, count, selected] of [
      ["blue", 9, "reef-blue"],
      ["green", 5, "lime-leaf"],
      ["red", 5, "blood-orange"],
      ["paper", 6, "soft-mint"],
    ]) {
      const row = html.split(`data-family="${family}"`)[1].split("</tr>")[0];
      const rowTokens = [...row.matchAll(/data-token="([^"]+)"/g)].map(([, token]) => token);
      const defaults = rowTokens.map((token) => colors.get(token));
      const options = html.match(new RegExp(`<button [^>]*data-${family}-preset="[^"]+"[^>]*>`, "g"));
      assert.equal(options.length, count);
      assert.deepEqual(options.filter((tag) => tag.includes('aria-pressed="true"')), [options[0]]);
      assert.ok(options[0].includes(`data-${family}-preset="${selected}"`));
      const scales = options.map((tag) => tag.match(new RegExp(`data-${theme}="([^"]+)"`))[1]);
      if (family === "paper" && theme === "dark") {
        assert.equal(scales[1], scales[2], "Mint and Lighter Ivory share their dark paper");
        assert.equal(new Set(scales).size, count - 1);
      } else {
        assert.equal(new Set(scales).size, count);
      }
      for (const scale of scales) assert.match(scale, /^#[\da-f]{6}( #[\da-f]{6}){3}$/i);
      assert.deepEqual(scales[0].split(" "), defaults, `${family} first paint should match the ${theme} preset`);
      assert.equal(scales[0], collections[defaultCollection][family][theme === "light" ? 2 : 3]);
      for (const hex of defaults) assert.ok(markdown.includes(hex));
      if (family !== "paper") {
        assert.equal(colors.get(rowTokens[0] + "-ink"), labelPair(defaults[0]).text);
      }
    }
  }
});

test("coordinated studio palettes keep the Pacific anchors in both themes", () => {
  const original = ["Pacific", "Lagoon", "Rainforest", "Hibiscus", "Atoll"];
  assert.deepEqual(Object.keys(collections), ["Sunrise Mix", "Sunrise", "Sunrise Triad", ...original]);
  const palettes = original.map((name) => collections[name]);
  for (const index of [2, 3]) {
    for (const { green, blue, red, paper } of palettes) {
      assert.equal(blue[index], blues[0][index]);
      assert.equal(paper[index], papers[1][index]);
      for (const family of [green, red]) assert.match(family[index], /^#[\da-f]{6}( #[\da-f]{6}){3}$/);
    }
    for (const key of ["green", "red"]) assert.equal(new Set(palettes.map((set) => set[key][index])).size, 5);
    const hues = ["green", "blue", "red"].map((k) => oklch(collections.Lagoon[k][index].split(" ")[0]).hue);
    const { best } = measureHarmony(hues);
    assert.equal(best.name, "Split-complementary");
    assert.ok(best.error < 1);
  }
});

test("studio actions, logo and benchmark columns follow the selected swatches", () => {
  const css = fs.readFileSync(path.join(DIST, "styles.css"), "utf-8");
  const studio = css.slice(css.indexOf("/* Color palette and live specimens"));
  const rule = (selector, source = studio) => {
    const start = source.indexOf(selector);
    assert.ok(start >= 0, `missing ${selector}`);
    return source.slice(start, source.indexOf("}", start));
  };
  for (const [name, token] of [["primary", "--accent"], ["blue", "--accent-secondary"], ["red", "--accent-red"]]) {
    const button = "\n.tactile-btn--" + name;
    assert.ok(rule(button, css).includes(`background: var(${token});`));
    assert.ok(rule(button + ":hover", css).includes(`background: var(${token}-hover);`));
  }
  const html = fs.readFileSync(path.join(DIST, "palette/index.html"), "utf-8");
  assert.equal(html.match(/id="studio-tree"/g)?.length, 1);
  assert.ok(html.includes('<use href="#studio-tree"'));
  assert.ok(rule("#studio-tree [data-node]", css).includes("fill: var(--brand-green)"));
  assert.ok(rule("#studio-tree g[mask] > path[stroke]", css).includes("stroke: var(--text)"));
  assert.ok(rule("#studio-tree g[mask] > path:not([stroke])", css).includes("fill: var(--text)"));
  assert.ok(rule(".brand-wordmark-db", css).includes("color: var(--brand-green)"));
  assert.ok(!rule(".brand-wordmark-db", css).includes("underline"));
  assert.ok(rule(".palette-mini thead th:last-child").includes("var(--accent)"));
  assert.ok(rule(".palette-mini tbody td:last-child").includes("var(--accent-tint)"));
  assert.ok(rule(".palette-mini tbody tr + tr th::before").includes("var(--accent-secondary)"));
  assert.ok(rule(".benchmark-query-table .ch-mode-label::before").includes("var(--accent-secondary)"));
  assert.ok(rule(".benchmark-query-table .ch-row--warm .ch-mode-label::before").includes("var(--accent-red)"));
  assert.ok(rule("th.bench-scan").includes("background: var(--accent-soft)"));
  assert.ok(rule("th.bench-auto").includes("background: var(--accent)"));
  const metrics = rule("td.bench-auto");
  assert.ok(metrics.includes("--metric-fill: var(--accent-tint)"));
  assert.ok(metrics.includes("--metric-hover: var(--accent-soft)"));
});

test("shared themes keep frame and layout geometry stable", () => {
  const css = fs.readFileSync(path.join(DIST, "styles.css"), "utf-8");
  const studio = css.slice(css.indexOf("/* Color palette and live specimens"));
  const darkTheme = foundationDeclarations(css, ':root[data-theme="dark"]');
  for (const [name, value] of darkTheme) {
    assert.doesNotMatch(value, /\d(?:px|rem|em)\b/, name);
  }
  assert.doesNotMatch(css, /:root[^{}]*:has\(\.palette-page\)/, "theme defaults must apply on every route");
  for (const [, selector, declarations] of studio.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
    if (!selector.includes("[data-theme")) continue;
    for (const declaration of declarations.split(";").map(s => s.trim()).filter(Boolean)) {
      assert.match(declaration, /^(?:--[\w-]+|color|background-color|border-color):/, selector);
      assert.doesNotMatch(declaration, /\d(?:px|rem|em)\b/, selector);
    }
  }

  const shared = css.split(":root, .palette-mini {")[1].split("}")[0];
  const dark = css.split(':root[data-theme="dark"] .palette-mini {')[1].split("}")[0];
  assert.ok(shared.includes("--shadow-hard: var(--border-hard);"));
  assert.equal(foundationDeclarations(css, ":root").get("--frame-width"), "2px");
  assert.ok(shared.includes("--frame-shadow: 3px 3px 0 var(--shadow-hard);"));
  for (const selector of [".tactile-btn", ".table-wrap", ".panel, .workbench, .code-sample, .statement, .metric-strip, details[data-ui]"]) {
    const frame = css.split(`\n${selector} {`)[1].split("}")[0];
    assert.match(frame, /border: var\(--frame-width\) solid var\(--border-hard\);/);
    assert.match(frame, /box-shadow: var\(--frame-shadow\);/);
  }
  assert.ok(dark.includes("--border-hard: color-mix(in srgb, var(--text) 20%, var(--surface));"));
  assert.ok(dark.includes("--control-edge: color-mix(in srgb, var(--text) 42%, var(--surface));"));
  assert.ok(dark.includes("--shadow-hard: color-mix(in srgb, var(--bg) 50%, var(--shadow-ink));"));
  assert.ok(dark.includes("--grid-rule: var(--rule-strong);"));
  const frame = studio.split("}").find(rule => rule.includes("box-shadow: var(--frame-shadow);") && rule.includes(".palette-sheet"));
  assert.ok(frame.includes("border: var(--frame-width) solid var(--border-hard);"));
  for (const selector of [
    ".palette-sheet", ".table-wrap", ".label-ratios", ".palette-mini",
    ".semantic-callout", ".mini-footer span", ".tactile-btn", ".compare-label select",
    ".palette-collections button", ".palette-presets button", ".brand-swatch",
  ]) {
    assert.ok(frame.includes(selector), selector);
  }
  assert.ok(shared.includes("--cell-bg: var(--surface);"));
  assert.ok(dark.includes("--cell-bg: var(--bg);"));
  assert.ok(dark.includes("--cell-ink: var(--on-canvas, var(--text));"));
  assert.ok(studio.includes("background: var(--metric-fill, var(--cell-bg));"));
  assert.ok(studio.includes("color: var(--metric-text, var(--cell-ink));"));
});

test("studio selections share square dividers and follow the outer corners in both themes", () => {
  const css = fs.readFileSync(path.join(DIST, "styles.css"), "utf-8");
  const segment = suffix => css.split(".palette-format button" + suffix + " {")[1].split("}")[0];
  assert.ok(segment("").includes("border: var(--frame-width) solid var(--border-hard);"));
  assert.match(segment(""), /border-radius: inherit;/);
  for (const edge of ["top", "bottom"]) {
    assert.ok(segment(":not(:last-child)").includes("border-" + edge + "-right-radius: 0;"));
    assert.ok(segment(" + button").includes("border-" + edge + "-left-radius: 0;"));
  }
  assert.ok(segment(" + button").includes("margin-left: calc(-1 * var(--frame-width));"));
  const selected = segment('[aria-pressed="true"]');
  assert.doesNotMatch(selected, /border-radius|box-shadow/);
  assert.match(selected, /border-color: var\(--selection-edge\);/);
  assert.match(selected, /z-index: 1;/);
});

function comparisonTable(section) {
  const table = section.match(/<table[^>]+class="[^"]*\bbenchmark-query-table\b[^"]*"[^>]*>([\s\S]*?)<\/table>/);
  assert.ok(table, "missing shared benchmark table");
  const headings = [...table[1].matchAll(/<th scope="col"[^>]*>([\s\S]*?)<\/th>/g)]
    .map(m => m[1].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim());
  assert.deepEqual(headings.slice(2), ["ClickHouse Baseline", "TreeDB JSONBench Column scan", "TreeDB Auto Default · Aggregate metadata"]);
  assert.match(section, /<div[^>]+class="[^"]*\bbenchmark-table-wrap\b[^"]*"[^>]+role="region"[^>]+tabindex="0"/);
  return table[1];
}

function tableReadings(table) {
  return [...table.matchAll(/<tbody class="ch-query-group">([\s\S]*?)<\/tbody>/g)].map(([, group]) => {
    const id = group.match(/class="ch-query-tag"[^>]*>(Q\d+)<\/span>/)[1];
    const rows = [...group.matchAll(/<tr class="ch-row--(\w+)">([\s\S]*?)<\/tr>/g)];
    return [id, ...rows.map(([, cache, row]) => {
      const cells = [...row.matchAll(/<td class="num([^"]*)">([\s\S]*?)<\/td>/g)];
      assert.deepEqual(cells.map(m => m[1].trim()), ["", "bench-scan", "bench-auto"]);
      return [cache, ...cells.map(([, , cell]) => {
        const ms = cell.match(/class="bench-time">([\d.,]+)<span class="ch-unit"> ms<\/span>/)[1];
        const speed = cell.match(/class="bench-speed">([\d.,]+)×/);
        if (!speed) return ms;
        const bar = Number(cell.match(/--gain:([\d.]+)%/)[1]);
        assert.ok(Math.abs(bar - 25 * Math.log10(Number(speed[1].replaceAll(",", "")))) < 0.01);
        return [ms, speed[1]];
      })];
    })];
  });
}

function expectedReadings(queries, stage = "postLoad") {
  return queries.map((query) => [
    query.id,
    ...["warm", "cold"].map(cache => {
      const { clickhouse, [stage]: { scan, auto } } = query[cache];
      return [cache, clickhouse, [scan.ms, scan.ratio], [auto.ms, auto.ratio]];
    }),
  ]);
}

function sqlDisclosures(table, queries) {
  const all = table.match(/<button[^>]+data-sql-toggle-all[^>]+aria-controls="([^"]+)"/);
  const disclosures = queries.filter(query => query.shortSql);
  assert.equal(all?.[1].split(" ").length, disclosures.length);
  all[1].split(" ").forEach((id) => {
    assert.match(table, new RegExp(`<pre[^>]+id="${id}"[^>]+hidden`));
    assert.match(table, new RegExp(`<button[^>]+aria-controls="${id}"[^>]+aria-label="Expand full SQL`));
  });
}

test("Studio and production pair each query mode with the same cache, time and ratio", () => {
  const html = fs.readFileSync(path.join(DIST, "palette/index.html"), "utf-8");
  const section = html.split('id="table-specimens"')[1].split("</section>")[0];
  assert.ok(section.startsWith(' aria-labelledby="table-heading" data-layout="stacked"'));
  assert.deepEqual([...section.matchAll(/data-bench-layout="(\w+)" aria-pressed="(\w+)"/g)].map(m => m.slice(1)),
    [["stacked", "true"], ["paired", "false"], ["bars", "false"]]);
  const sample = comparisonTable(section);
  assert.deepEqual(tableReadings(sample), expectedReadings(studioQueries));
  sqlDisclosures(sample, studioQueries);

  const benchmarks = fs.readFileSync(path.join(DIST, "benchmarks/index.html"), "utf-8");
  const fullSection = benchmarks.split('id="json-analytics-1000m"')[1].split("</section>")[0];
  assert.doesNotMatch(fullSection, /data-bench-layout/);
  const production = comparisonTable(fullSection);
  assert.deepEqual(tableReadings(production), expectedReadings(clickhouseQueries));
  sqlDisclosures(production, clickhouseQueries);

  const compacted = fullSection.split('id="json-compaction"')[1].split("</details>")[0];
  assert.deepEqual(tableReadings(comparisonTable(compacted)), expectedReadings(clickhouseQueries, "compacted"));
  assert.doesNotMatch(compacted, /data-sql-toggle/);

  const previews = html.split('id="compare"')[1].split("</section>")[0];
  const tables = [...previews.matchAll(/<table data-layout="stacked"[^>]*>([\s\S]*?)<\/table>/g)];
  assert.equal(tables.length, 2);
  for (const [, table] of tables) {
    const times = [...table.matchAll(/class="bench-time">([\d.,]+)<span class="ch-unit"> ms<\/span>/g)].map(m => m[1]);
    const speeds = [...table.matchAll(/class="bench-speed">([\d.,]+)×/g)].map(m => m[1]);
    const q1 = clickhouseQueries[0];
    assert.deepEqual(times, [q1.warm.clickhouse, q1.warm.postLoad.auto.ms, q1.cold.clickhouse, q1.cold.postLoad.auto.ms]);
    assert.deepEqual(speeds, [q1.warm.postLoad.auto.ratio, q1.cold.postLoad.auto.ratio]);
  }
});

test("notice icons and button hovers share Bright while notices use Base and badges use Soft", () => {
  const html = fs.readFileSync(path.join(DIST, "palette/index.html"), "utf-8");
  const css = fs.readFileSync(path.join(DIST, "styles.css"), "utf-8");
  const aliases = css.split(":root, .palette-mini {")[1].split("}")[0];
  assert.ok(html.includes('<th scope="col">Bright</th>'));
  for (const [name, token] of [["green", "--accent"], ["blue", "--accent-secondary"], ["red", "--accent-red"]]) {
    assert.ok(html.includes(`data-token="${token}-bright"`));
    for (const role of ["hover", "icon"]) {
      assert.ok(aliases.includes(`${token}-${role}: var(${token}-bright);`));
      assert.ok(!html.includes(`data-token="${token}-${role}"`));
    }
    const badge = css.split(`.semantic-pill--${name} {`)[1].split("}")[0];
    assert.ok(badge.includes(`background: var(${token}-soft)`));
    const rule = css.split(`.semantic-callout--${name} {`)[1].split("}")[0];
    assert.ok(rule.includes(`background: var(${token})`));
    assert.ok(rule.includes(`color: var(${token}-ink)`));
    const notice = html.split(`class="semantic-callout semantic-callout--${name}"`)[1].split("</div>")[0];
    assert.ok(notice.includes(`fill="var(${token}-icon)" stroke="var(${token}-icon-ink, var(${token}-ink))"`));
  }
});

test("button, badge and notice labels meet normal text contrast without changing the swatch", () => {
  function check(fill, preferred) {
    const pair = labelPair(fill, preferred);
    assert.equal(pair.fill, fill);
    const [a, b] = [luminance(pair.text), luminance(pair.fill)].sort((x, y) => x - y);
    assert.equal(pair.contrast, (b + 0.05) / (a + 0.05));
    assert.ok(pair.contrast >= 4.5, `${pair.text} on ${pair.fill} below 4.5`);
    return pair;
  }
  for (const index of [2, 3]) {
    for (const palette of Object.values(collections)) {
      const [canvas, recessed, surface, text] = palette.paper[index].split(" ");
      for (const bg of [canvas, recessed, surface]) check(bg, text);
      for (const row of [palette.green, palette.blue, palette.red]) {
        const [base, bright, soft, tint] = row[index].split(" ");
        const normal = check(base);
        const over = check(bright);
        if (palette === collections[defaultCollection]) {
          assert.equal(normal.text, "#000000");
          assert.equal(normal.text, over.text);
          assert.notEqual(normal.fill, over.fill);
        }
        for (const bg of [soft, tint]) check(bg, text);
      }
    }
  }
  for (const fill of ["#ffffff", "#000000", "#777777", "#757575", "#ffff00", "#0000ff"]) {
    check(fill, fill);
    check(fill);
  }
});

test("brand green scales HSL lightness by 70% across the midpoint and at neutral endpoints", () => {
  assert.equal(brandGreen("#47d52a"), "#31951d");
  assert.equal(brandGreen("#00ff00"), "#00b200");
  // Preserve full saturation both when crossing 50% lightness and when staying above it.
  assert.equal(brandGreen("#66ff66"), "#00f900");
  assert.equal(brandGreen("#80ff80"), "#0dff0d");
  assert.equal(brandGreen("#000000"), "#000000");
  assert.equal(brandGreen("#ffffff"), "#b2b2b2");
  assert.equal(brandGreen("#808080"), "#595959");
});

test("dark brand green steps above the active Bright swatch and stops at white", () => {
  assert.equal(brandGreen("#47d52a", "dark"), "#b0ffa3");
  for (const bright of ["#65f04d", "#0d77ce", "#777777", "#fffafa", "#ffffff"]) {
    const brand = brandGreen("#47d52a", "dark", bright);
    const target = Math.min(1, oklch(bright).lightness + 0.08);
    assert.ok(Math.abs(oklch(brand).lightness - target) < 0.002, brand);
  }
});

test("harmonized paper keeps Canvas and uses the active accents for low-chroma fills and ink", () => {
  const defaults = ["#fafffa", "#47d52a", "#3f9af6", "#ce5e4b"];
  const result = harmonizePaper(...defaults);
  assert.deepEqual(result, ["#fafffa", "#f4ebce", "#ffffff", "#091018"]);
  const dark = harmonizePaper("#0f1419", "#7dd36f", "#82bcfc", "#ee8774");
  assert.deepEqual(dark, ["#0f1419", "#242e35", "#182128", "#e8eff7"]);
  const [, recessed, surface] = dark.map(oklch);
  assert.ok(Math.abs(recessed.chroma - surface.chroma) < 0.003);
  assert.ok(Math.abs(recessed.lightness - surface.lightness - 0.05) < 0.003);
  assert.deepEqual(harmonizePaper("#f1fff0", ...defaults.slice(1)), ["#f1fff0", "#efe9ca", "#fafffc", "#091018"]);
  for (const i of [1, 2, 3]) {
    const edited = [...defaults];
    edited[i] = "#808080";
    assert.notDeepEqual(harmonizePaper(...edited), result);
  }
  for (const palette of Object.values(collections)) {
    for (const index of [2, 3]) {
      const base = (family) => palette[family][index].split(" ")[0];
      const row = harmonizePaper(base("paper"), base("green"), base("blue"), base("red"));
      if (palette === collections[defaultCollection]) assert.equal(row.join(" "), palette.paper[index]);
      assert.equal(row[0], base("paper"));
      assert.equal(new Set(row).size, 4);
      assert.ok(row.slice(1).every((hex) => oklch(hex).chroma < 0.05));
      for (const bg of row.slice(0, 3)) assert.equal(labelPair(bg, row[3]).text, row[3]);
    }
  }
});

test("harmonized text clears 4.5 on all three rounded backgrounds, including custom mid-tones", () => {
  const grays = Array.from({ length: 256 }, (_, n) => "#" + n.toString(16).padStart(2, "0").repeat(3));
  for (const canvas of [...grays, "#ff00ff", "#0000ff", "#00ff00", "#6a7667"]) {
    for (const accents of [["#808080", "#000000", "#ffffff"], ["#ff0000", "#ffff00", "#00ffff"]]) {
      const row = harmonizePaper(canvas, ...accents);
      assert.equal(row[0], canvas);
      assert.notEqual(row[1], row[2]);
      for (const bg of row.slice(0, 3)) {
        const [low, high] = [luminance(bg), luminance(row[3])].sort((a, b) => a - b);
        assert.ok((high + 0.05) / (low + 0.05) >= 4.5, row.join(" "));
      }
    }
  }
});

test("Sunrise and Sunrise Triad share Base and Bright across themes while Soft and Tint adapt", () => {
  for (const name of ["Sunrise", "Sunrise Triad"]) {
    for (const key of ["green", "blue", "red"]) {
      const [, , light, dark] = collections[name][key];
      const [base, bright, soft, tint] = light.split(" ");
      const stops = dark.split(" ");
      assert.deepEqual(stops.slice(0, 2), [base, bright]);
      assert.notEqual(stops[2], soft);
      assert.notEqual(stops[3], tint);
    }
  }
});

test("Sunrise Mix softens dark accents without shifting the light palette's hues", () => {
  const mix = collections["Sunrise Mix"];
  for (const key of ["green", "blue", "red"]) {
    const [, , light, dark] = mix[key];
    const daytime = oklch(light.split(" ")[0]);
    const [base, bright] = dark.split(" ");
    const night = oklch(base);
    assert.ok(Math.abs(daytime.hue - night.hue) < 0.5, key);
    assert.ok(night.lightness > daytime.lightness && night.chroma < daytime.chroma, key);
    assert.equal(bright, accentScale(base, "dark")[1]);
  }
});

test("Sunrise keeps the exact light palette and refines hue spacing around the same green", () => {
  const sunrise = collections.Sunrise;
  assert.deepEqual(Object.values(sunrise).map((row) => row[2]), [
    "#47d52a #65f04d #ccecc7 #edf9eb",
    "#00a0f0 #54b9ff #c7e6fe #edf7ff",
    "#c55316 #e16c36 #ffd8c8 #fff2ed",
    "#f1fff0 #ececc6 #ffffff #0e0e0e",
  ]);
  const mix = collections["Sunrise Mix"];
  assert.deepEqual(mix.red[2].split(" "), accentScale("#ce5e4b", "light"));
  assert.deepEqual(collections["Sunrise Triad"].paper, sunrise.paper);
  assert.equal(mix.paper[2].split(" ")[0], "#fafffa");
  assert.equal(mix.paper[3].split(" ")[0], "#0f1419");
  assert.equal(mix.green[2], sunrise.green[2]);
  assert.deepEqual(collections["Sunrise Triad"].green, sunrise.green);
  for (const index of [2, 3]) {
    const errors = [sunrise, mix, collections["Sunrise Triad"]].map((set) => {
      const hues = ["green", "blue", "red"].map((key) => oklch(set[key][index].split(" ")[0]).hue);
      const { best } = measureHarmony(hues);
      assert.equal(best.name, "Triadic");
      return best.error;
    });
    assert.ok(Math.abs(errors[0] - 27.8) < 0.5);
    assert.ok(errors[2] < errors[1] && errors[1] < errors[0]);
    assert.ok(errors[2] < 0.5);
  }
});

test("studio hex input is validated and the generated accent keeps the exact base", () => {
  assert.equal(parseHex(" #efA "), "#eeffaa");
  assert.equal(parseHex("E200Aa"), "#e200aa");
  for (const bad of ["", "#af", "#abcd", "#AB123G", "##ffeeff", "#1234567"]) assert.equal(parseHex(bad), null);
  for (const theme of ["light", "dark"]) {
    for (const hex of ["#ffffff", "#000000", "#ff0000", "#0000ff", "#808080", "#0e789c"]) {
      const scale = accentScale(hex, theme);
      assert.equal(scale[0], hex);
      assert.equal(scale.length, 4);
      for (const stop of scale) {
        assert.match(stop, /^#[\da-f]{6}$/);
        if (oklch(hex).chroma < 0.0001) assert.ok(oklch(stop).chroma < 0.0001);
      }
    }
  }
});

test("area weights include the canvas, normalize by total and allow a zero mix", () => {
  const colors = ["#2d9e2c", "#0e789c", "#c93531", "#fbfbee"].map(oklch);
  const mix = weightedMix(colors, [0, 1, 0, 3]);
  assert.deepEqual(mix.shares, [0, 0.25, 0, 0.75]);
  for (const key of ["lightness", "chroma"]) assert.equal(mix[key], (colors[1][key] + 3 * colors[3][key]) / 4);
  assert.equal(weightedMix(colors, [0, 0, 0, 0]), null);
});

test("harmony recognizes rotated, reordered and zero-crossing hue patterns", () => {
  for (const [hues, name] of [
    [[350, 110, 230], "Triadic"],
    [[30, 330, 180], "Split-complementary"],
    [[20, 350, 320], "Analogous"],
  ]) {
    const { best, points } = measureHarmony(hues);
    assert.equal(best.name, name);
    assert.equal(best.error, 0);
    assert.deepEqual(points.map((p) => p.ideal), hues);
  }
  assert.throws(() => measureHarmony([0, 1]), RangeError);
  assert.throws(() => measureHarmony([0, 1, NaN]), RangeError);
});

test("harmony compares actual gaps with the displayed target triangle in both themes", () => {
  for (const theme of [2, 3]) {
    for (const green of greens) for (const blue of blues) for (const red of reds) {
      const hues = [green, blue, red].map((option) => oklch(option[theme].split(" ")[0]).hue);
      const { best, points } = measureHarmony(hues);
      const sum = points.reduce((total, p) => total + p.gap, 0);
      assert.ok(Math.abs(sum - 360) < 1e-8);
      for (const p of points) {
        const gap = (points[p.next].ideal - p.ideal + 360) % 360;
        assert.ok(Math.abs(gap - p.target) < 1e-8);
      }
      if (green === greens[0] && red[0] === "crimson-lighter" && blue[0] === "pacific-teal") {
        assert.equal(best.name, "Split-complementary");
        assert.deepEqual(points.map((p) => p.target), [60, 150, 150]);
        assert.equal(best.error.toFixed(1), theme === 2 ? "22.7" : "22.8");
      }
      if (blue[0] === "fjord") assert.equal(best.name, "Triadic");
    }
  }
});

test("green, crimson and ivory stay within a small OKLab step of each original swatch", () => {
  function lab(hex) {
    const { lightness, chroma, hue } = oklch(hex);
    const angle = hue * Math.PI / 180;
    return [lightness, chroma * Math.cos(angle), chroma * Math.sin(angle)];
  }
  for (const [original, ...variants] of [greens, reds, papers]) {
    for (const theme of [2, 3]) {
      const base = original[theme].split(" ").map(lab);
      for (const variant of variants) {
        variant[theme].split(" ").map(lab).forEach((color, i) => {
          const distance = Math.hypot(...color.map((v, j) => v - base[i][j]));
          assert.ok(distance < 0.02, `${variant[1]} swatch ${i} drifted by ${distance}`);
        });
      }
    }
  }
});

test("each product serves its own short guide and shares the complete machine reference", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();
  const { goQuickstart, goResult } = await import("../src/data/go.mjs");
  const { autoSetup } = await import("../src/data/setup.ts");
  const { prompts } = await import("../src/content/agent-examples.ts");
  const { atlasSearch } = await import("../src/data/atlas.mjs");
  for (const [host, index] of [["treedb.ai", "agents-llms.txt"], ["treedb.dev", "llms.txt"]]) {
    for (const [url, file] of [["llms.txt", index], ["llms-full.txt", "llms-full.txt"]]) {
      const body = fs.readFileSync(path.join(DIST, file), "utf8");
      for (const method of ["GET", "HEAD"]) {
        const req = new Request(`https://${host}/${url}?via=setup`, { method, headers: { Accept: "text/markdown" } });
        const res = await worker.handleRequest(req, env);
        assert.equal(res.status, 200, req.url);
        assert.equal(res.headers.get("Content-Type"), "text/plain; charset=utf-8");
        assert.equal(res.headers.get("Cache-Control"), "public, max-age=300");
        assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
        assert.equal(await res.text(), method === "GET" ? body : "");
      }
      assert.ok(body.includes(atlasSearch) && body.includes("https://treedb.dev/object-storage#wasm-build"));
      assert.doesNotMatch(body, /Mandatory Agent Directive|Mandatory TreeDB MCP Operating Protocol/);
      if (url === "llms-full.txt") {
        assert.ok(body.includes(goQuickstart[1].code) && body.includes(autoSetup));
        assert.ok(body.includes(fs.readFileSync("src/content/agent-tools.md", "utf8").trim()));
      } else {
        assert.ok(body.includes(`https://${host}/llms-full.txt`));
        if (host === "treedb.ai") {
          assert.match(body, /^# TreeDB for Agents/);
          assert.ok(body.includes(autoSetup) && body.includes(prompts[0].code));
          assert.ok(body.includes("zero commit lag") && body.includes("https://treedb.dev/llms.txt"));
          assert.ok(!body.includes(goQuickstart[1].code));
        } else {
          assert.match(body, /^# TreeDB — An embedded database for Go/);
          for (const { code } of goQuickstart) assert.ok(body.includes(code));
          assert.ok(body.includes(goResult) && body.includes("https://treedb.ai/llms.txt"));
          assert.ok(!body.includes(autoSetup));
        }
      }
    }
  }
  const legacy = await worker.handleRequest(new Request("https://treedb.dev/agents"), env);
  assert.match(await legacy.text(), /href="https:\/\/treedb\.ai\/llms\.txt"/);
});

test("the agent domain serves the agent page, Markdown and local dependencies directly", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();
  const get = (path, init) => worker.handleRequest(new Request("https://treedb.ai" + path, init), env);
  const agents = fs.readFileSync(path.join(DIST, "agents/index.html"), "utf8");
  const homepage = fs.readFileSync(path.join(DIST, "agent-home/index.html"), "utf8");
  for (const path of ["/", "/?utm=hn", "/?go-get=1"]) {
    const res = await get(path);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("Vary"), "Accept");
    assert.equal(res.headers.get("X-Frame-Options"), "DENY");
    const home = await res.text();
    assert.ok(home !== agents, "treedb.ai needs its own Cyber Neon document");
    assert.equal(home, homepage);
    assert.equal(res.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
    assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
  }
  const legacy = await worker.handleRequest(new Request("https://treedb.dev/agents"), env);
  assert.equal(legacy.status, 200, "avoid a redirect loop with the old cached .ai redirect");
  assert.equal(await legacy.text(), agents);
  for (const marker of ['rel="canonical" href="https://treedb.ai/"', 'property="og:url" content="https://treedb.ai/"', '"url":"https://treedb.ai/"']) {
    assert.ok(agents.includes(marker), marker);
    assert.ok(homepage.includes(marker), marker);
  }
  for (const path of ["/", "/index.md", "/agents.md"]) {
    const res = await get(path, { headers: { Accept: "text/markdown" } });
    assert.equal(res.status, 200);
    if (path === "/") assert.equal(res.headers.get("Vary"), "Accept");
    assert.match(res.headers.get("Content-Type"), /^text\/markdown/);
    assert.equal(await res.text(), fs.readFileSync(DIST + "/agents.md", "utf8"));
  }
  for (const path of ["/install.sh", "/llms-full.txt", "/styles.css", "/app.js", "/favicon-dark.svg", "/favicon-light.svg", "/fonts/SourceSansPro-Regular.otf"]) {
    const res = await get(path);
    assert.equal(res.status, 200, path);
    assert.deepEqual(Buffer.from(await res.arrayBuffer()), fs.readFileSync(DIST + path), path);
  }
  for (const accept of ["text/html", "text/markdown"]) {
    const res = await get("/", { method: "HEAD", headers: { Accept: accept } });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("Vary"), "Accept");
    assert.equal(res.headers.get("X-Frame-Options"), "DENY");
    assert.ok(res.headers.get("Content-Type").startsWith(accept));
    assert.equal(await res.text(), "");
  }
});

test("the Cyber Neon homepage keeps agent links, setup instructions and evaluation evidence", () => {
  const home = fs.readFileSync(path.join(DIST, "agent-home/index.html"), "utf8");
  const legacy = fs.readFileSync(path.join(DIST, "agents/index.html"), "utf8");
  const values = (html, re) => [...html.matchAll(re)].map(match => match[1]);
  const ids = values(home, /\sid="([^"]+)"/g);
  assert.equal(ids.length, new Set(ids).size);
  for (const id of values(legacy, /\sid="([^"]+)"/g)) assert.ok(ids.includes(id), id);
  for (const href of values(legacy, /<a [^>]*?href="([^"]+)"/g)) {
    assert.ok(home.includes('href="' + href + '"'), href);
  }
  for (const pattern of [
    /<pre\b[^>]*>(.*?)<\/pre>/gs, /data-copy-text="([^"]*)"/g,
    /<script type="application\/ld\+json">(.*?)<\/script>/gs,
    /<section id="agent-benchmarks"[^>]*>(.*?)<\/section>/gs,
  ]) {
    const previous = values(legacy, pattern);
    assert.ok(previous.length, String(pattern));
    assert.deepEqual(values(home, pattern), previous, String(pattern));
  }
  assert.match(home, /<h1>Local code search<br\s*\/?>\s*<span>and memory\.<\/span><\/h1>/);
  assert.match(home, /class="trace".*id="trace-title".*id="setup".*id="how-it-works".*id="public-search"/s);
  for (const page of [home, legacy]) {
    assert.match(page, /TreeDB for Agents · Pre-alpha.*<h1>.*Local CLI and MCP server for macOS and Linux/s);
    assert.match(page, /<h1>.*href="#setup"[^>]*>.*?Install TreeDB.*?href="#trace-title"[^>]*>See an example.*?id="trace-title"/s);
    assert.ok(page.includes('href="https://github.com/snissn/treedb-repo-mcp/releases/latest"'));
    assert.doesNotMatch(page, /VacuumIndexOnline|pull\/7287|vacuum_online/);
  }
  assert.match(home, /rel="alternate" type="text\/markdown" href="\/agents\.md"/);
  assert.match(home, /googletagmanager\.com\/gtm\.js\?id=GTM-K5V8HL2L/);
  assert.doesNotMatch(home, /name="go-import"|name="robots" content="noindex"/);
  assert.doesNotMatch(legacy, /data-agent-mode|\/agent-home\//);
});

test("the Worker serves the agent home styles only on treedb.ai", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();
  const css = fs.readFileSync(DIST + "/agent-home/home.css", "utf8");
  assert.doesNotMatch(css, /(?:transition|animation)[\w-]*\s*:|@keyframes/);
  for (const method of ["GET", "HEAD"]) {
    const get = url => worker.handleRequest(new Request("https://" + url, { method }), env);
    const asset = await get("treedb.ai/agent-home/home.css");
    assert.equal(asset.status, 200);
    assert.equal(await asset.text(), method === "HEAD" ? "" : css);
    const missing = fs.readFileSync(DIST + "/404.html", "utf8");
    for (const path of ["/agent-home", "/agent-home/", "/agent-home/index.html", "/agent-home/home.css"]) {
      const res = await get("treedb.dev" + path);
      assert.equal(res.status, 404, path);
      assert.equal(res.headers.get("Location"), null, path);
      assert.equal(await res.text(), method === "HEAD" ? "" : missing);
    }
  }
});

test("the agent palette and its assets stay isolated from the database site", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();
  const get = (host, path, init) => worker.handleRequest(new Request("https://treedb." + host + path, init), env);
  const studio = fs.readFileSync(DIST + "/agent-palette/index.html", "utf8");
  assert.match(studio, /rel="canonical" href="https:\/\/treedb\.ai\/palette"/);
  assert.match(studio, /name="robots" content="noindex"/);
  for (const path of ["/palette", "/pallette", "/palette/", "/pallette/?draft=1"]) {
    for (const method of ["GET", "HEAD"]) {
      const response = await get("ai", path, { method, headers: { Accept: "text/markdown, text/html" } });
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get("X-Frame-Options"), "DENY");
      assert.match(response.headers.get("Content-Type"), /^text\/html/);
      assert.equal(await response.text(), method === "GET" ? studio : "");
    }
  }
  const assets = [
    "studio.css", "studio.js", "theme.js", "fonts.css", "font-licenses.txt", "space-grotesk.woff2",
    "ibm-plex-mono.woff2", "source-sans-400.woff2", "source-sans-600.woff2", "source-sans-700.woff2",
  ].map(file => "/agent-palette/" + file);
  for (const path of [...assets, "/palette-colors.js"]) {
    for (const method of ["GET", "HEAD"]) {
      const response = await get("ai", path, { method });
      assert.equal(response.status, 200, path);
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), method === "GET" ? fs.readFileSync(DIST + path) : Buffer.alloc(0));
    }
  }
  const missing = fs.readFileSync(DIST + "/404.html", "utf8");
  for (const path of ["/agent-palette", "/agent-palette/", "/agent-palette/index.html", ...assets]) {
    for (const method of ["GET", "HEAD"]) {
      const response = await get("dev", path, { method });
      assert.equal(response.status, 404, path);
      assert.equal(response.headers.get("Location"), null);
      assert.equal(await response.text(), method === "GET" ? missing : "");
    }
  }
});

test("domain aliases preserve links across the two sites", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();
  for (const [from, to] of [
    ["www.treedb.ai/?src=hn", "treedb.ai/?src=hn"],
    ["treedb.ai/agents/?src=hn", "treedb.ai/?src=hn"],
    ["treedb.ai/agents/index.html?src=hn", "treedb.ai/?src=hn"],
    ["treedb.ai/index.html?from=share", "treedb.ai/?from=share"],
    ["treedb.ai/agents", "treedb.ai/"],
    ["treedb.ai/docs?ref=pi", "treedb.dev/docs?ref=pi"],
    ["treedb.ai/benchmarks", "treedb.dev/benchmarks"],
    ["treedb.ai/install", "treedb.ai/install.sh"],
  ]) {
    const res = await worker.handleRequest(new Request("https://" + from), env);
    assert.equal(res.status, 301);
    assert.equal(res.headers.get("Location"), "https://" + to);
  }
  const r5 = await worker.handleRequest(new Request("https://treedb.cloud/pricing"), env);
  assert.equal(r5.status, 301);
  assert.equal(r5.headers.get("Location"), "https://treedb.dev/");

  const r6 = await worker.handleRequest(new Request("https://www.treedb.dev/benchmarks?tab=xerj"), env);
  assert.equal(r6.status, 301);
  assert.equal(r6.headers.get("Location"), "https://treedb.dev/benchmarks?tab=xerj");
});

test("Go vanity metadata stays reserved and redirects readers to published packages", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();

  const rootRes = await worker.handleRequest(new Request("https://treedb.dev/?go-get=1"), env);
  assert.equal(rootRes.status, 200);
  const rootBody = await rootRes.text();
  assert.match(rootBody, /<meta name="go-import" content="treedb\.dev git https:\/\/github\.com\/snissn\/treedb">/);
  const published = `https://pkg.go.dev/github.com/snissn/gomap@${goVersion}/TreeDB`;
  assert.ok(rootBody.includes(`content="0; url=${published}"`));
  const source = '<meta name="go-source" content="treedb.dev https://github.com/snissn/treedb ';
  assert.ok(rootBody.includes(source));

  for (const [route, suffix] of [
    ["/collections", "/collections"], ["/nativewire/", "/nativewire"], ["/TreeDB/db", "/db"],
    ["/TreeDB/", ""], ["/unknown", "#section-directories"], ["/db//", "#section-directories"],
  ]) {
    const res = await worker.handleRequest(new Request(`https://treedb.dev${route}?go-get=1`), env);
    assert.equal(res.status, 200);
    const body = await res.text();
    assert.match(body, /<meta name="go-import" content="treedb\.dev git https:\/\/github\.com\/snissn\/treedb">/);
    assert.ok(body.includes(source));
    assert.ok(body.includes(`content="0; url=${published}${suffix}"`), route);
    assert.ok(body.includes(`href="${published}${suffix}"`), route);
  }

  const headRes = await worker.handleRequest(new Request("https://treedb.dev/nativewire?go-get=1", { method: "HEAD" }), env);
  assert.equal(headRes.status, 200);
  assert.equal(await headRes.text(), "");

  const postRes = await worker.handleRequest(new Request("https://treedb.dev/?go-get=1", { method: "POST" }), env);
  assert.equal(postRes.status, 405);

  const xssRes = await worker.handleRequest(new Request("https://treedb.dev/%22%3E%3Cscript%3E?go-get=1"), env);
  const xssBody = await xssRes.text();
  assert.ok(!xssBody.includes("<script>"), "must strip unsafe characters from subpath");
});

test("static pages, /install alias, /install.sh, and /llms.txt serve with security headers", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();

  const aliasRes = await worker.handleRequest(new Request("https://treedb.dev/install"), env);
  assert.equal(aliasRes.status, 301);
  assert.equal(aliasRes.headers.get("Location"), "https://treedb.dev/install.sh");

  const shRes = await worker.handleRequest(new Request("https://treedb.dev/install.sh"), env);
  assert.equal(shRes.status, 200);
  assert.equal(shRes.headers.get("Content-Type"), "text/plain; charset=utf-8");
  assert.equal(shRes.headers.get("X-Content-Type-Options"), "nosniff");
  assert.match(await shRes.text(), /^#!\/bin\/sh/);

  const llmsRes = await worker.handleRequest(new Request("https://treedb.dev/llms.txt"), env);
  assert.equal(llmsRes.status, 200);
  assert.equal(llmsRes.headers.get("Content-Type"), "text/plain; charset=utf-8");
  assert.match(await llmsRes.text(), /treedb-repo-mcp/);

  const agentsRes = await worker.handleRequest(new Request("https://treedb.dev/agents"), env);
  assert.equal(agentsRes.status, 200);
  assert.equal(agentsRes.headers.get("X-Frame-Options"), "DENY");
  assert.equal(agentsRes.headers.get("Vary"), "Accept");
  assert.match(await agentsRes.text(), /TreeDB for Agents/);

  const objRes = await worker.handleRequest(new Request("https://treedb.dev/object-storage"), env);
  assert.equal(objRes.status, 200);
  assert.equal(objRes.headers.get("X-Frame-Options"), "DENY");
  assert.equal(objRes.headers.get("Vary"), "Accept");
  assert.match(await objRes.text(), /Search a remote index in your browser\./);

  const objMdDirectRes = await worker.handleRequest(new Request("https://treedb.dev/object-storage.md"), env);
  assert.equal(objMdDirectRes.status, 200);
  assert.equal(objMdDirectRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.match(await objMdDirectRes.text(), /^# Object storage in the browser and Go/);

  const objMdNegRes = await worker.handleRequest(
    new Request("https://treedb.dev/object-storage", { headers: { Accept: "text/markdown, text/plain;q=0.9" } }),
    env,
  );
  assert.equal(objMdNegRes.status, 200);
  assert.equal(objMdNegRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.equal(objMdNegRes.headers.get("Vary"), "Accept");
  assert.match(await objMdNegRes.text(), /^# Object storage in the browser and Go/);

  const llmsFullRes = await worker.handleRequest(new Request("https://treedb.dev/llms-full.txt"), env);
  assert.equal(llmsFullRes.status, 200);
  assert.equal(llmsFullRes.headers.get("Content-Type"), "text/plain; charset=utf-8");
  assert.match(await llmsFullRes.text(), /Complete Machine Reference/);

  const mdDirectRes = await worker.handleRequest(new Request("https://treedb.dev/agents.md"), env);
  assert.equal(mdDirectRes.status, 200);
  assert.equal(mdDirectRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.match(await mdDirectRes.text(), /^# TreeDB for Agents/);

  const mdNegRes = await worker.handleRequest(
    new Request("https://treedb.dev/agents", { headers: { Accept: "text/markdown, text/plain;q=0.9" } }),
    env,
  );
  assert.equal(mdNegRes.status, 200);
  assert.equal(mdNegRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.equal(mdNegRes.headers.get("Vary"), "Accept");
  assert.match(await mdNegRes.text(), /^# TreeDB for Agents/);

  const homeMdNeg = await worker.handleRequest(
    new Request("https://treedb.dev/", { headers: { Accept: "text/markdown" } }),
    env,
  );
  assert.equal(homeMdNeg.status, 200);
  assert.equal(homeMdNeg.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.match(await homeMdNeg.text(), /^# TreeDB\b/);

  const cbRes = await worker.handleRequest(new Request("https://treedb.dev/clickbench"), env);
  assert.equal(cbRes.status, 200);
  assert.equal(cbRes.headers.get("X-Frame-Options"), "DENY");
  assert.equal(cbRes.headers.get("Vary"), "Accept");
  assert.match(await cbRes.text(), /TreeDB ran all 43 ClickBench queries/);

  const cbMdDirectRes = await worker.handleRequest(new Request("https://treedb.dev/clickbench.md"), env);
  assert.equal(cbMdDirectRes.status, 200);
  assert.equal(cbMdDirectRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.match(await cbMdDirectRes.text(), /^# ClickBench 43\/43/);

  const cbMdNegRes = await worker.handleRequest(
    new Request("https://treedb.dev/clickbench", { headers: { Accept: "text/markdown, text/plain;q=0.9" } }),
    env,
  );
  assert.equal(cbMdNegRes.status, 200);
  assert.equal(cbMdNegRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.equal(cbMdNegRes.headers.get("Vary"), "Accept");
  assert.match(await cbMdNegRes.text(), /^# ClickBench 43\/43/);

  const ucRes = await worker.handleRequest(new Request("https://treedb.dev/use-cases"), env);
  assert.equal(ucRes.status, 200);
  assert.equal(ucRes.headers.get("X-Frame-Options"), "DENY");
  assert.equal(ucRes.headers.get("Vary"), "Accept");
  assert.match(await ucRes.text(), /What you can build on TreeDB\./);

  const ucMdDirectRes = await worker.handleRequest(new Request("https://treedb.dev/use-cases.md"), env);
  assert.equal(ucMdDirectRes.status, 200);
  assert.equal(ucMdDirectRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.match(await ucMdDirectRes.text(), /^# TreeDB Use Cases/);

  const ucMdNegRes = await worker.handleRequest(
    new Request("https://treedb.dev/use-cases", { headers: { Accept: "text/markdown, text/plain;q=0.9" } }),
    env,
  );
  assert.equal(ucMdNegRes.status, 200);
  assert.equal(ucMdNegRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.equal(ucMdNegRes.headers.get("Vary"), "Accept");
  const ucMdText = await ucMdNegRes.text();
  assert.match(ucMdText, /^# TreeDB Use Cases/);
  assert.match(ucMdText, /38,403 docs\/s/);
  assert.match(ucMdText, /96,389 docs\/s/);
  assert.match(ucMdText, /19\.43 MiB/);
  assert.match(ucMdText, /238\.62 MiB/);
  assert.match(ucMdText, /1,278\.03/);
  assert.match(ucMdText, /--enable-mem0-api/);
  assert.match(ucMdText, /106\.11 MiB/);

  const benchRes = await worker.handleRequest(new Request("https://treedb.dev/benchmarks"), env);
  assert.equal(benchRes.status, 200);
  const benchHtml = await benchRes.text();
  assert.match(benchHtml, /id="compat-adapters"/);
  assert.match(benchHtml, /32,561 docs\/s/);
  assert.match(benchHtml, /38,403 docs\/s/);
  assert.match(benchHtml, /255\.6 MiB/);
  assert.match(benchHtml, /1,123\.3 MiB/);
  assert.match(benchHtml, /4,855\.8 MiB/);
  assert.match(benchHtml, /3\.65 GiB/);
  assert.match(benchHtml, /0\.13 \/ 0\.21 ms/);
  assert.match(benchHtml, /13\.57 \/ 14\.78 ms/);
  assert.match(benchHtml, /11\.23 \/ 12\.00 ms/);
  assert.match(benchHtml, /279\.29 \/ 279\.29 \/ 279\.73 MiB/);
  assert.match(benchHtml, /f0f5a32/);
  assert.match(benchHtml, /8926faf7/);
  assert.match(benchHtml, /146\.57 s/);
  assert.match(benchHtml, /7\.97 \/ 81\.44 ms/);
  assert.match(benchHtml, /20\.58 \/ 38\.50 ms/);
  assert.match(benchHtml, /0\.12 \/ 0\.22 ms/);
  assert.match(benchHtml, /19\.43 MiB/);
  assert.match(benchHtml, /1\.56× smaller/);
  assert.match(benchHtml, /532\.0 MiB/);
  assert.match(benchHtml, /1,278\.03 \/ 1,089\.96 \/ <strong>238\.62 MiB<\/strong>/);
  assert.match(benchHtml, /TIMEOUT \(&gt;240s\)/);
  assert.match(benchHtml, /PASS \(50\/50, 50\/50\)/);
  assert.match(benchHtml, /FAIL \(0\/50, 0\/50\)/);
  assert.match(benchHtml, /TextAnalyzerTrigram/);
  assert.match(benchHtml, /ProfileCommandWALDurable/);
  assert.match(benchHtml, /"TreeDB Inside" <code>mem0<\/code> Unified Vector \+ Graph/);
  assert.match(benchHtml, /adapters\/mem0\/bench_mem0\.py/);
  assert.match(benchHtml, /BenchmarkWave10SeenIDSet400k/);
  assert.match(benchHtml, /0\.494 s/);
  assert.match(benchHtml, /0\.28 \/ 0\.43 ms/);
  assert.match(benchHtml, /0\.14 \/ 0\.19 ms/);
  assert.match(benchHtml, /1\.759 s/);
  assert.match(benchHtml, /0\.74 \/ 1\.10 ms/);
  assert.match(benchHtml, /0\.50 \/ 0\.61 ms/);
  assert.match(benchHtml, /2\.60 MiB/);
  assert.match(benchHtml, /648\.63 MiB/);
  assert.match(benchHtml, /686\.63 MiB/);
  assert.match(benchHtml, /7\.778 s/);
  assert.match(benchHtml, /4\.12 \/ 5\.32 ms/);
  assert.match(benchHtml, /202\.38 \/ 198\.37 \/ <strong>106\.11 MiB<\/strong>/);
  assert.match(benchHtml, /id="llm-observability"/);
  assert.match(benchHtml, /data-suite="observability"/);
  assert.match(benchHtml, /data-suite-filter="observability"/);
  assert.match(benchHtml, /23\.81 ms/);
  assert.match(benchHtml, /0\.589 ms/);
  assert.match(benchHtml, /0\.565 ms/);
  assert.match(benchHtml, /19\.12 MiB/);
  assert.match(benchHtml, /516k–562k spans\/sec/);
  assert.match(benchHtml, /0\.577 ms/);
  assert.match(benchHtml, /11\.7× faster/);
  assert.match(benchHtml, /0 B\/op · 0 allocs\/op/);
  assert.match(benchHtml, /0 cross-tenant leaks/);
  assert.match(benchHtml, /id="searchbench-1b-s3"/);
  assert.match(benchHtml, /data-suite="searchbench"/);
  assert.match(benchHtml, /data-suite-filter="searchbench"/);
  assert.match(benchHtml, /hippo-20261105/);
  assert.match(benchHtml, /109\.1 ms/);
  assert.match(benchHtml, /85\.5 ms/);
  assert.match(benchHtml, /3\.25 GB/);
  assert.match(benchHtml, /14,521/);
  assert.match(benchHtml, /41\.89 GB/);
  assert.match(benchHtml, /\$1\.31/);
  assert.match(benchHtml, /A\. Indexed Full-Text Search/);
  assert.match(benchHtml, /B\. No-Index Columnar \/ Parquet Scan/);
  assert.match(benchHtml, /How to reproduce on AWS/);
  assert.match(benchHtml, /treedb-searchbench load/);
  assert.match(benchHtml, /4,521\.3 ms/);
  assert.match(benchHtml, /21\.76 GB/);
  assert.match(benchHtml, /\$3\.18/);
  assert.match(benchHtml, /5,698\.9 ms/);
  assert.match(benchHtml, /515\.2 ms/);
  assert.match(benchHtml, /1,343\.4 ms/);
  assert.match(benchHtml, /6,089\.5 ms/);
  assert.match(benchHtml, /7,768\.7 ms/);
  assert.match(benchHtml, /snissn\/gomap#6718/);

  const benchMdRes = await worker.handleRequest(new Request("https://treedb.dev/benchmarks.md"), env);
  assert.equal(benchMdRes.status, 200);
  const benchMdText = await benchMdRes.text();
  assert.match(benchMdText, /## Search and memory APIs/);
  assert.match(benchMdText, /38,403 docs\/s/);
  assert.match(benchMdText, /3\.65 GiB/);
  assert.match(benchMdText, /0\.13 \/ 0\.21 ms/);
  assert.match(benchMdText, /13\.57 \/ 14\.78 ms/);
  assert.match(benchMdText, /11\.23 \/ 12\.00 ms/);
  assert.match(benchMdText, /279\.29 \/ 279\.29 \/ 279\.73 MiB/);
  assert.match(benchMdText, /f0f5a32/);
  assert.match(benchMdText, /8926faf7/);
  assert.match(benchMdText, /146\.57 s/);
  assert.match(benchMdText, /7\.97 \/ 81\.44 ms/);
  assert.match(benchMdText, /20\.58 \/ 38\.50 ms/);
  assert.match(benchMdText, /19\.43 MiB/);
  assert.match(benchMdText, /1\.56x/);
  assert.match(benchMdText, /238\.62 MiB/);
  assert.match(benchMdText, /1,278\.03/);
  assert.match(benchMdText, /TIMEOUT \(>240s\)/);
  assert.match(benchMdText, /TextAnalyzerTrigram/);
  assert.match(benchMdText, /ProfileCommandWALDurable/);
  assert.match(benchMdText, /`mem0` Unified Vector \+ Graph/);
  assert.match(benchMdText, /adapters\/mem0\/bench_mem0\.py/);
  assert.match(benchMdText, /f0f5a32/);
  assert.match(benchMdText, /8926faf7/);
  assert.match(benchMdText, /0\.494 s/);
  assert.match(benchMdText, /0\.28 \/ 0\.43 ms/);
  assert.match(benchMdText, /0\.14 \/ 0\.19 ms/);
  assert.match(benchMdText, /1\.759 s/);
  assert.match(benchMdText, /0\.74 \/ 1\.10 ms/);
  assert.match(benchMdText, /0\.50 \/ 0\.61 ms/);
  assert.match(benchMdText, /2\.60 MiB/);
  assert.match(benchMdText, /648\.63 MiB/);
  assert.match(benchMdText, /686\.63 MiB/);
  assert.match(benchMdText, /7\.778 s/);
  assert.match(benchMdText, /106\.11 MiB/);
  assert.match(benchMdText, /## LLM trace lookup/);
  assert.match(benchMdText, /23\.81 ms/);
  assert.match(benchMdText, /0\.589 ms/);
  assert.match(benchMdText, /19\.12 MiB/);
  assert.match(benchMdText, /1B OpenTelemetry Logs Cold Search on Live AWS S3 Standard/);
  assert.match(benchMdText, /hippo-20261105/);
  assert.match(benchMdText, /109\.1 ms/);
  assert.match(benchMdText, /85\.5 ms/);
  assert.match(benchMdText, /3\.25 GB/);
  assert.match(benchMdText, /41\.89 GB/);
  assert.match(benchMdText, /\$1\.31/);
  assert.match(benchMdText, /21\.76 GB/);
  assert.match(benchMdText, /snissn\/gomap#6718/);
});

test("OKF v0.3 consumer docs and 4-bundle scorecard stay in sync across HTML, Markdown, and llms.txt", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();

  const checks = [
    ["https://treedb.dev/agents", [/id="okf-knowledge-bundles"/, /OKF v0\.3/, /okf:type=/, /doc_graph\(mode="okf"\)/, /4,500 B/, /0\.9524/, /0\.9762/]],
    ["https://treedb.dev/agents.md", [/OKF v0\.3/, /314\.89 ms/, /4,500 B/, /0\.9524/, /0\.9762/, /okf:bundle=/]],
    ["https://treedb.dev/benchmarks", [/id="okf-benchmarks"/, /class="data-table\b/, /745a9bcc/, /0\.9524/, /0\.9762/, /0\.6667/, /0\.39 ms \/ 0\.46 ms/, /314\.89 ms/, /4,500 B/, /Direction A/]],
    ["https://treedb.dev/benchmarks.md", [/OKF v0\.3/, /745a9bcc/, /0\.9524/, /0\.9762/, /314\.89 ms/, /4,500 B/, /Direction A/]],
    ["https://treedb.dev/docs", [/id="okf-bundles"/, /href="#okf-bundles"/, /okf:fresh/, /okf:status=any/, /doc_graph\(mode="okf"\)/, /doc-okf-cmd/]],
    ["https://treedb.dev/docs.md", [/## Open Knowledge Format \(OKF v0\.3\)/, /okf:type=/, /okf:status=any/, /treedb-repo-mcp sync --dir \/path\/to\/okf-bundle/, /doc_graph\(mode="okf"\)/, /4,500 B/]],
    ["https://treedb.dev/llms.txt", [/OKF v0\.3/, /745a9bcc/, /0\.9524/, /0\.9762/, /TreeDB search p50 `0\.83 ms`/, /`summary`\/`citations`\/`cited_by`\/`path`\/`okf`/]],
    ["https://treedb.dev/llms-full.txt", [/OKF v0\.3/, /745a9bcc/, /0\.9524/, /okf:status=any/, /doc_graph\(mode="okf"\)/]],
  ];

  const bodies = new Map();
  for (const [url, patterns] of checks) {
    const res = await worker.handleRequest(new Request(url), env);
    assert.equal(res.status, 200, `expected 200 for ${url}`);
    const body = await res.text();
    bodies.set(url, body);
    for (const pat of patterns) {
      assert.match(body, pat, `missing ${pat} in ${url}`);
    }
  }

  // Verify Recall@1 baseline cell in HTML matches benchmarks.md directly (not just the +0.4762 delta).
  const htmlRowMatch = bodies.get("https://treedb.dev/benchmarks").match(
    /21-Query Competency <code>Recall@1<\/code>[\s\S]*?<td[^>]*><strong>([0-9.]+)<\/strong><\/td>\s*<td[^>]*>([0-9.]+)<\/td>/,
  );
  const mdRowMatch = bodies.get("https://treedb.dev/benchmarks.md").match(
    /`Recall@1 = ([0-9.]+)` vs\. `([0-9.]+)`/,
  );
  assert.ok(htmlRowMatch, "expected Recall@1 row in /benchmarks HTML");
  assert.ok(mdRowMatch, "expected Recall@1 line in /benchmarks.md");
  assert.equal(htmlRowMatch[1], mdRowMatch[1], "Recall@1 TreeDB value mismatch between HTML and Markdown");
  assert.equal(htmlRowMatch[2], mdRowMatch[2], "Recall@1 FTS5 baseline mismatch between HTML and Markdown");
});

test("Parquet imports, file access, and ColumnSplit examples stay in sync across HTML and Markdown", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();

  const checks = [
    [
      "https://treedb.dev/docs",
      [
        /id="parquet-ingest"/,
        /href="#parquet-ingest"/,
        /IngestFilesFormatParquet/,
        /ParquetColumns/,
        /COPY logs FROM 'data\/\*\.parquet' WITH \(FORMAT parquet\);/,
        /WithAllowCopyFromFile\(true\)/,
        /WithCopyFromRoots/,
        /treedb-parquet\.zip/,
        /ON_ERROR ignore/,
        /objstore\.BuildSplitSetFromParquet/,
        /1\.33M rows\/s/,
        /864k rows\/s/,
        /5\.14M rows\/s/,
        /ColumnSplit/,
        /T3CS/,
      ],
    ],
    [
      "https://treedb.dev/docs.md",
      [
        /^### Import Parquet files$/m,
        /IngestFilesFormatParquet/,
        /COPY logs FROM 'data\/\*\.parquet' WITH \(FORMAT parquet\);/,
        /WithAllowCopyFromFile\(true\)/,
        /WithCopyFromRoots/,
        /treedb-parquet\.zip/,
        /objstore\.BuildSplitSetFromParquet/,
        /1\.33M rows\/s/,
        /864k rows\/s/,
        /5\.14M rows\/s/,
        /T3CS/,
      ],
    ],
    [
      "https://treedb.dev/object-storage",
      [
        /id="parquet-column-split"/,
        /EncodeAutoBlock/,
        /AutoCodecSpeed/,
        /ColumnSplit/,
        /T3CS/,
        /GroupByCountRLE/,
        /objstore\.BuildSplitSetFromParquet/,
        /864k rows\/s/,
        /1\.33M rows\/s/,
        /5\.14M rows\/s/,
        /2,255 LOC/,
        /57\/57 exact parity/,
      ],
    ],
    [
      "https://treedb.dev/object-storage.md",
      [
        /Build a read-only index from Parquet logs/,
        /splitset\.json/,
        /EncodeAutoBlock/,
        /GroupByCountRLE/,
        /objstore\.BuildSplitSetFromParquet/,
        /864k rows\/s/,
        /1\.33M rows\/s/,
        /2,255 LOC/,
        /57\/57/,
      ],
    ],
    [
      "https://treedb.dev/benchmarks",
      [
        /Native engine path/,
        /ColumnSplit/,
        /T3CS/,
        /AutoCodec/,
        /objstore\.BuildSplitSetFromParquet/,
        /2,255 LOC/,
        /57\/57 exact parity/,
        /1\.33M rows\/s/,
        /14\.71 MB/,
        /24\.07 MB/,
      ],
    ],
    [
      "https://treedb.dev/benchmarks.md",
      [
        /Native Engine Path/,
        /ColumnSplit/,
        /T3CS/,
        /AutoCodec/,
        /objstore\.BuildSplitSetFromParquet/,
        /2,255 LOC/,
        /1\.33M rows\/s/,
        /864k rows\/s/,
      ],
    ],
    [
      "https://treedb.dev/llms.txt",
      [
        /^### Import Parquet files$/m,
        /WithAllowCopyFromFile\(true\)/,
        /WithCopyFromRoots/,
        /treedb-parquet\.zip/,
        /5\.14M rows\/s/,
        /1\.33M rows\/s/,
        /864k rows\/s/,
        /IngestFilesFormatParquet/,
        /objstore\.BuildSplitSetFromParquet/,
      ],
    ],
    [
      "https://treedb.dev/llms-full.txt",
      [
        /Import Parquet files/,
        /WithCopyFromRoots/,
        /treedb-parquet\.zip/,
        /ColumnSplit/,
        /T3CS/,
        /objstore\.BuildSplitSetFromParquet/,
        /1\.33M rows\/s/,
        /864k rows\/s/,
      ],
    ],
  ];

  for (const [url, patterns] of checks) {
    const res = await worker.handleRequest(new Request(url), env);
    assert.equal(res.status, 200, `expected 200 for ${url}`);
    const body = (await res.text()).replaceAll("&#39;", "'");
    for (const pat of patterns) {
      assert.match(body, pat, `missing ${pat} in ${url}`);
    }
  }
});

test("sitemaps list the indexable canonical pages on each host and leave crawler policy alone", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();
  const get = (url, init) => worker.handleRequest(new Request(url, init), env);
  const pages = new Set();
  for (const file of fs.readdirSync(DIST, { recursive: true }).filter(file => file.endsWith("index.html"))) {
    const html = fs.readFileSync(path.join(DIST, file), "utf8");
    const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canonical, file);
    if (html.includes('name="robots" content="noindex"')) {
      assert.equal(canonical, "https://treedb.ai/palette", file);
      continue;
    }
    pages.add(canonical);
  }

  const listed = [];
  for (const origin of ["https://treedb.dev", "https://treedb.ai"]) {
    const sitemap = origin + "/sitemap.xml";
    const robots = origin + "/robots.txt";
    assert.equal(await (await get(robots)).text(), `Sitemap: ${sitemap}\n`);
    const xml = await (await get(sitemap + "?src=share", { headers: { Accept: "text/markdown" } })).text();
    assert.ok(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
    assert.ok(xml.trimEnd().endsWith("</urlset>"));
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    assert.ok(urls.includes(origin + "/"));
    for (const url of urls) {
      assert.equal(new URL(url).origin, origin);
      const res = await get(url);
      assert.equal(res.status, 200, url);
      assert.ok((await res.text()).includes(`rel="canonical" href="${url}"`));
      listed.push(url);
    }
    for (const [url, type] of [[sitemap, "application/xml"], [robots, "text/plain"]]) {
      const res = await get(url, { method: "HEAD" });
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("Content-Type"), type + "; charset=utf-8");
      assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
      assert.equal(res.body, null);
      assert.equal((await get(url, { method: "POST" })).status, 405);
      const alias = await get(url.replace("https://", "https://www.") + "?test=1");
      assert.equal(alias.headers.get("Location"), url + "?test=1");
    }
  }
  assert.deepEqual(listed.sort(), [...pages].sort());
  assert.match(await (await get("https://treedb.dev/sitemap.xml?go-get=1")).text(), /name="go-import"/);
});

test("a missing page gives both products a way back and stays out of the index", async () => {
  const worker = await loadWorker();
  const response = await worker.handleRequest(new Request("https://treedb.dev/broken-link"), makeMockEnv());
  assert.equal(response.status, 404);
  const html = await response.text();
  assert.match(html, /name="robots" content="noindex"/);
  assert.doesNotMatch(html, /rel="canonical"|property="og:url"/);
  assert.match(html, /href="\/"[^>]*>TreeDB for Go/);
  assert.match(html, /href="https:\/\/treedb\.ai\/"[^>]*>TreeDB for Agents/);
});

test("the Cyber Neon link preview is versioned and only served on treedb.ai", async () => {
  const { createHash } = await import("node:crypto");
  const worker = await loadWorker();
  const env = makeMockEnv();
  const get = (url, method = "GET") => worker.handleRequest(new Request(url, { method }), env);
  const home = await (await get("https://treedb.ai/")).text();
  const image = home.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert.match(image, /^https:\/\/treedb\.ai\/agent-home\/share\.png\?v=[0-9a-f]{12}$/);
  const bytes = fs.readFileSync(path.join(DIST, "agent-home/share.png"));
  assert.equal(new URL(image).searchParams.get("v"), createHash("sha256").update(bytes).digest("hex").slice(0, 12));
  assert.equal(bytes.toString("ascii", 1, 4), "PNG");
  assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1200, 630]);
  for (const name of ["og:image", "twitter:image"]) {
    assert.ok(home.includes(`"${name}" content="${image}"`));
    assert.ok(home.includes(`"${name}:alt" content="TreeDB for Agents`));
  }
  assert.match(home, /property="og:image:type" content="image\/png"/);
  assert.match(home, /property="og:image:width" content="1200"/);
  assert.match(home, /property="og:image:height" content="630"/);
  for (const method of ["GET", "HEAD"]) {
    const response = await get(image, method);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Content-Type"), "image/png");
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), method === "GET" ? bytes : Buffer.alloc(0));
    assert.equal((await get(image.replace("treedb.ai", "treedb.dev"), method)).status, 404);
  }
});

test("database pages and the agent compatibility alias keep the original Studio previews", async () => {
  const { previews } = await import("../src/data/share.mjs");
  const { createHash } = await import("node:crypto");
  const worker = await loadWorker();
  const env = makeMockEnv();
  const get = url => worker.handleRequest(new Request(url), env);
  const unique = new Set();
  const studio = fs.readFileSync(path.join(DIST, "palette/index.html"), "utf8");
  for (const { route, image, host, lines } of previews) {
    const url = `https://${host}${route === "/agents" ? "/" : route}`;
    const page = await (await get("https://treedb.dev" + route)).text();
    assert.ok(page.includes(`rel="canonical" href="${url}"`), url);
    const bytes = fs.readFileSync(path.join(DIST, image));
    const version = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
    const src = `https://${host}/${image}?v=${version}`;
    const response = await get(src);
    assert.equal(response.status, 200);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), bytes);
    assert.equal(bytes.toString("ascii", 1, 4), "PNG");
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1200, 630]);
    assert.ok(studio.includes(`data-image="${image}"`));
    for (const name of ["og:image", "twitter:image"]) {
      assert.ok(page.includes(`"${name}" content="${src}"`), url);
      assert.ok(page.includes(`"${name}:alt" content="TreeDB · ${lines.join(" ")} ${host}"`), url);
    }
    unique.add(version);
  }
  assert.equal(unique.size, previews.length);
});

test("only successful, revisioned browser runtime assets get immutable caching", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();
  const head = path => worker.handleRequest(new Request("https://treedb.dev" + path, { method: "HEAD" }), env);
  for (const asset of ["worker.js", "opfs.js", "wasm_exec.js", "treedb.wasm.gz"]) {
    const response = await head("/demo/fc572a5/" + asset);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Cache-Control"), "public, max-age=31536000, immutable");
  }
  for (const path of ["/demo/deadbee/worker.js", "/demo/worker.js", "/app.js", "/engine.md"]) {
    assert.doesNotMatch((await head(path)).headers.get("Cache-Control") ?? "", /immutable/);
  }
  const path = "/demo/fc572a5/worker.js";
  const agent = await worker.handleRequest(new Request("https://treedb.ai" + path), env);
  assert.equal(agent.headers.get("Location"), "https://treedb.dev" + path);
});
