import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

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
        const ct =
          ext === ".html"
            ? "text/html; charset=utf-8"
            : ext === ".css"
              ? "text/css"
              : ext === ".js"
                ? "application/javascript"
                : "application/octet-stream";
        return new Response(fs.readFileSync(candidate), {
          status: 200,
          headers: { "Content-Type": ct },
        });
      },
    },
  };
}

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
    "llms-full.txt",
    "styles.css",
    "app.js",
    "favicon.svg",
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
  for (const token of [
    "#f7f7ea",
    "#e8e8c2",
    "#0b0b0b",
    "#171718",
    "#2d9e2c",
    "#35b434",
    "#0b75b8",
    "#c8eaff",
    "#c32f2c",
    "#fcebe8",
    "#111310",
    "#171a15",
    "#f3f3e6",
    "#3cb4ff",
    "#f36358",
    "#261918",
  ]) {
    assert.ok(css.toLowerCase().includes(token), `missing required color token ${token}`);
  }
  assert.ok(css.includes("tr.ch-row--warm") && css.includes("--row-warm"), "warm benchmark row must use --row-warm");
  assert.ok(css.includes("tr.ch-row--cold") && css.includes("--row-cold"), "cold benchmark row must use --row-cold");
  assert.ok(!css.includes("overscroll-behavior-x: contain"), "tables must not trap horizontal trackpad scroll");
  assert.ok(css.includes(':root[data-theme="dark"]'), "missing dark theme CSS block");
  assert.ok(css.includes(".theme-toggle"), "missing theme-toggle styles");
  assert.match(css, /scroll-padding-top\s*:/i, "missing scroll-padding-top for sticky header fragment jumps");
  for (const cls of [".surface-card--green", ".surface-card--subtle", ".surface-card--ivory-rule"]) {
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
        html.includes('<a class="preview-banner-link" href="https://github.com/snissn/gomap" target="_blank" rel="noopener">GitHub') &&
        !html.includes("data-preview-dismiss"),
      `missing Pre-Alpha Developer Preview copy or gomap link in dist/${rel}`,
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
  assert.ok(indexHtml.includes('/treedb-logo-light.svg') && indexHtml.includes('/treedb-logo-dark.svg'), "missing canonical nested-cone logo images on /");
  assert.ok(indexHtml.includes('<span class="brand-wordmark">Tree<span class="brand-wordmark-db">DB</span></span>'), "missing two-tone TreeDB wordmark on /");
  assert.ok(indexHtml.includes('class="theme-toggle"') && indexHtml.includes("data-theme-toggle"), "missing single-icon theme toggle button on /");
  assert.ok(indexHtml.includes('treedb-theme') && indexHtml.includes('prefers-color-scheme: dark'), "missing zero-FOUC theme bootstrap script on /");
  assert.ok(
    indexHtml.includes("TreeDB is a new B+Tree database engine built for speed, durability, and RAM/disk efficiency."),
    "missing locked H1 on /",
  );
  assert.ok(
    indexHtml.includes(
      'TreeDB has insane performance. Check out our <a href="/benchmarks">benchmarks</a>.',
    ),
    "missing locked statement band on /",
  );
  assert.ok(
    indexHtml.includes("TreeDB-powered Code Search and Memory for your agents"),
    "missing agents intro section on /",
  );
  assert.ok(indexHtml.includes('href="/use-cases"'), "missing /use-cases link on /");
  for (const snippet of [
    'role="tablist" aria-label="1-command quickstart"',
    "Code Agent MCP",
    "server-memory Drop-In",
    "mem0 Vector+Graph",
    "ES-Compat",
    "data-copy-active",
    "data-nav-toggle",
  ]) {
    assert.ok(indexHtml.includes(snippet), `missing quickstart/nav snippet ${snippet} on /`);
  }

  const useCasesHtml = fs.readFileSync(path.join(DIST, "use-cases/index.html"), "utf-8");
  for (const snippet of [
    'id="runnable-kits"',
    "One Engine · Seven Production Workloads",
    "https://github.com/snissn/treedb-repo-mcp/tree/main/examples/customer-rag-demo",
    "https://github.com/snissn/treedb-repo-mcp/tree/main/examples/pr-review-demo",
    "https://github.com/snissn/treedb-repo-mcp/tree/main/examples/es-compat-bench",
    "https://github.com/snissn/treedb-repo-mcp/tree/main/examples/server-memory-bench",
    "https://github.com/snissn/treedb-repo-mcp/tree/main/adapters/mem0",
    "https://snissn.github.io/treedb-repo-mcp/",
    "Column Store / HTAP Analytics",
    "Document / MongoDB-Compatible Database",
    "Embedded Key-Value Engine",
    "Multi-Repo Code, Docs &amp; Dependency MCP",
    "Scoped Agentic Memory &amp; Multi-Agent Coordination",
    "Ontology-Grounded Enterprise RAG &amp; PR Review Bot",
    "94.80 GiB",
    "3,614 MB/s",
    "dict-LUT",
    "snissn/gomap@22a61a380",
    "MongoDB v9.0.8",
    "tier2_type_size_all",
    "tier2_elem_match",
    "tier2_or_negation",
    "tier2_regex_anchored",
    "48,410 ops/s",
    "47,820 ops/s",
    "tier1_count_filtered",
    "155.6 ns/op",
    "3.26 ms/op",
    "v0.16.0",
    "https://snissn.github.io/treedb-repo-mcp/v1/registry.json",
    "setup --emit-templates",
    "memory-serve --compat=server-memory",
    "--auto-compact-interval",
    "adapters/mem0/",
    "--enable-mem0-api",
    "parallel daemon shutdown",
    "live GPU embedding telemetry",
    "integrations/mem0-treedb/",
    "Peer Overlap Handshake Protocol",
    "ontology.json",
    "examples/customer-rag-demo/",
    "14/14",
    "p50=0.89 ms",
    "examples/pr-review-demo/",
    'id="footprint-tco"',
    "Footprint &amp; TCO Comparison",
    "185.79 GiB",
    "0.27×–0.35×",
    "1.53 MiB",
    "255.6 MiB",
    "1,123.3 MiB",
    "4,855.8 MiB",
    "3.65 GiB",
    "38,403 docs/s",
    "0.12 ms",
    "1,361× faster",
    "19.43 MiB",
    "1.56× smaller",
    "532.0 MiB",
    "238.62 MiB",
    "1,278.03",
    "81.44 ms",
    "106.11 MiB",
    "4.5×–5.6× faster",
    "1.759 s",
    "0.74 / 1.10 ms",
    "7.778 s",
    "686.63 MiB",
    "11.23 ms",
    "snissn/gomap@8926faf7",
    'id="llm-observability"',
    "LLM Traces &amp; Agent Observability",
    "1 Binary vs. 5 Services",
    "23.81 ms",
    "14.5×",
    "0.589 ms",
    "867×",
    "19.12 MiB",
    "Live same-host H2H",
    "0.577 ms",
    "11.7×",
    "3-tier Encryption at Rest",
    "0 cross-tenant leaks",
  ]) {
    assert.ok(useCasesHtml.includes(snippet), `missing ${snippet} on /use-cases`);
  }

  const useCasesMd = fs.readFileSync(path.join(DIST, "use-cases.md"), "utf-8");
  for (const snippet of [
    "## 1. Column Store / HTAP Analytics",
    "## 2. Document / MongoDB-Compatible Database",
    "## 3. Embedded Key-Value Engine",
    "## 4. Multi-Repo Code, Docs & Dependency MCP (`treedb-repo-mcp v0.16.0`)",
    "## 5. Scoped Agentic Memory & Multi-Agent Coordination",
    "## 6. Ontology-Grounded Enterprise RAG & PR Review Bot",
    "## Footprint & TCO Comparison",
    "94.80 GiB",
    "3,614 MB/s",
    "dict-LUT",
    "snissn/gomap@22a61a380",
    "MongoDB v9.0.8",
    "48,410 ops/s",
    "47,820 ops/s",
    "155.6 ns/op",
    "https://snissn.github.io/treedb-repo-mcp/v1/registry.json",
    "setup --emit-templates",
    "memory-serve --compat=server-memory",
    "--auto-compact-interval",
    "adapters/mem0/",
    "--enable-mem0-api",
    "parallel daemon shutdown",
    "live GPU embedding telemetry",
    "integrations/mem0-treedb/",
    "examples/customer-rag-demo/",
    "14/14",
    "p50=0.89 ms",
    "examples/pr-review-demo/",
    "185.79 GiB",
    "255.6 MiB",
    "1,123.3 MiB",
    "4,855.8 MiB",
    "3.65 GiB",
    "38,403 docs/s",
    "0.12 ms",
    "1,361x",
    "19.43 MiB",
    "1.56x",
    "532.0 MiB",
    "238.62 MiB",
    "1,278.03",
    "81.44 ms",
    "106.11 MiB",
    "4.5x-5.6x",
    "1.759 s",
    "0.74 / 1.10 ms",
    "7.778 s",
    "686.63 MiB",
    "11.23 ms",
    "snissn/gomap@8926faf7",
    "## 7. LLM Traces & Agent Observability (1 Binary vs. 5 Services)",
    "23.81 ms",
    "0.589 ms",
    "19.12 MiB",
    "Live same-host H2H",
    "0.577 ms",
    "11.7×",
    "3-tier Encryption at Rest",
    "0 cross-tenant leaks",
  ]) {
    assert.ok(useCasesMd.includes(snippet), `missing ${snippet} in use-cases.md`);
  }

  const agentsHtml = fs.readFileSync(path.join(DIST, "agents/index.html"), "utf-8");
  for (const snippet of [
    "v0.16.0",
    "https://snissn.github.io/treedb-repo-mcp/v1/registry.json",
    "setup --emit-templates",
    "memory-serve --compat=server-memory",
    "integrations/mem0-treedb/",
    "examples/customer-rag-demo/",
    "examples/pr-review-demo/",
    'id="multi-agent-coordination"',
    "Peer Overlap Handshake Protocol",
    "Goal | Repos | Owned Paths | Non-Overlap",
    "Check <code>agent_activity</code>",
    "Confirm non-overlap via <code>agent_message</code>",
    "Acquire scoped <code>agent_lease</code>",
    "Broadcast structured <code>register_turn</code>",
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
  assert.doesNotMatch(
    indexHtml,
    /\b(q1|q2|q3|q4|q5|qexpr)\b/i,
    "index.html must use semantic query descriptions instead of q1..q5/qexpr shorthand",
  );

  const benchHtml = fs.readFileSync(path.join(DIST, "benchmarks/index.html"), "utf-8");
  assert.ok(benchHtml.includes('data-suite="clickhouse"'), "missing ClickHouse benchmark suite on /benchmarks");
  assert.ok(benchHtml.includes('data-suite-filter="clickhouse"'), "missing ClickHouse filter chip on /benchmarks");
  assert.ok(benchHtml.includes("ClickHouse 26.12"), "missing ClickHouse 26.12 comparator label on /benchmarks");
  for (const label of [
    "Event Volume Breakdown",
    "Filtered Unique-Author Reach",
    "Hourly Feed Engagement Histogram",
    "Earliest Post per Author (Top 3)",
    "Longest Author Activity Span (Top 3)",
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
  assert.ok(benchHtml.includes("Suite 04 · 1,000M"), "missing Suite 04 label for 1,000M");

  const clickhouseSuiteMatch = benchHtml.match(/<div id="json-analytics" data-suite="clickhouse">([\s\S]*?)<\/section>\s*<\/div>/);
  assert.ok(clickhouseSuiteMatch, "missing #json-analytics ClickHouse suite container on /benchmarks");
  const clickhouseSuiteHtml = clickhouseSuiteMatch[1];
  const clickhouseTables = clickhouseSuiteHtml.match(/<table\b/g) || [];
  assert.equal(clickhouseTables.length, 2, "ClickHouse benchmark suite must have 2 tables (Table 1: Load + Disk, Table 2: q1-q5 queries)");
  assert.doesNotMatch(clickhouseSuiteHtml, /\bqexpr\b/i, "ClickHouse benchmark suite must omit qexpr");
  assert.equal((clickhouseSuiteHtml.match(/class="ch-row--warm"/g) || []).length, 5, "expected 5 Warm query sub-rows (q1-q5)");
  assert.equal((clickhouseSuiteHtml.match(/class="ch-row--cold"/g) || []).length, 5, "expected 5 Cold query sub-rows (q1-q5)");
  const posLoad = clickhouseSuiteHtml.indexOf("ch-row--load-parallel");
  const posDisk = clickhouseSuiteHtml.indexOf("Durable Disk Footprint");
  const posQ1 = clickhouseSuiteHtml.indexOf("Event Volume Breakdown");
  assert.ok(posLoad > 0 && posLoad < posDisk && posDisk < posQ1, "Table 1 (Load Time + Disk Footprint) must appear before Table 2 (q1-q5)");
  assert.ok(!clickhouseSuiteHtml.includes("ch-row--load-single"), "Single-stream load row should be omitted in favor of parallel COPY FROM");
  assert.ok(!clickhouseSuiteHtml.includes("ch-auto-col"), "TreeDB Auto-Aggregate column should not have a separate column background color");
  for (const sqlSnippet of [
    "data.commit.collection",
    "FROM</span> bluesky",
    "DISTINCT</span> data.did",
    "toHour(fromUnixTimestamp64Micro(data.time_us))",
    "date_diff('milliseconds'",
  ]) {
    assert.ok(clickhouseSuiteHtml.includes(sqlSnippet), `missing SQL snippet ${sqlSnippet} in ClickHouse table`);
  }
  for (const snippet of [
    "97.94 GiB",
    "94.80 GiB",
    "185.79 GiB",
    "1.90× smaller",
    "1.96× smaller",
    "16m 11s",
    "1,029,638 rows/s",
    "7.03× faster",
    "34m 15s",
    "a62c87de",
    "no_aggregate_metadata",
    "auto_aggregate_metadata",
    "0.079 ms",
    "44.0 ms",
    "28.3 ms",
    "82.8 ms",
    "571.3 ms",
    "574.2 ms",
    "659.2 ms",
    "604.4 ms",
    "0.130 ms",
    "513.1 ms",
    "25.9 ms",
    "555.6 ms",
    "4.48 ms",
    "4.68 ms",
    "145.9 ms",
    "45.7 ms",
    "333.7 ms",
    "324.0 ms",
    "443.2 ms",
    "384.6 ms",
    "3.34 ms",
    "2.74 ms",
    "9.99 ms",
    "26.12.1.1997",
  ]) {
    assert.ok(clickhouseSuiteHtml.includes(snippet), `missing 1B JSONBench snippet ${snippet} in ClickHouse suite`);
  }
  assert.ok(benchHtml.includes('data-suite="postgres"'), "missing PostgreSQL 17 benchmark suite on /benchmarks");
  assert.ok(benchHtml.includes('data-suite-filter="postgres"'), "missing PostgreSQL 17 filter chip on /benchmarks");
  assert.ok(benchHtml.includes("PostgreSQL 17.5 Heap"), "missing PostgreSQL 17.5 Heap comparator label on /benchmarks");
  assert.ok(benchHtml.includes("14.57 ms"), "missing PostgreSQL 17 settled GROUP BY ORDER BY result on /benchmarks");
  const phaseHistory = benchHtml.match(/<table class="data-table phase-history-table">([\s\S]*?)<\/table>/);
  assert.ok(phaseHistory, "PostgreSQL phase history must use the shared benchmark table");
  const phaseGroups = [...phaseHistory[1].matchAll(/<tbody>([\s\S]*?)<\/tbody>/g)].map((match) => match[1]);
  for (const issue of [6322, 6343, 6405, 6480, 6510, 6574, 6678]) {
    const group = phaseGroups.find((html) => html.includes(`/issues/${issue}"`));
    assert.ok(group?.includes('scope="rowgroup"') && group.includes("/pull/"), `missing phase group or source for #${issue}`);
  }
  const benchMd = fs.readFileSync(path.join(DIST, "benchmarks.md"), "utf-8");
  assert.ok(benchMd.includes("PostgreSQL 17 Foreign Data Wrapper"), "missing PostgreSQL 17 section in benchmarks.md");
  assert.ok(benchMd.includes("1,000M / 1 Billion Row Bluesky on AWS EC2"), "missing 1B EC2 JSON Analytics section in benchmarks.md");
  assert.ok(benchMd.includes("16m 11s") && benchMd.includes("1,029,638 rows/s") && benchMd.includes("a62c87de"), "missing 1B EC2 16m 11s durable ingest results in benchmarks.md");
  assert.ok(benchMd.includes("97.94 GiB") && benchMd.includes("94.80 GiB") && benchMd.includes("185.79 GiB"), "missing 1B EC2 disk footprint in benchmarks.md");
  assert.ok(benchMd.includes("Automatic Aggregate Metadata"), "missing Automatic Aggregate Metadata section in benchmarks.md");
  assert.ok(!benchMd.includes("100M Bluesky Lossless Column Store"), "home-box 100M section must be removed from benchmarks.md");
  assert.ok(!benchMd.includes("10M Bluesky Lossless Column Store"), "home-box 10M section must be removed from benchmarks.md");

  const clickbenchHtml = fs.readFileSync(path.join(DIST, "clickbench/index.html"), "utf-8");
  for (const snippet of [
    "ClickBench 43 / 43 (100%) SQL",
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
    "Zero-Server Object-Storage Mode (Index-Local, Log-Remote)",
    "1.53 MiB",
    "Measured TreeDB",
    "Published vendor claim",
    "publish-remote-range",
    "AWS S3 Vectors",
    "turbopuffer",
    "Kosha",
    "Zilliz Cloud",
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
    assert.doesNotMatch(
      text,
      /\b(q1|q2|q3|q4|q5|qexpr)\b/i,
      `dist/${rel} must use semantic query descriptions instead of q1..q5/qexpr shorthand`,
    );
  }

  execFileSync("sh", ["-n", path.join(DIST, "install.sh")]);
});

test("domain 301 redirects for treedb.ai, treedb.cloud, and www.treedb.dev", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();

  const r1 = await worker.handleRequest(new Request("https://treedb.ai/"), env);
  assert.equal(r1.status, 301);
  assert.equal(r1.headers.get("Location"), "https://treedb.dev/agents");

  const r2 = await worker.handleRequest(new Request("https://www.treedb.ai/foo?utm=hn"), env);
  assert.equal(r2.status, 301);
  assert.equal(r2.headers.get("Location"), "https://treedb.dev/agents?utm=hn");

  const r3 = await worker.handleRequest(new Request("https://treedb.ai/install.sh"), env);
  assert.equal(r3.status, 301);
  assert.equal(r3.headers.get("Location"), "https://treedb.dev/install.sh");

  const r4 = await worker.handleRequest(new Request("https://treedb.ai/llms.txt"), env);
  assert.equal(r4.status, 301);
  assert.equal(r4.headers.get("Location"), "https://treedb.dev/llms.txt");

  const r5 = await worker.handleRequest(new Request("https://treedb.cloud/pricing"), env);
  assert.equal(r5.status, 301);
  assert.equal(r5.headers.get("Location"), "https://treedb.dev/");

  const r6 = await worker.handleRequest(new Request("https://www.treedb.dev/benchmarks?tab=xerj"), env);
  assert.equal(r6.status, 301);
  assert.equal(r6.headers.get("Location"), "https://treedb.dev/benchmarks?tab=xerj");
});

test("Go vanity import (?go-get=1) serves root, subpackages, HEAD, and sanitizes unsafe paths", async () => {
  const worker = await loadWorker();
  const env = makeMockEnv();

  const rootRes = await worker.handleRequest(new Request("https://treedb.dev/?go-get=1"), env);
  assert.equal(rootRes.status, 200);
  const rootBody = await rootRes.text();
  assert.match(rootBody, /<meta name="go-import" content="treedb\.dev git https:\/\/github\.com\/snissn\/treedb">/);
  assert.match(rootBody, /https:\/\/pkg\.go\.dev\/treedb\.dev"/);

  const subRes = await worker.handleRequest(new Request("https://treedb.dev/collections?go-get=1"), env);
  assert.equal(subRes.status, 200);
  const subBody = await subRes.text();
  assert.match(subBody, /<meta name="go-import" content="treedb\.dev git https:\/\/github\.com\/snissn\/treedb">/);
  assert.match(subBody, /https:\/\/pkg\.go\.dev\/treedb\.dev\/collections"/);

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
  assert.match(await objRes.text(), /Zero-Server Object-Storage Mode \(Index-Local, Log-Remote\)/);

  const objMdDirectRes = await worker.handleRequest(new Request("https://treedb.dev/object-storage.md"), env);
  assert.equal(objMdDirectRes.status, 200);
  assert.equal(objMdDirectRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.match(await objMdDirectRes.text(), /^# Zero-Server Object-Storage Mode/);

  const objMdNegRes = await worker.handleRequest(
    new Request("https://treedb.dev/object-storage", { headers: { Accept: "text/markdown, text/plain;q=0.9" } }),
    env,
  );
  assert.equal(objMdNegRes.status, 200);
  assert.equal(objMdNegRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.equal(objMdNegRes.headers.get("Vary"), "Accept");
  assert.match(await objMdNegRes.text(), /^# Zero-Server Object-Storage Mode/);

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

  const aiFullRedirect = await worker.handleRequest(new Request("https://treedb.ai/llms-full.txt"), env);
  assert.equal(aiFullRedirect.status, 301);
  assert.equal(aiFullRedirect.headers.get("Location"), "https://treedb.dev/llms-full.txt");

  const cbRes = await worker.handleRequest(new Request("https://treedb.dev/clickbench"), env);
  assert.equal(cbRes.status, 200);
  assert.equal(cbRes.headers.get("X-Frame-Options"), "DENY");
  assert.equal(cbRes.headers.get("Vary"), "Accept");
  assert.match(await cbRes.text(), /ClickBench 43 \/ 43 \(100%\) SQL/);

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
  assert.match(ucMdText, /1,361x.*open_nodes/);
  assert.match(ucMdText, /19\.43 MiB/);
  assert.match(ucMdText, /238\.62 MiB/);
  assert.match(ucMdText, /1,278\.03/);
  assert.match(ucMdText, /adapters\/mem0\//);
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
  assert.match(benchHtml, /7c\. "TreeDB Inside" <code>mem0<\/code> Unified Vector \+ Graph/);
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
  assert.match(benchMdText, /Drop-In Compatibility Adapters/);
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
  assert.match(benchMdText, /7c\. "TreeDB Inside" `mem0` Unified Vector \+ Graph/);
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
  assert.match(benchMdText, /LLM Traces & Agent Observability/);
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
    ["https://treedb.dev/benchmarks", [/id="okf-benchmarks"/, /class="data-table"/, /745a9bcc/, /0\.9524/, /0\.9762/, /0\.6667/, /0\.39 ms \/ 0\.46 ms/, /314\.89 ms/, /4,500 B/, /Direction A/]],
    ["https://treedb.dev/benchmarks.md", [/OKF v0\.3/, /745a9bcc/, /0\.9524/, /0\.9762/, /314\.89 ms/, /4,500 B/, /Direction A/]],
    ["https://treedb.dev/docs", [/id="okf-bundles"/, /href="#okf-bundles"/, /okf:fresh/, /okf:status=any/, /doc_graph\(mode="okf"\)/, /doc-okf-cmd/]],
    ["https://treedb.dev/docs.md", [/8\. Open Knowledge Format \(OKF v0\.3\)/, /okf:type=/, /okf:status=any/, /treedb-repo-mcp sync --dir \/path\/to\/okf-bundle/, /doc_graph\(mode="okf"\)/, /4,500 B/]],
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

test("first-class Parquet ingest, AutoCodec, and native ColumnSplit (T3CS) stay in sync across HTML, Markdown, and llms.txt", async () => {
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
        /COPY logs FROM '\/data\/otel\/\*\.parquet' WITH \(FORMAT parquet\);/,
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
        /## 9\. First-Class Parquet Ingest/,
        /IngestFilesFormatParquet/,
        /COPY logs FROM '\/data\/otel\/\*\.parquet' WITH \(FORMAT parquet\);/,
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
        /First-Class Parquet Ingest, Unified `AutoCodec` & Native `ColumnSplit` \(`T3CS`\)/,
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
        /First-Class Parquet Ingest, Unified `AutoCodec` & Native `ColumnSplit` \(`T3CS`\)/,
        /b00d82c8d/,
        /e9ce1a5da/,
        /336ec5a87/,
        /cdebb31af967/,
        /5\.14M rows\/s/,
        /1\.33M rows\/s/,
        /864k rows\/s/,
        /2,255 LOC/,
        /IngestFilesFormatParquet/,
        /COPY logs FROM '\/data\/otel\/\*\.parquet' WITH \(FORMAT parquet\);/,
        /objstore\.BuildSplitSetFromParquet/,
      ],
    ],
    [
      "https://treedb.dev/llms-full.txt",
      [
        /First-Class Parquet Ingest/,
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
    const body = await res.text();
    for (const pat of patterns) {
      assert.match(body, pat, `missing ${pat} in ${url}`);
    }
  }
});
