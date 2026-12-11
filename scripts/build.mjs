#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const DIST_DIR = path.join(ROOT, "dist");

const INSTALL_CMD = "curl -fsSL https://treedb.dev/install.sh | sh";
const AGENT_PROMPT = "Follow https://treedb.dev/llms.txt to install treedb-repo-mcp, wire its search and scoped-memory skills (treedb-repo-mcp setup), and index this workspace.";

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry === ".DS_Store") continue;
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
    return;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function btreeIcon(size = 32) {
  return (
    `<img class="brand-logo brand-logo--light" src="/treedb-logo-light.svg" width="${size}" height="${size}" alt="" aria-hidden="true">` +
    `<img class="brand-logo brand-logo--dark" src="/treedb-logo-dark.svg" width="${size}" height="${size}" alt="" aria-hidden="true">`
  );
}

function renderClientWorkbench(prefix = "home") {
  const id = (name) => `${prefix}-${name}`;
  return `
        <div class="tactile-panel" data-workbench>
          <div class="tactile-panel-head">
            <span class="tactile-panel-label">CLI Setup by Agent</span>
            <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-active>Copy</button>
          </div>
          <div class="tactile-tabs" role="tablist" aria-label="Coding agent setup">
            <button class="tactile-tab" role="tab" aria-selected="true" aria-controls="${id("claude")}" id="${id("tab-claude")}">Claude Code</button>
            <button class="tactile-tab" role="tab" aria-selected="false" aria-controls="${id("codex")}" id="${id("tab-codex")}">Codex</button>
            <button class="tactile-tab" role="tab" aria-selected="false" aria-controls="${id("cursor")}" id="${id("tab-cursor")}">Cursor</button>
            <button class="tactile-tab" role="tab" aria-selected="false" aria-controls="${id("pi")}" id="${id("tab-pi")}">Pi</button>
            <button class="tactile-tab" role="tab" aria-selected="false" aria-controls="${id("agy")}" id="${id("tab-agy")}">Antigravity</button>
          </div>

          <div class="tactile-codebox">
            <div class="tab-panel is-active" id="${id("claude")}" role="tabpanel" aria-labelledby="${id("tab-claude")}">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup --client claude
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync</code></pre>
            </div>

            <div class="tab-panel" id="${id("codex")}" role="tabpanel" aria-labelledby="${id("tab-codex")}">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup --client codex
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync</code></pre>
            </div>

            <div class="tab-panel" id="${id("cursor")}" role="tabpanel" aria-labelledby="${id("tab-cursor")}">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup --client cursor
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync</code></pre>
            </div>

            <div class="tab-panel" id="${id("pi")}" role="tabpanel" aria-labelledby="${id("tab-pi")}">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync
pi install npm:@snissn/pi-treedb</code></pre>
            </div>

            <div class="tab-panel" id="${id("agy")}" role="tabpanel" aria-labelledby="${id("tab-agy")}">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup --client antigravity
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync</code></pre>
            </div>
          </div>
        </div>`;
}

function enhanceTablesHtml(html) {
  let out = html.replace(
    /<div class="((?:tactile-)?table-wrap)"(?![^>]*role=)/g,
    '<div class="$1" role="region" aria-label="Data table"',
  );
  out = out.replace(/<table class="((?:data|tactile)-table)([^"]*)">([\s\S]*?)<\/table>/g, (match, baseCls, restCls, inner) => {
    const theadMatch = inner.match(/<thead>[\s\S]*?<\/thead>/);
    let updatedInner = inner;
    let colCount = 0;
    if (theadMatch) {
      const thead = theadMatch[0];
      colCount = (thead.match(/<th\b/g) || []).length;
      const scopedThead = thead.replace(/<th(?![^>]*scope=)(\s|>)/g, '<th scope="col"$1');
      updatedInner = inner.replace(thead, scopedThead);
    }
    const needsSticky =
      colCount >= 5 && !restCls.includes("table--sticky-col") && !restCls.includes("table--no-sticky-col");
    const cls = needsSticky ? `${baseCls}${restCls} table--sticky-col` : `${baseCls}${restCls}`;
    return `<table class="${cls}">${updatedInner}</table>`;
  });
  return out;
}

function renderShell({ title, description, canonicalPath, markdownPath, currentNav, jsonLd, bodyHtml }) {
  const enhancedBodyHtml = enhanceTablesHtml(bodyHtml);
  const canonicalUrl = `https://treedb.dev${canonicalPath}`;
  const ogImage =
    canonicalPath === "/agents"
      ? "https://treedb.dev/og-agents.png"
      : "https://treedb.dev/og-engine.png";
  const ghHref =
    canonicalPath === "/agents"
      ? "https://github.com/snissn/treedb-repo-mcp"
      : "https://github.com/snissn/gomap";

  const navLink = (href, label, key) =>
    `<a href="${href}"${currentNav === key ? ' aria-current="page"' : ""}>${label}</a>`;

  const mdLinkTag = markdownPath
    ? `\n  <link rel="alternate" type="text/markdown" href="${markdownPath}" title="Markdown version">`
    : "";

  const ldTag = jsonLd
    ? `\n  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#f7f7ea">
  <link rel="canonical" href="${canonicalUrl}">${mdLinkTag}
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${ogImage}">
  <meta name="go-import" content="treedb.dev git https://github.com/snissn/treedb">
  <meta name="go-source" content="treedb.dev https://github.com/snissn/treedb https://github.com/snissn/treedb/tree/main{/dir} https://github.com/snissn/treedb/blob/main{/dir}/{file}#L{line}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/SourceSansPro-Regular.otf" as="font" type="font/otf" crossorigin>
  <link rel="preload" href="/fonts/SourceSansPro-Bold.otf" as="font" type="font/otf" crossorigin>
  <script>
    (function(){
      var k="treedb-theme",s=null;
      try{var v=localStorage.getItem(k);if(v==="light"||v==="dark")s=v;}catch(e){}
      var mq=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)");
      var t=s||(mq&&mq.matches?"dark":"light");
      var r=document.documentElement;
      r.dataset.theme=t;
      r.style.colorScheme=t;
      var m=document.querySelector('meta[name="theme-color"]');
      if(m)m.setAttribute("content",t==="dark"?"#111310":"#f7f7ea");
    })();
  </script>
  <link rel="stylesheet" href="/styles.css">${ldTag}
  <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-K5V8HL2L"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
  </script>
</head>
<body>
  <div class="preview-banner" role="region" aria-label="Pre-Alpha Developer Preview status">
    <div class="preview-banner-inner">
      <p class="preview-banner-text"><span class="preview-banner-badge">Pre-Alpha</span>TreeDB is in Pre-Alpha Developer Preview&nbsp;— APIs &amp; on-disk formats may evolve. Test it out &amp; share feedback on <a class="preview-banner-link" href="https://github.com/snissn/gomap" target="_blank" rel="noopener">GitHub&nbsp;<span aria-hidden="true">→</span></a></p>
    </div>
  </div>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand-mark" href="/" aria-label="TreeDB home">
        ${btreeIcon(32)}
        <span class="brand-wordmark">Tree<span class="brand-wordmark-db">DB</span></span>
      </a>
      <nav class="site-nav" id="site-nav" aria-label="Primary">
        ${navLink("/agents", "Agents", "agents")}
        ${navLink("/use-cases", "Use Cases", "use-cases")}
        ${navLink("/engine", "Engine", "engine")}
        ${navLink("/object-storage", "Object Storage", "object-storage")}
        ${navLink("/analytics", "Analytics", "analytics")}
        ${navLink("/benchmarks", "Benchmarks", "benchmarks")}
        ${navLink("/docs", "Docs", "docs")}
        <a class="nav-ext" href="${ghHref}" target="_blank" rel="noopener">GitHub ↗</a>
      </nav>
      <div class="header-actions">
        <button class="nav-menu-btn" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-nav">Menu</button>
        <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark mode" title="Switch to dark mode">
          <svg class="theme-icon theme-icon--moon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          <svg class="theme-icon theme-icon--sun" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
        </button>
      </div>
    </div>
  </header>

  <main>
${enhancedBodyHtml}
  </main>

  <footer class="site-footer">
    <div class="footer-brand">
      <a class="brand-mark brand-mark--sm" href="/" aria-label="TreeDB home">
        ${btreeIcon(22)}
        <span class="brand-wordmark">Tree<span class="brand-wordmark-db">DB</span></span>
      </a>
      <span>· MIT Licensed · Compressed B+Tree Storage &amp; Local Agent Indexing</span>
    </div>
    <div class="footer-links">
      <a href="/agents">Agents</a>
      <a href="/use-cases">Use Cases</a>
      <a href="/engine">Engine</a>
      <a href="/object-storage">Object Storage</a>
      <a href="/analytics">Analytics</a>
      <a href="/benchmarks">Benchmarks</a>
      <a href="/clickbench">ClickBench</a>
      <a href="/docs">Docs</a>
      <a href="/llms.txt">llms.txt</a>
      <a href="/llms-full.txt">llms-full.txt</a>
      <a href="/install.sh">install.sh</a>
      <a href="https://formal-papers.treedb.dev">Formal Papers</a>
      <a href="https://github.com/snissn/treedb-repo-mcp" target="_blank" rel="noopener">treedb-repo-mcp</a>
      <a href="https://github.com/snissn/gomap" target="_blank" rel="noopener">gomap</a>
    </div>
  </footer>
  <script src="/app.js" defer></script>
</body>
</html>
`;
}

function renderAgentBenchmarkStory({ onBand = false, includeDeterministicRow = false } = {}) {
  const cardSurface = onBand ? "eval-card" : "eval-card eval-card--sage";
  const deterministicRow = includeDeterministicRow
    ? `
            <tr>
              <td><strong>Deterministic Search Payload (<code>N=15</code>)</strong></td>
              <td class="num">8 / 15 hit@1 · 279,081 est. tok</td>
              <td class="num"><strong>14 / 15 hit@1</strong> · 15 / 15 <code>drift=false</code></td>
              <td><strong>+6 hit@1</strong> and <strong>14.5× smaller context payloads (-93.1%)</strong> vs. <code>git grep</code> + top-3 <code>read_file</code></td>
            </tr>`
    : "";

  return `
      <div class="eval-story">
        <article class="eval-block">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Suite</th>
                  <th class="num">Vanilla (Grep / Read)</th>
                  <th class="num">TreeDB</th>
                  <th>Outcome</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>ORCA-Bench</strong> (<code>N=23</code> SRE incidents)</td>
                  <td class="num">12 / 23 (52.2%)</td>
                  <td class="num"><strong>20 / 23 (87.0%)</strong></td>
                  <td><strong>+34.8 pp</strong> · <strong>8/8 (100%) on Hard</strong> · <strong>0 hallucinations</strong> (vs. 4 Vanilla)</td>
                </tr>
                <tr>
                  <td><strong>SWE-bench Verified</strong> (<code>N=20</code> GitHub issues)</td>
                  <td class="num">10 / 20 (50.0%)</td>
                  <td class="num"><strong>15 / 20 (75.0%)</strong><br />with scoped handoff</td>
                  <td><strong>+25.0 pp</strong> · <strong>0 regressions</strong> · <strong>-27.3% tokens per solved issue</strong></td>
                </tr>
                <tr>
                  <td><strong>Token-Diet v2</strong> (<code>N=8</code> multi-hop tasks, Gemini)</td>
                  <td class="num">6 / 8 (75.0%)</td>
                  <td class="num"><strong>7 / 8 (87.5%)</strong></td>
                  <td><strong>+12.5 pp</strong> · <strong>0 regressions</strong> · <strong>-15.4% tokens per solved task</strong></td>
                </tr>
                <tr>
                  <td><strong>Token-Diet v2</strong> (<code>N=4</code>, Claude Code CLI)</td>
                  <td class="num">2 / 4 (50.0%)</td>
                  <td class="num">2 / 4 (50.0%)</td>
                  <td>Tie on 4-task sample (0 regressions)</td>
                </tr>${deterministicRow}
              </tbody>
            </table>
          </div>
        </article>

        <article class="eval-block">
          <div class="eval-grid-2">
            <div class="${cardSurface}">
              <div class="eval-card-label">Token Efficiency · Total Tokens / Solved Tasks</div>
              <h4>-27.3% fewer tokens per solve on SWE-bench · -15.4% on Token-Diet v2</h4>
              <p><strong>SWE-bench Verified (N=20):</strong> <strong>78,184</strong> vs. 107,524 tokens per solved issue (<strong>-27.3%</strong>). On issues both solved, token spend was nearly identical (53.9k vs. 53.3k).</p>
              <p><strong>Token-Diet v2 (N=8):</strong> <strong>71,331</strong> vs. 84,280 tokens per solve (<strong>-15.4%</strong>); on the 6 tasks both solved, fewer turns (8.3 vs. 10.2) and lower wall-clock latency (18.7 s vs. 22.4 s).</p>
            </div>
            <div class="${cardSurface} eval-card--accent">
              <div class="eval-card-label">Root-Cause Reliability · ORCA-Bench (N=23)</div>
              <h4>87.0% accuracy with zero path hallucinations</h4>
              <p>On the 10 incidents where grep returned empty matches and failed, TreeDB located the cross-service symbols and call graphs and solved all 10 (<strong>100% on Hard</strong>, <strong>0</strong> path hallucinations vs. 4 on Vanilla).</p>
            </div>
          </div>
        </article>
      </div>`;
}

function buildHomePage() {
  const bodyHtml = `
    <section class="hero hero--home">
      <div class="hero-inner">
        <h1 class="hero-title">TreeDB is a new B+Tree database engine built for speed, durability, and RAM/disk efficiency.</h1>
      </div>
    </section>

    <div class="statement-band">
      <div class="statement-band-inner">
        <p class="statement-band-lead">TreeDB has insane performance. Check out our <a href="/benchmarks">benchmarks</a>.</p>
      </div>
    </div>

    <section class="agents-spotlight" id="mcp-agents">
      <div class="agents-card">
        <div>
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>TreeDB for Coding Agents · 100% Local · v0.16.0</div>
          <h2 class="agents-title">TreeDB-powered Code Search and Memory for your agents</h2>
          <p class="agents-lead">Faster completion times and higher coding success rates for Claude Code, Codex, Cursor, Pi, and Antigravity. Code indexing runs locally on your development environment and uses fewer resources than competitors.</p>
          <div class="agents-stat-tray" aria-label="Measured improvements">
            <div class="agents-stat">
              <strong>+25%</strong>
              <span>More tasks solved</span>
            </div>
            <div class="agents-stat">
              <strong>-27%</strong>
              <span>Fewer tokens</span>
            </div>
          </div>
        </div>
        <div class="quickstart-panel" data-workbench data-no-hash>
          <div class="quickstart-tabs" role="tablist" aria-label="1-command quickstart">
            <button class="quickstart-tab" type="button" role="tab" aria-selected="true" aria-controls="qs-mcp" id="qs-tab-mcp">Code Agent MCP</button>
            <button class="quickstart-tab" type="button" role="tab" aria-selected="false" aria-controls="qs-memory" id="qs-tab-memory">server-memory Drop-In</button>
            <button class="quickstart-tab" type="button" role="tab" aria-selected="false" aria-controls="qs-mem0" id="qs-tab-mem0">mem0 Vector+Graph</button>
            <button class="quickstart-tab" type="button" role="tab" aria-selected="false" aria-controls="qs-es" id="qs-tab-es">ES-Compat</button>
          </div>
          <div class="quickstart-well">
            <div class="tab-panel is-active" id="qs-mcp" role="tabpanel" aria-labelledby="qs-tab-mcp">
              <pre data-copy-source="curl -fsSL https://treedb.dev/install.sh | TREEDB_MCP_AUTO_SETUP=1 sh"><code>curl -fsSL https://treedb.dev/install.sh | TREEDB_MCP_AUTO_SETUP=1 sh</code></pre>
              <p class="quickstart-caption">Installs the local binary and wires Claude Code, Codex, Cursor, Pi, and Antigravity. Or paste <a href="/llms.txt"><code>treedb.dev/llms.txt</code></a> into your agent.</p>
            </div>
            <div class="tab-panel" id="qs-memory" role="tabpanel" aria-labelledby="qs-tab-memory" hidden>
              <pre data-copy-source="treedb-repo-mcp memory-serve --compat=server-memory --db ~/.treedb/memory"><code>treedb-repo-mcp memory-serve --compat=server-memory --db ~/.treedb/memory</code></pre>
              <p class="quickstart-caption">Drop-in replacement for all 9 <code>@modelcontextprotocol/server-memory</code> tools with WAL crash durability and 1,361× faster <code>open_nodes</code>.</p>
            </div>
            <div class="tab-panel" id="qs-mem0" role="tabpanel" aria-labelledby="qs-tab-mem0" hidden>
              <pre data-copy-source="treedb-repo-mcp serve --enable-mem0-api --db ~/.treedb/mem0"><code>treedb-repo-mcp serve --enable-mem0-api --db ~/.treedb/mem0</code></pre>
              <p class="quickstart-caption">Unified vector + graph memory in 1 binary (lazy-HNSW + <code>scalar_u8</code> + <code>5.6×</code> faster 10k scoped graph traversal).</p>
            </div>
            <div class="tab-panel" id="qs-es" role="tabpanel" aria-labelledby="qs-tab-es" hidden>
              <pre data-copy-source="treedb-repo-mcp serve --enable-es-compat --db ~/.treedb/es"><code>treedb-repo-mcp serve --enable-es-compat --db ~/.treedb/es</code></pre>
              <p class="quickstart-caption">Elasticsearch-compatible <code>/_bulk</code> &amp; <code>/_search</code> HTTP subset with 4.8×–9.3× lower RAM than OpenSearch 2.19.0.</p>
            </div>
          </div>
          <div class="quickstart-actions">
            <button class="agents-btn agents-btn--primary" type="button" data-copy-active>Copy command</button>
            <button class="agents-btn agents-btn--secondary" type="button" data-copy-text="${AGENT_PROMPT}">Copy agent prompt</button>
            <a class="quickstart-link" href="/agents">Learn more →</a>
            <a class="quickstart-link" href="/use-cases#runnable-kits">Runnable kits →</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight" id="under-the-hood">
      <div class="eyebrow">Under the Hood</div>
      <h2 class="section-title" style="margin-top:0.45rem; font-size:1.7rem;">The engine powering it.</h2>
      <div class="step-grid">
        <div class="step-item step-item--soft">
          <h3>Storage Engine</h3>
          <p>Embedded Go library, MongoDB-compatible gateway, native TCP wire server, and multi-node Raft.</p>
          <a class="link-action" href="/engine">Explore /engine →</a>
        </div>
        <div class="step-item step-item--soft">
          <h3>Real-Time JSON Analytics</h3>
          <p>Keep full lossless JSON documents alongside compressed analytical columns in one process.</p>
          <a class="link-action" href="/analytics">Explore /analytics →</a>
        </div>
        <div class="step-item step-item--soft">
          <h3>Benchmarks &amp; Caveats</h3>
          <p>All 5-way coding agent, ORCA &amp; SWE-bench, 4 GiB survival, ClickHouse, PostgreSQL 17, MongoDB 9, SQLite, vector, OpenSearch, <code>server-memory</code>, and <code>mem0</code> results.</p>
          <a class="link-action" href="/benchmarks">Explore /benchmarks →</a>
        </div>
      </div>
      <div style="margin-top:1.5rem; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.75rem; padding-top:1.15rem; border-top:1px solid var(--rule-strong);">
        <p style="margin:0; font-size:0.95rem; color:var(--text-body);"><strong>One engine, seven workloads:</strong> Column Store HTAP, MongoDB-compatible documents, embedded KV, code &amp; docs MCP, scoped agent memory, enterprise RAG, and LLM observability.</p>
        <a class="tactile-btn tactile-btn--secondary tactile-btn--sm" href="/use-cases">Explore Use Cases →</a>
      </div>
    </section>

    <section class="section section--tight" id="live-wasm-demos">
      <div class="eyebrow">Live in Browser WebAssembly</div>
      <h2 class="section-title" style="margin-top:0.45rem; font-size:1.7rem;">Try TreeDB WASM + OPFS with zero server.</h2>
      <div class="tactile-card tactile-card--ivory" style="margin-top:1rem;">
        <div style="display:flex; flex-wrap:wrap; align-items:flex-start; justify-content:space-between; gap:1rem;">
          <div style="max-width:68ch;">
            <div class="eyebrow" style="margin-bottom:0.35rem;">Google DeepMind Formal Papers &amp; PaperLib</div>
            <h3 style="margin:0 0 0.45rem; font-size:1.3rem;">Interactive Lean 4 Mathematical Atlas powered by TreeDB WASM</h3>
            <p style="margin:0; color:var(--text-body);">Browse 30 mathematical areas, formalized papers, subtopics, and 566,231 Lean 4 declarations directly in your browser. TreeDB compiles to <code>js/wasm</code> on OPFS, boots from a <code>0.11 MiB</code> metadata pack, and lazy-fetches only the <code>128 KiB</code> value-log blocks your queries touch over HTTP <code>206 Range</code> — with a live BitTorrent-style OPFS piece-map inspector.</p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:0.6rem; align-items:center;">
            <a class="tactile-btn tactile-btn--primary" href="https://formal-papers.treedb.dev">Explore Formal Papers →</a>
            <a class="tactile-btn tactile-btn--secondary tactile-btn--sm" href="https://github.com/snissn/formal-papers" target="_blank" rel="noopener">GitHub ↗</a>
          </div>
        </div>
        <div class="stat-tray stat-tray--4" style="margin-top:1.15rem;">
          <div class="stat-cell"><strong>85,809</strong><span>Lean 4 files indexed</span></div>
          <div class="stat-cell"><strong>566,231</strong><span>Declarations &amp; 4,591 megatheorems</span></div>
          <div class="stat-cell"><strong>0.11 MiB</strong><span>Cold boot meta pack (4 MiB index.db)</span></div>
          <div class="stat-cell"><strong>128 KiB</strong><span>Lazy HTTP 206 OPFS blocks</span></div>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    title: "TreeDB — Compressed Copy-on-Write B+Tree Engine & Local Agent Search",
    description:
      "TreeDB is a new B+Tree database engine built for speed, durability, and RAM/disk efficiency — powering local coding-agent search and memory, Mongo wire compatibility, vectors, and real-time JSON analytics.",
    canonicalPath: "/",
    markdownPath: "/index.md",
    currentNav: "home",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "TreeDB",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Linux, macOS",
      license: "https://opensource.org/licenses/MIT",
      url: "https://treedb.dev/",
      description:
        "TreeDB is a new B+Tree database engine built for speed, durability, and RAM/disk efficiency, plus a local MCP server for coding agents.",
    },
    bodyHtml,
  });
}

function buildAgentsPage() {
  const bodyHtml = `
    <section class="page-hero">
      <div class="page-hero-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>TreeDB for Agents · 100% Local</div>
      <h1 class="page-hero-title">Local code search, call graphs, and memory for your agents.</h1>
      <p class="page-hero-lead">Faster completion times and higher coding success rates for Claude Code, Codex, Cursor, Pi, and Antigravity — running locally on your machine with a fraction of the RAM.</p>
    </section>

    <section class="kit-section kit-section--narrow" style="padding-top:0;">
      <div class="tactile-card tactile-card--split">
        <div>
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>One Local Binary · Zero Cloud Uploads</div>
          <h2 class="agents-title">Find the right files on the first try.</h2>
          <p class="agents-lead">Instead of blind grep loops that dump whole files into context, TreeDB gives your agent ranked passages, exact symbol definitions, call graphs, and git-checked memory.</p>
          <div class="stat-tray" aria-label="Measured improvements">
            <div class="stat-tray-item">
              <strong>+25%</strong>
              <span>More tasks solved</span>
            </div>
            <div class="stat-tray-item">
              <strong>-27%</strong>
              <span>Fewer tokens</span>
            </div>
          </div>
          <div style="margin-top:1.35rem; display:flex; flex-wrap:wrap; gap:0.7rem;">
            <button class="tactile-btn tactile-btn--primary" type="button" data-copy-text="${AGENT_PROMPT}">Copy install prompt</button>
            <a class="tactile-btn tactile-btn--secondary" href="/benchmarks">See benchmarks →</a>
          </div>
        </div>
        ${renderClientWorkbench("agents")}
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="agent-benchmarks">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Coding Agent Benchmarks</span>
        <h2 class="kit-section-title">Higher solve rates, fewer tokens, faster completion.</h2>
        <p class="kit-section-lead">Measured head-to-head against vanilla grep + file reads across real GitHub issues, multi-hop tasks, and production SRE incidents.</p>
      </div>

      <div class="tactile-grid-3">
        <article class="tactile-card">
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>01 · Solve Rate</div>
          <h3 class="tactile-card-title">More coding &amp; SRE tasks solved</h3>
          <p class="tactile-card-sub">TreeDB lifts SWE-bench Verified pass rate from 50% to 75% with zero regressions, and boosts ORCA SRE root-cause accuracy from 52% to 87% (100% on Hard).</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>50% → 75%</strong>
              <span>SWE-bench</span>
            </div>
            <div class="stat-tray-item">
              <strong>52% → 87%</strong>
              <span>ORCA SRE</span>
            </div>
          </div>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">02 · Token &amp; Speed Gains</div>
          <h3 class="tactile-card-title">Fewer tokens and faster finishes</h3>
          <p class="tactile-card-sub">Ranked passages and exact symbol definitions cut search payloads by 14.5× — saving 25%–33% tokens per solved task and finishing 10%–21% faster across frontier models.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>-27.3%</strong>
              <span>Tokens / solve</span>
            </div>
            <div class="stat-tray-item">
              <strong>14.5×</strong>
              <span>Smaller payloads</span>
            </div>
          </div>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">03 · Reliability</div>
          <h3 class="tactile-card-title">8:1 wins with zero hallucinations</h3>
          <p class="tactile-card-sub">Across 51 paired tasks, TreeDB converted 16 vanilla grep failures into verified solves with only 2 regressions, and eliminated path hallucinations on every ORCA incident.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>16 vs. 2</strong>
              <span>Failures → solves</span>
            </div>
            <div class="stat-tray-item">
              <strong>0</strong>
              <span>Hallucinations</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="efficiency-vs-alternatives">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">vs. Alternative Code Indexers</span>
        <h2 class="kit-section-title">Built for real laptops — lowest RAM and disk footprint.</h2>
        <p class="kit-section-lead">Compared against CodeGraph, CodeDB, XERJ, and codebase-memory-mcp on bare-metal NVMe across Kubernetes (32k files) and the Linux kernel (97k files).</p>
      </div>

      <div class="tactile-grid-2">
        <article class="tactile-card">
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>Memory &amp; 4 GiB Survival</div>
          <h3 class="tactile-card-title">Only engine that survives 4 GiB laptops</h3>
          <p class="tactile-card-sub">In-memory graph indexers burn 4–16 GiB RAM and OOM-kill on large monorepos. TreeDB keeps call graphs and indexes compressed on disk, holding ~92–179 MiB steady RAM and finishing both Kubernetes and Linux inside a strict 4 GiB no-swap cap.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>~92–179 MiB</strong>
              <span>Steady RAM</span>
            </div>
            <div class="stat-tray-item">
              <strong>2 / 2</strong>
              <span>4 GiB survival</span>
            </div>
          </div>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">Disk, Latency &amp; Accuracy</div>
          <h3 class="tactile-card-title">Sub-millisecond queries, tiny disk, branch-exact</h3>
          <p class="tactile-card-sub">Dictionary-ZSTD compression keeps index size small enough to run across dozens of local repos at once. Warm symbol and caller lookups finish in under 1 ms while overlaying your exact git branch diff in memory so results never drift.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>&lt; 1 ms</strong>
              <span>Warm queries</span>
            </div>
            <div class="stat-tray-item">
              <strong>100%</strong>
              <span>Branch-exact</span>
            </div>
          </div>
        </article>
      </div>

      <div class="tactile-grid-2" style="margin-top:1.25rem;">
        <article class="tactile-card">
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>O(1) Blast Radius · Precomputed Depth-3 Reach</div>
          <h3 class="tactile-card-title">Instant depth-3 impact summaries in <code>9.17 µs</code></h3>
          <p class="tactile-card-sub">Precomputed depth-3 reach indexes (upcoming on <code>main</code>) let <code>code_graph(mode="blast_radius", depth=3, summary_only=true)</code> return compact impact counts in O(1) — <strong>19.8× faster</strong> than live BFS with a <strong>97.6% smaller payload</strong> (omit <code>summary_only</code> for full caller-file traversal).</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>9.17 µs (19.8×)</strong>
              <span>vs. live BFS</span>
            </div>
            <div class="stat-tray-item">
              <strong>-97.6%</strong>
              <span>Payload size</span>
            </div>
          </div>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">Cross-Service Graph · Pure Go (<code>CGO_ENABLED=0</code>)</div>
          <h3 class="tactile-card-title">Pure-Go HTTP API contract detection &amp; bridge matching</h3>
          <p class="tactile-card-sub">Static server-route and HTTP client-call extraction automatically matches cross-repo REST/HTTP contracts with zero CGO dependencies, bridging frontend, gateway, and backend call graphs inside <code>code_graph</code>.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>CGO=0</strong>
              <span>Pure-Go extractors</span>
            </div>
            <div class="stat-tray-item">
              <strong>Cross-repo</strong>
              <span>API bridge matching</span>
            </div>
          </div>
        </article>
      </div>

      <div style="margin-top:1.5rem; text-align:center; display:flex; flex-wrap:wrap; justify-content:center; gap:0.75rem;">
        <a class="tactile-btn tactile-btn--secondary" href="/benchmarks">Benchmark Suite Results →</a>
        <a class="tactile-btn tactile-btn--secondary" href="/object-storage">Zero-Server Object Storage Mode →</a>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="document-corpora">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">v0.16.0 · Local Document Corpora, Packs &amp; Demo Kits</span>
        <h2 class="kit-section-title">Index PDFs, Office docs &amp; citation graphs with zero cloud uploads.</h2>
        <p class="kit-section-lead">Point <code>--dir</code> at any folder of PDFs, <code>.docx</code>, <code>.xlsx</code>, <code>.pptx</code>, <code>.html</code>, and <code>.epub</code> files — served through the lean <code>&lt; 6 KB</code> <code>--profile=docs</code> MCP surface or streamed over HTTP <code>Range</code> from the live Federated Pack Catalog.</p>
      </div>

      <div class="tactile-grid-3">
        <article class="tactile-card">
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>01 · Selective GPU OCR &amp; Pure-Go Docs</div>
          <h3 class="tactile-card-title">LiteParse + LightOnOCR-3-0.8B + pure-Go rich docs</h3>
          <p class="tactile-card-sub">Fast native text extraction triages complex/scanned PDF pages to local GPU <code>LightOnOCR-3-0.8B</code> (<code>~1.19 GiB</code> peak VRAM, auto-sleeping to <code>0 MB</code> after 5m idle), while pure-Go extractors parse DOCX, XLSX, PPTX, HTML, and EPUB with zero external deps.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>0 MB</strong>
              <span>Idle GPU VRAM</span>
            </div>
            <div class="stat-tray-item">
              <strong>6 formats</strong>
              <span>PDF + Office/Web</span>
            </div>
          </div>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">02 · Caption Anchors &amp; Citation Graph</div>
          <h3 class="tactile-card-title">O(1) outlines &amp; TreeDB-native <code>doc_graph</code></h3>
          <p class="tactile-card-sub">Figure &amp; table captions index directly into <code>doc_outlines</code> for O(1) outline reads (<code>172.8 µs</code> on 200-page PDFs), and <code>doc_graph</code> traverses arXiv, DOI, RFC, and relative-path citations directly from TreeDB B-Tree indexes in <code>54.8 µs/op</code>.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>54.8 µs</strong>
              <span><code>doc_graph</code> cited_by</span>
            </div>
            <div class="stat-tray-item">
              <strong>&lt; 6 KB</strong>
              <span><code>--profile=docs</code></span>
            </div>
          </div>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">03 · Portable &amp; Remote-Range Packs</div>
          <h3 class="tactile-card-title">Live Federated Pack Catalog &amp; S3/R2 HTTP <code>Range</code></h3>
          <p class="tactile-card-sub">Resolve published packs from the live GitHub Pages Federated Pack Catalog (<code>https://snissn.github.io/treedb-repo-mcp/v1/registry.json</code>) or stream public HTTP <code>Range</code> packs (<code>treedb-pack-ietf-rfcs</code> <code>52.6 KiB</code> meta, <code>treedb-pack-arxiv-classics</code> <code>24.7 KiB</code> meta) with <code>0</code> local segment files and <code>0</code> warm repeats.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>0 local</strong>
              <span><code>.log</code> / <code>.tca</code> files</span>
            </div>
            <div class="stat-tray-item">
              <strong>0 reqs</strong>
              <span>Warm repeats</span>
            </div>
          </div>
        </article>
      </div>

      <article class="tactile-card" id="okf-knowledge-bundles" style="margin-top:1.5rem;">
        <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>04 · Native OKF v0.3 Knowledge Bundles · Landed on <code>main</code></div>
        <h3 class="tactile-card-title">Open Knowledge Format (OKF v0.3) frontmatter, trust ranking &amp; zero-FS <code>doc_graph(mode="okf")</code></h3>
        <p class="tactile-card-sub">Point <code>--dir</code> or <code>repo add</code> at any OKF v0.3 Markdown bundle (<code>index.md</code>, <code>log.md</code>, typed concepts) on <code>snissn/treedb-repo-mcp</code> <code>main</code> (<code>#397</code>): TreeDB strips YAML frontmatter with line-exact offsets, ranks attested/verified concepts above deprecated ones, adds collision-free inline search qualifiers (<code>okf:type=</code>, <code>okf:tag=</code>, <code>okf:trust=</code>, <code>okf:status=</code>, <code>okf:fresh</code>, <code>okf:bundle=</code>) with zero new top-level MCP tools, and serves bundle conformance &amp; lineage via bounded 2-pass <code>doc_graph(mode="okf")</code> (<code>+11 B</code> schema delta, keeping <code>--profile=docs</code> at <code>4,500 B</code>).</p>
        <div class="stat-tray stat-tray--4" style="margin-top:1rem;">
          <div class="stat-tray-item">
            <strong>4,500 B</strong>
            <span><code>--profile=docs</code> (<code>+11 B</code>)</span>
          </div>
          <div class="stat-tray-item">
            <strong>0.39 ms</strong>
            <span><code>doc_graph(mode="okf")</code> p50</span>
          </div>
          <div class="stat-tray-item">
            <strong>0.9524</strong>
            <span><code>Recall@1</code> (<code>+0.4762</code> vs FTS5)</span>
          </div>
          <div class="stat-tray-item">
            <strong>0.9762</strong>
            <span><code>MRR@10</code> (<code>+0.3095</code> vs FTS5)</span>
          </div>
        </div>
      </article>
    </section>

    <section class="kit-section kit-section--ruled" id="multi-agent-coordination">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Multi-Agent Coordination &amp; Human Legibility</span>
        <h2 class="kit-section-title">Peer Overlap Handshake Protocol &amp; live <code>/dashboard</code> fleet view.</h2>
        <p class="kit-section-lead">When multiple coding agents work concurrently across shared repositories, TreeDB MCP keeps every active agent's exact mission, owned paths, and peer-confirmed non-overlap boundaries visible to humans and peers at a glance.</p>
      </div>

      <div class="handshake-steps" aria-label="Peer Overlap Handshake steps">
        <article class="handshake-step">
          <span class="handshake-step-num">1</span>
          <h3>Check <code>agent_activity</code></h3>
          <p>Inspect active peer sessions, recent turns, unread messages, and live path leases before touching files.</p>
        </article>
        <article class="handshake-step">
          <span class="handshake-step-num">2</span>
          <h3>Confirm non-overlap via <code>agent_message</code></h3>
          <p>Verify path boundaries with active peers and gather quick plan feedback over scoped direct or broadcast threads.</p>
        </article>
        <article class="handshake-step">
          <span class="handshake-step-num">3</span>
          <h3>Acquire scoped <code>agent_lease</code></h3>
          <p>Claim an advisory heartbeat lease on <code>owned_paths</code> with TTL staleness checks, overlap detection, and monotonic fence tokens.</p>
        </article>
        <article class="handshake-step">
          <span class="handshake-step-num">4</span>
          <h3>Broadcast structured <code>register_turn</code></h3>
          <p>Publish concise <code>Goal | Repos | Owned Paths | Non-Overlap</code> updates so humans and peers see live progress immediately.</p>
        </article>
      </div>

      <div class="dashboard-mock" aria-label="Live /dashboard active agent fleet example">
        <div class="dashboard-mock-bar">
          <span class="dashboard-mock-title">Embedded <code>/dashboard</code> · Active Agent Fleet &amp; Leases</span>
          <div class="dashboard-mock-badges">
            <span class="dashboard-pill dashboard-pill--ok"><span class="dashboard-pill-dot" aria-hidden="true"></span>3 active leases</span>
            <span class="dashboard-pill">0 path conflicts</span>
            <span class="dashboard-pill">Goal | Repos | Owned Paths | Non-Overlap</span>
          </div>
        </div>
        <div class="dashboard-mock-table-wrap">
          <table class="tactile-table">
            <thead>
              <tr>
                <th>Agent &amp; Lease</th>
                <th>Goal</th>
                <th>Repos</th>
                <th>Owned Paths</th>
                <th>Non-Overlap</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong><code>agent-engine</code></strong><br /><span class="dashboard-pill dashboard-pill--ok"><span class="dashboard-pill-dot" aria-hidden="true"></span>heartbeat 14s ago</span></td>
                <td>Add slotted field-patch fast path &amp; unit benchmarks</td>
                <td><code>snissn/gomap</code></td>
                <td><code>TreeDB/collections/patch*</code></td>
                <td>Peer-confirmed disjoint from <code>TreeDB/sql/**</code> &amp; <code>TreeDB/mongo_gateway/**</code></td>
              </tr>
              <tr>
                <td><strong><code>agent-mcp</code></strong><br /><span class="dashboard-pill dashboard-pill--ok"><span class="dashboard-pill-dot" aria-hidden="true"></span>heartbeat 22s ago</span></td>
                <td>Wire ontology grounding &amp; PR blast-radius kit</td>
                <td><code>snissn/treedb-repo-mcp</code></td>
                <td><code>examples/pr-review-bot/**</code>, <code>internal/ontology/**</code></td>
                <td>Peer-confirmed disjoint from <code>internal/dashboard/**</code></td>
              </tr>
              <tr>
                <td><strong><code>agent-site</code></strong><br /><span class="dashboard-pill dashboard-pill--ok"><span class="dashboard-pill-dot" aria-hidden="true"></span>heartbeat 8s ago</span></td>
                <td>Publish 6-workload showcase &amp; coordination docs</td>
                <td><code>snissn/treedb-site</code></td>
                <td><code>scripts/build.mjs</code>, <code>public/llms.txt</code></td>
                <td>Isolated worktree; zero overlap with backend repos</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="dashboard-mock-foot">
          <strong>Human-legible by design:</strong> Open <code>http://127.0.0.1:7337/dashboard</code> to inspect every active agent's exact mission, owned paths, heartbeat TTL, peer-confirmed non-overlap boundaries, and code-linked <code>agent_memories</code> in real time — or override/release stale leases with an automatic notification to the displaced holder.
        </div>
      </div>
    </section>

    <section class="kit-section kit-section--narrow" id="search-skill">
      <div class="tactile-card tactile-card--split">
        <div>
          <span class="eyebrow">Automatic Setup · v0.16.0</span>
          <h2 class="tactile-card-title">One command wires MCP, templates &amp; drop-in memory.</h2>
          <p class="tactile-card-sub">Running <code>treedb-repo-mcp setup</code> registers the MCP server and bundled Search &amp; Memory skills for Claude Code, Codex, Cursor, and Antigravity. Use <code>treedb-repo-mcp setup --emit-templates &lt;dir&gt;</code> to scaffold <code>.cursor/rules/treedb.mdc</code>, <code>CLAUDE.md</code>, and <code>AGENTS.md</code> in any repo, or run drop-in <code>treedb-repo-mcp memory-serve --compat=server-memory</code> (all 9 <code>@modelcontextprotocol/server-memory</code> tools) and pure-stdlib <code>integrations/mem0-treedb/</code>. Turnkey <code>v0.16.0</code> kits include Ontology-Grounded Sales RAG (<code>examples/customer-rag-demo/</code>, <strong>14/14</strong> at <code>p50=0.89 ms</code> vs. <code>3/14</code> Naive NER GraphRAG vs. <code>3/14</code> Raw SQLite FTS5) and the vendor-neutral PR Review Bot (<code>examples/pr-review-demo/</code>).</p>
          <div style="margin-top:1.25rem; display:flex; flex-wrap:wrap; gap:0.7rem;">
            <a class="tactile-btn tactile-btn--primary" href="/docs">Read Docs →</a>
            <a class="tactile-btn tactile-btn--secondary" href="/use-cases">Use Cases &amp; Kits →</a>
            <a class="tactile-btn tactile-btn--secondary" href="https://github.com/snissn/treedb-repo-mcp" target="_blank" rel="noopener">GitHub ↗</a>
          </div>
        </div>

        <div class="tactile-panel">
          <div class="tactile-panel-head">
            <span class="tactile-panel-label">Or paste this into your agent</span>
            <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-text="${AGENT_PROMPT}">Copy</button>
          </div>
          <p class="agents-prompt-box">${AGENT_PROMPT}</p>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    title: "TreeDB for Agents — Local Code Search, Call Graphs & Drift-Checked Memory",
    description:
      "Give Claude Code, Codex, Cursor, Pi, and Antigravity commit-exact local code search, AST call graphs, GitHub PR history, and git-drift-checked memory in one static binary.",
    canonicalPath: "/agents",
    markdownPath: "/agents.md",
    currentNav: "agents",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "TreeDB for Agents (treedb-repo-mcp)",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Linux, macOS",
      license: "https://opensource.org/licenses/MIT",
      url: "https://treedb.dev/agents",
      downloadUrl: "https://treedb.dev/install.sh",
      description:
        "Local MCP server and CLI providing commit-exact code search, AST call-graph traversal, GitHub issue/PR search, and code-linked agent memory with automatic stale-code drift detection.",
    },
    bodyHtml,
  });
}

function buildUseCasesPage() {
  const bodyHtml = `
    <section class="page-hero">
      <div class="page-hero-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>One Engine · Seven Production Workloads</div>
      <h1 class="page-hero-title">What you can build on TreeDB.</h1>
      <p class="page-hero-lead">From 1B-row lossless JSON analytics and MongoDB-compatible documents to commit-exact code MCP, scoped agent memory, enterprise RAG, and OTLP observability — all on one single-binary Go storage engine.</p>
      <nav class="usecase-jump-bar" aria-label="Jump to section">
        <a class="usecase-jump-link" href="#runnable-kits">Runnable Kits</a>
        <a class="usecase-jump-link" href="#column-store">01 · Column Store</a>
        <a class="usecase-jump-link" href="#document-db">02 · Document DB</a>
        <a class="usecase-jump-link" href="#embedded-kv">03 · Embedded KV</a>
        <a class="usecase-jump-link" href="#code-docs-mcp">04 · Code &amp; Docs MCP</a>
        <a class="usecase-jump-link" href="#agent-memory">05 · Agent Memory</a>
        <a class="usecase-jump-link" href="#enterprise-rag-pr-bot">06 · RAG &amp; PR Bot</a>
        <a class="usecase-jump-link" href="#llm-observability">07 · LLM Observability</a>
        <a class="usecase-jump-link" href="#footprint-tco">Footprint &amp; TCO</a>
      </nav>
    </section>

    <section class="kit-section" id="runnable-kits" style="padding-top:0.5rem;">
      <div class="kit-section-head">
        <span class="eyebrow">Runnable Kits Showcase · Copy &amp; Run Locally</span>
        <h2 class="kit-section-title">Turnkey kits, drop-in benchmarks &amp; live pack catalog.</h2>
        <p class="kit-section-lead">Clone and run any kit on your own hardware in minutes — zero external clusters or cloud lock-in.</p>
      </div>
      <div class="kits-grid">
        <article class="kit-card">
          <div class="kit-card-head">
            <span class="kit-card-tag">Enterprise RAG</span>
            <span class="kit-card-metric">14/14 · 0.89 ms</span>
          </div>
          <h3 class="kit-card-title">Ontology-Grounded Sales RAG</h3>
          <p class="kit-card-desc">Unifies Postgres/SQL facts with PDF/DOCX/XLSX corpora via explicit <code>ontology.json</code> grounding.</p>
          <div class="kit-card-cmd-row">
            <span class="kit-card-cmd">git clone https://github.com/snissn/treedb-repo-mcp &amp;&amp; cd treedb-repo-mcp/examples/customer-rag-demo</span>
            <button class="kit-card-copy" type="button" data-copy-text="git clone https://github.com/snissn/treedb-repo-mcp && cd treedb-repo-mcp/examples/customer-rag-demo">Copy</button>
          </div>
          <div class="kit-card-foot">
            <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/examples/customer-rag-demo" target="_blank" rel="noopener">examples/customer-rag-demo ↗</a>
          </div>
        </article>

        <article class="kit-card">
          <div class="kit-card-head">
            <span class="kit-card-tag">PR Automation</span>
            <span class="kit-card-metric">ref=&lt;pr_sha&gt; AST</span>
          </div>
          <h3 class="kit-card-title">Vendor-Neutral PR Review Bot</h3>
          <p class="kit-card-desc">Commit-exact AST blast-radius analysis and <code>[STALE CODE]</code> drift alerts over Streamable HTTP or CI.</p>
          <div class="kit-card-cmd-row">
            <span class="kit-card-cmd">git clone https://github.com/snissn/treedb-repo-mcp &amp;&amp; cd treedb-repo-mcp/examples/pr-review-demo</span>
            <button class="kit-card-copy" type="button" data-copy-text="git clone https://github.com/snissn/treedb-repo-mcp && cd treedb-repo-mcp/examples/pr-review-demo">Copy</button>
          </div>
          <div class="kit-card-foot">
            <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/examples/pr-review-demo" target="_blank" rel="noopener">examples/pr-review-demo ↗</a>
          </div>
        </article>

        <article class="kit-card">
          <div class="kit-card-head">
            <span class="kit-card-tag">ES-Compat</span>
            <span class="kit-card-metric">4.8×–9.3× less RAM</span>
          </div>
          <h3 class="kit-card-title">ES-Compat vs. OpenSearch 2.19</h3>
          <p class="kit-card-desc">Reproducible 10k / 100k / 1M <code>/_bulk</code> &amp; <code>/_search</code> head-to-head harness with 100% hit parity.</p>
          <div class="kit-card-cmd-row">
            <span class="kit-card-cmd">treedb-repo-mcp serve --enable-es-compat --db ~/.treedb/es</span>
            <button class="kit-card-copy" type="button" data-copy-text="treedb-repo-mcp serve --enable-es-compat --db ~/.treedb/es">Copy</button>
          </div>
          <div class="kit-card-foot">
            <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/examples/es-compat-bench" target="_blank" rel="noopener">examples/es-compat-bench ↗</a>
          </div>
        </article>

        <article class="kit-card">
          <div class="kit-card-head">
            <span class="kit-card-tag">Agent Memory</span>
            <span class="kit-card-metric">1,361× open_nodes</span>
          </div>
          <h3 class="kit-card-title">server-memory Drop-In Bench</h3>
          <p class="kit-card-desc">All 9 <code>@modelcontextprotocol/server-memory</code> tools, WAL crash durability, scaling 1k to 1M entities.</p>
          <div class="kit-card-cmd-row">
            <span class="kit-card-cmd">treedb-repo-mcp memory-serve --compat=server-memory --db ~/.treedb/memory</span>
            <button class="kit-card-copy" type="button" data-copy-text="treedb-repo-mcp memory-serve --compat=server-memory --db ~/.treedb/memory">Copy</button>
          </div>
          <div class="kit-card-foot">
            <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/examples/server-memory-bench" target="_blank" rel="noopener">examples/server-memory-bench ↗</a>
          </div>
        </article>

        <article class="kit-card">
          <div class="kit-card-head">
            <span class="kit-card-tag">Vector + Graph</span>
            <span class="kit-card-metric">5.6× graph · 1 binary</span>
          </div>
          <h3 class="kit-card-title">mem0 Unified Vector + Graph</h3>
          <p class="kit-card-desc">Drop-in <code>--enable-mem0-api</code> adapter collapsing vector + graph memory into one persistent binary.</p>
          <div class="kit-card-cmd-row">
            <span class="kit-card-cmd">treedb-repo-mcp serve --enable-mem0-api --db ~/.treedb/mem0</span>
            <button class="kit-card-copy" type="button" data-copy-text="treedb-repo-mcp serve --enable-mem0-api --db ~/.treedb/mem0">Copy</button>
          </div>
          <div class="kit-card-foot">
            <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/adapters/mem0" target="_blank" rel="noopener">adapters/mem0/ ↗</a>
          </div>
        </article>

        <article class="kit-card">
          <div class="kit-card-head">
            <span class="kit-card-tag">Zero-Server Packs</span>
            <span class="kit-card-metric">1.53 MiB boot</span>
          </div>
          <h3 class="kit-card-title">Federated Pack Catalog</h3>
          <p class="kit-card-desc">Live GitHub Pages registry of pre-built dependency &amp; docs packs served over HTTP 206 Range.</p>
          <div class="kit-card-cmd-row">
            <span class="kit-card-cmd">curl -fsSL https://snissn.github.io/treedb-repo-mcp/v1/registry.json</span>
            <button class="kit-card-copy" type="button" data-copy-text="curl -fsSL https://snissn.github.io/treedb-repo-mcp/v1/registry.json">Copy</button>
          </div>
          <div class="kit-card-foot">
            <a class="link-action" href="https://snissn.github.io/treedb-repo-mcp/" target="_blank" rel="noopener">Browse Pack Catalog ↗</a>
          </div>
        </article>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="workloads">
      <div class="kit-section-head">
        <span class="eyebrow">Seven Production Workloads</span>
        <h2 class="kit-section-title">One embedded B+Tree engine across analytics, documents, and agents.</h2>
      </div>
      <div class="tactile-grid-2">
        <article class="tactile-card" id="column-store">
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>01 · Column Store / HTAP Analytics</div>
          <h2 class="tactile-card-title">1B-row lossless JSON analytics &amp; 43/43 ClickBench SQL</h2>
          <p class="tactile-card-sub">Store full lossless JSON documents alongside compressed analytical columns and a primary <code>_id</code> B+Tree in one durable process — no separate OLAP cluster or ETL pipeline.</p>
          <details class="workload-details">
            <summary>Verified cloud &amp; bare-metal numbers (1B EC2 JSONBench, ClickBench 43/43)</summary>
            <ul class="tactile-list">
              <li><strong>1B Bluesky JSONBench (AWS EC2 <code>m6i.8xlarge</code>, 999,999,245 rows, durable, MinLZ, <code>gomap@a62c87de</code>):</strong> <strong>16m 11s</strong> parallel multi-file durable load + checkpoint (<code>1,029,638 rows/s</code>, <strong>7.03× faster</strong> than ClickHouse <code>1h 53m 49s</code> via <code>COPY FROM</code> / <code>IngestFiles</code>) and <strong>97.94 GiB</strong> WAL-excluded disk — <strong>1.90× smaller</strong> than same-box official ClickHouse <code>server</code> <code>26.12.1.1997</code> (<code>185.79 GiB</code>); optional ZSTD compaction (<code>34m 15s</code>) trims disk further to <strong>94.80 GiB</strong> (<strong>1.96× smaller</strong>) and cuts cold latency further (Event Volume <code>3.34 ms</code>, Hourly Feed Histogram <code>2.74 ms</code>, Earliest Post <code>9.99 ms</code>).</li>
              <li><strong>Strict pure column scan (<code>no_aggregate_metadata</code>) at 1B (MinLZ):</strong> Sweeps all <strong>5/5</strong> official JSONBench queries warm and cold against ClickHouse 26.12 — Event Volume Breakdown <strong>44.0 ms</strong> warm / <strong>82.8 ms</strong> cold (<strong>3.93× / 2.72×</strong>), Filtered Unique-Author Reach <strong>574.2 ms</strong> / <strong>604.4 ms</strong> (<strong>5.20× / 5.49×</strong>), Hourly Feed Engagement Histogram <strong>513.1 ms</strong> / <strong>555.6 ms</strong> (<strong>2.01× / 12.6×</strong>), Earliest Post per Author (Top 3) <strong>4.68 ms</strong> / <strong>45.7 ms</strong> (<strong>81.9× / 23.3×</strong>), and Longest Author Activity Span <strong>324.0 ms</strong> / <strong>384.6 ms</strong> (<strong>1.73× / 2.07×</strong>).</li>
              <li><strong>Default automatic aggregate metadata (<code>auto_aggregate_metadata</code>):</strong> Maintains compact consolidated rollup summaries (<code>1,834 B</code> on 1B rows, zero materialized views to configure) automatically on write/compaction — accelerating Event Volume Breakdown to <strong>0.079 ms</strong> warm / <strong>28.3 ms</strong> cold (<strong>2,190× / 7.94×</strong> vs. ClickHouse; <strong>3.34 ms</strong> / <strong>67.4×</strong> cold after ZSTD compaction) and Hourly Feed Engagement Histogram to <strong>0.130 ms</strong> warm / <strong>25.9 ms</strong> cold (<strong>7,946× / 270×</strong>; <strong>2.74 ms</strong> / <strong>2,554×</strong> cold after ZSTD compaction) with 5/5 bit-exact SHA-256 parity.</li>
              <li><strong>ClickBench 100M Hybrid Columnar SQL &amp; pure-Go FSST columnar filter:</strong> <strong>43/43 (100%)</strong> official analytical SQL queries pass on the full 100M (<code>99,997,497</code> rows, 105-column <code>hits</code>) dataset in pure Go (<code>TreeDB/sql</code> → <code>TreeDB/query</code>, <code>CGO_ENABLED=0</code>, AWS EC2 <code>m6i.8xlarge</code>, <code>snissn/gomap@4d037d86b</code>) in <strong>370.27 s</strong> best-of-3 sum (<strong>386.03 s</strong> med, <strong>3.672 s</strong> geomean, <code>51.98 GiB</code> post-load / <code>63.95 GiB</code> post-compaction WAL-excl., <code>13.57 s</code> reopen), plus a pure-Go FSST string codec at <strong>3,614 MB/s</strong> decode with compressed-domain dict-LUT <code>LIKE</code>/<code>IN</code> columnar filtering.</li>
            </ul>
          </details>
          <div class="stat-tray stat-tray--3" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>97.94 GiB</strong>
              <span>1B WAL-excl. (MinLZ)</span>
            </div>
            <div class="stat-tray-item">
              <strong>3,614 MB/s</strong>
              <span>Pure-Go FSST decode</span>
            </div>
            <div class="stat-tray-item">
              <strong>43 / 43</strong>
              <span>100M ClickBench SQL</span>
            </div>
          </div>
          <div class="usecase-card-actions">
            <a class="link-action" href="/analytics">Analytics layouts →</a>
            <a class="link-action" href="/benchmarks#json-analytics-1000m">1B JSONBench →</a>
            <a class="link-action" href="/clickbench">ClickBench 100M (43/43) →</a>
          </div>
        </article>

        <article class="tactile-card" id="document-db">
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>02 · Document / MongoDB-Compatible Database</div>
          <h2 class="tactile-card-title">Zero-allocation document filtering, byte-splice patches &amp; Raft</h2>
          <p class="tactile-card-sub">Run standard BSON/MongoDB workloads directly on TreeDB's slotted <code>template-v1</code> (<code>TD1D</code>) document engine with secondary indexes, MVCC multi-document transactions, change streams, and routed Raft clusters.</p>
          <details class="workload-details">
            <summary>Verified bare-metal numbers vs. MongoDB v9.0.8</summary>
            <ul class="tactile-list">
              <li><strong>Bare-Metal Deep Bench vs. ephemeral Docker MongoDB v9.0.8 (<code>snissn/gomap@22a61a380</code>, 39-run 3×-median, AMD Ryzen 7 9700X Linux NVMe, Go 1.26):</strong> <code>tier2_type_size_all</code> beats MongoDB across all 3 Native formats and all 3 durability profiles (Native JSON <strong>2,685–2,806 ops/s · 1.88×–1.97×</strong>, Native <code>template-v1</code> <strong>1,726–1,751 · 1.21×–1.23×</strong>, Native BSON <strong>1,535–1,544 · 1.08×</strong> vs. MongoDB <code>1,427</code>); <code>tier2_regex_anchored</code> beats MongoDB across all 4 modes and all 3 profiles, peaking at <strong>48,410 ops/s (3.24×)</strong> Native JSON and <strong>47,820 ops/s (3.20×)</strong> Native BSON; <code>tier2_or_negation</code> beats MongoDB across all 3 Native formats and all 3 profiles (<code>template-v1</code> <strong>11,852–12,093 · 1.39×–1.41×</strong>, BSON <strong>11,758–11,799 · 1.37×–1.38×</strong>, JSON <strong>10,504–10,813 · 1.23×–1.26×</strong>); <code>tier2_elem_match</code> beats/matches MongoDB across all 4 modes in <code>relaxed</code>/<code>fast</code> (Native JSON <strong>2,538–2,549 · 1.43×–1.44×</strong>, Native BSON <strong>2,283–2,301 · 1.29×–1.30×</strong>, Gateway BSON <strong>1,997–2,007 · 1.13×</strong>).</li>
              <li><strong>Core Tier 1 (<code>relaxed</code>/<code>fast</code> bare-metal) &amp; zero-alloc filtering:</strong> <code>id_find_one</code> <strong>131k–154k ops/s (3.86×–4.56×)</strong> Native (<strong>1.70×</strong> Gateway), <code>email_find_one</code> <strong>118k–124k (3.77×–3.97×)</strong>, <code>tier1_count_filtered</code> <strong>85k–119k (6.24×–8.68×)</strong>, <code>tier1_estimated_count</code> <strong>80.1k (1.64×)</strong> Gateway / <strong>172k (3.54×)</strong> Native, <code>tier1_op_compressed</code> <strong>13.7k–13.9k (1.38×–1.41×)</strong> Gateway / <strong>67.9k–81.9k (6.88×–8.31×)</strong> Native, <code>tier1_find_and_modify_remove_sort</code> <strong>22.5k–28.1k (2.25×–2.81×)</strong> <code>relaxed</code> / <strong>32.9k–33.8k (3.30×–3.38×)</strong> <code>fast</code>, <code>tier1_update_many_indexed</code> <strong>5.8k–12.8k (1.01×–2.23×)</strong> across both <code>relaxed</code> and <code>fast</code>, and <code>tier1_drop_recreate</code> <strong>2,029–2,315 (44.3×–50.5×</strong> vs. MongoDB <code>46</code>); all 15 <code>BenchmarkDocumentFilterTier2</code> cases (<code>bson</code>, <code>json</code>, <code>template-v1</code>) run at <strong>0 B/op · 0 allocs/op</strong>.</li>
              <li><strong>In-place byte-splice, aggregation &amp; Raft:</strong> Slotted <code>TD1D</code> byte-splice field patching runs in <strong>155.6 ns/op, 0 B/op, 0 allocs/op</strong> (<strong>218.3×</strong> vs. decode/re-encode); Late-Materialized Top-N + parallel <code>$group</code> (100k docs) finishes in <strong>3.26 ms/op</strong> (<strong>34.2× faster</strong>); MVCC multi-doc transactions in <strong>~159 µs/op</strong>; Command-WAL <code>$changeStream</code> with <strong>0.36 ns/op · 0 B/op</strong> inactive overhead; Raft routed-cluster catalog validation in <strong>149–182 ns/op · 0 B/op</strong>.</li>
            </ul>
          </details>
          <div class="stat-tray stat-tray--3" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>48,410/s</strong>
              <span><code>$regex</code> · 3.24×</span>
            </div>
            <div class="stat-tray-item">
              <strong>155.6 ns</strong>
              <span><code>TD1D</code> patch · 0 B</span>
            </div>
            <div class="stat-tray-item">
              <strong>3.26 ms</strong>
              <span>100k Top-N <code>$group</code></span>
            </div>
          </div>
          <div class="usecase-card-actions">
            <a class="link-action" href="/engine">Engine &amp; gateway →</a>
            <a class="link-action" href="/benchmarks">MongoDB benchmarks →</a>
          </div>
        </article>

        <article class="tactile-card" id="embedded-kv">
          <div class="agents-kicker">03 · Embedded Key-Value Engine</div>
          <h2 class="tactile-card-title">Single-binary COW B+Tree powering every workload</h2>
          <p class="tactile-card-sub">Embed TreeDB directly inside any Go application with zero JVM, zero C/C++ CGO toolchain, and zero external daemon to manage.</p>
          <details class="workload-details">
            <summary>Architecture details (LSM + COW B+Tree + Dict-ZSTD)</summary>
            <ul class="tactile-list">
              <li><strong>Hybrid LSM + COW B+Tree core:</strong> Checksummed segmented Command WAL + arena-allocated Memtable absorb burst writes sequentially and flush into a copy-on-write B+Tree with lock-free point-in-time snapshots.</li>
              <li><strong>Dictionary-ZSTD outer leaves &amp; persistent value log:</strong> Compact outer leaf pages and a persistent value log with online reachability GC keep disk and RAM footprints tiny without multi-level SSTable compaction storms.</li>
              <li><strong>One storage engine underneath:</strong> Secondary indexes, Block-Max WAND lexical search, SQ8/HNSW vectors, columnar analytics, MongoDB wire collections, and MCP indexes all share the exact same single-binary engine.</li>
            </ul>
          </details>
          <div class="stat-tray stat-tray--3" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>CGO=0</strong>
              <span>Zero JVM / CGO</span>
            </div>
            <div class="stat-tray-item">
              <strong>COW B+Tree</strong>
              <span>Lock-free snapshots</span>
            </div>
            <div class="stat-tray-item">
              <strong>Dict-ZSTD</strong>
              <span>Outer leaves + vlog</span>
            </div>
          </div>
          <div class="usecase-card-actions">
            <a class="link-action" href="/engine">Architecture deep dive →</a>
            <a class="link-action" href="/docs">Go engine profiles →</a>
          </div>
        </article>

        <article class="tactile-card" id="code-docs-mcp">
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>04 · Multi-Repo Code, Docs &amp; Dependency MCP</div>
          <h2 class="tactile-card-title">Commit-exact code search, PDF/Office corpora &amp; Range packs</h2>
          <p class="tactile-card-sub">Give coding agents and developer workflows one local static binary (<code>treedb-repo-mcp v0.16.0</code>) that indexes codebases, AST call graphs, PDF/Office document folders, and remote dependency packs.</p>
          <details class="workload-details">
            <summary>Capabilities (commit-exact AST, PDF/Office, Federated Pack Catalog)</summary>
            <ul class="tactile-list">
              <li><strong>Commit-exact code &amp; call graphs:</strong> Pass <code>ref="HEAD"</code> or any PR SHA for lexical, semantic vector, AST symbol (<code>find_symbol</code>), and call-graph (<code>code_graph</code>) queries with fail-closed in-memory git diff overlays, plus <code>treedb-repo-mcp setup --emit-templates &lt;dir&gt;</code> to scaffold <code>.cursor/rules/treedb.mdc</code>, <code>CLAUDE.md</code>, and <code>AGENTS.md</code>.</li>
              <li><strong>PDF &amp; pure-Go Office corpora:</strong> Extract PDFs with LiteParse + selective GPU OCR and ingest DOCX/XLSX in pure Go; navigate long documents token-cheaply via <code>get_file_context(outline=true)</code> → <code>doc_graph</code> citation traversal → targeted page ranges with zero cloud uploads.</li>
              <li><strong>Live Federated Pack Catalog &amp; ES-compat HTTP:</strong> Resolve versioned dependency packs from the live GitHub Pages Federated Pack Catalog (<code>https://snissn.github.io/treedb-repo-mcp/v1/registry.json</code>) over S3/R2/GitHub Releases, and optionally expose an Elasticsearch-compatible <code>/_search</code> &amp; <code>/_bulk</code> subset via <code>--enable-es-compat</code>.</li>
            </ul>
          </details>
          <div class="stat-tray stat-tray--3" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>ref="HEAD"</strong>
              <span>Commit-exact</span>
            </div>
            <div class="stat-tray-item">
              <strong>0 local</strong>
              <span>Remote-Range logs</span>
            </div>
            <div class="stat-tray-item">
              <strong>/_search</strong>
              <span>Opt-in ES-compat</span>
            </div>
          </div>
          <div class="usecase-card-actions">
            <a class="link-action" href="/agents">TreeDB for Agents →</a>
            <a class="link-action" href="/object-storage">Object-Storage Mode →</a>
          </div>
        </article>

        <article class="tactile-card" id="agent-memory">
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>05 · Scoped Agentic Memory &amp; Multi-Agent Coordination</div>
          <h2 class="tactile-card-title">Drift-checked memory graph, drop-in adapters &amp; fleet handshake</h2>
          <p class="tactile-card-sub">Persist architectural decisions and branch handoffs inside TreeDB with automatic git drift detection, sub-millisecond graph recall, and human-readable multi-agent coordination.</p>
          <details class="workload-details">
            <summary>Adapters &amp; coordination protocol details</summary>
            <ul class="tactile-list">
              <li><strong>Bi-temporal memory &amp; <code>&lt; 1 ms</code> graph:</strong> Store code-linked <code>agent_memories</code> and traverse <code>memory_edges</code> in under 1 ms; recall automatically emits git <code>[STALE CODE]</code> drift warnings when linked files change, while <code>memory_pack</code> + <code>memory_handoff</code> assemble token-budgeted cold-start context.</li>
              <li><strong>Drop-in compatibility adapters:</strong> Run <code>treedb-repo-mcp memory-serve --compat=server-memory</code> (all 9 <code>@modelcontextprotocol/server-memory</code> tools, with optional <code>--auto-compact-interval</code> background storage compaction), the unified vector + graph <a href="https://github.com/snissn/treedb-repo-mcp/tree/main/adapters/mem0" target="_blank" rel="noopener"><code>adapters/mem0/</code></a> adapter (<code>--enable-mem0-api</code>, 1 binary vs. 2-store vector + graph), or the pure-stdlib <code>integrations/mem0-treedb/</code> adapter directly on top of TreeDB without changing client prompts.</li>
              <li><strong>Live <code>/dashboard</code>, Sprint A ops &amp; Peer Overlap Handshake Protocol:</strong> Coordinate parallel agents with heartbeat <code>agent_lease</code>, scoped <code>agent_message</code> feedback, and structured <code>register_turn</code> updates — backed by parallel daemon shutdown and live GPU embedding telemetry visible at a glance on <code>/dashboard</code>.</li>
            </ul>
          </details>
          <div class="stat-tray stat-tray--3" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>&lt; 1 ms</strong>
              <span><code>memory_edges</code> graph</span>
            </div>
            <div class="stat-tray-item">
              <strong>[STALE CODE]</strong>
              <span>Auto git drift check</span>
            </div>
            <div class="stat-tray-item">
              <strong>2 adapters</strong>
              <span>server-memory &amp; mem0</span>
            </div>
          </div>
          <div class="usecase-card-actions">
            <a class="link-action" href="/agents#multi-agent-coordination">Peer Overlap Handshake →</a>
            <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/adapters/mem0" target="_blank" rel="noopener">adapters/mem0/ ↗</a>
            <a class="link-action" href="/benchmarks#compat-adapters">Adapter benchmarks →</a>
          </div>
        </article>

        <article class="tactile-card" id="enterprise-rag-pr-bot">
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>06 · Ontology-Grounded Enterprise RAG &amp; PR Review Bot</div>
          <h2 class="tactile-card-title">Turnkey single-binary demo kits for RAG &amp; automated PR review</h2>
          <p class="tactile-card-sub">Combine structured SQL facts, rich document corpora, explicit domain ontologies, and commit-pinned AST impact analysis in reproducible single-binary workflows.</p>
          <details class="workload-details">
            <summary>Demo kit evaluation &amp; grounding details</summary>
            <ul class="tactile-list">
              <li><strong>Ontology-Grounded Sales RAG (<code>examples/customer-rag-demo/</code>):</strong> Pair an explicit <code>ontology.json</code> and canonical entity alias table with Tier-1 deterministic grounding (typed edges &amp; provenance) plus an optional Tier-2 constrained-JSON-schema LLM hook (<code>--llm-url</code>) — unifying Postgres/SQL facts (<code>--facts</code> / <code>query_facts</code>) with PDF/DOCX/XLSX corpora in one single-binary MCP server: <strong>14/14</strong> (<code>p50=0.89 ms</code>) vs. <strong>3/14</strong> Naive NER GraphRAG vs. <strong>3/14</strong> Raw SQLite FTS5.</li>
              <li><strong>Vendor-Neutral PR Review Bot (<code>examples/pr-review-demo/</code>):</strong> Automated pull-request review using <code>ref=&lt;pr_sha&gt;</code> AST blast-radius analysis (<code>find_symbol</code> + <code>code_graph</code>) and <code>[STALE CODE]</code> architectural drift alerts (<code>memory_pack</code>) over Streamable HTTP or CI workflows.</li>
            </ul>
          </details>
          <div class="stat-tray stat-tray--2" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>14 / 14</strong>
              <span>Sales RAG · <code>0.89 ms</code> p50</span>
            </div>
            <div class="stat-tray-item">
              <strong>ref=&lt;pr_sha&gt;</strong>
              <span>AST blast radius + drift</span>
            </div>
          </div>
          <div class="usecase-card-actions">
            <a class="link-action" href="/agents">Install treedb-repo-mcp →</a>
            <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp" target="_blank" rel="noopener">Explore demo kits on GitHub ↗</a>
          </div>
        </article>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="llm-observability">
      <div class="tactile-card tactile-card--split">
        <div>
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>07 · LLM Traces &amp; Agent Observability · 1 Binary vs. 5 Services</div>
          <h2 class="tactile-card-title">OTLP traces, columnar rollups &amp; BM25 prompt search in one binary.</h2>
          <p class="tactile-card-sub">Capture OpenTelemetry traces and logs from Claude Code, Codex CLI, and AGY agents into a dedicated TreeDB <code>traces-db</code> — with in-place secret redaction, 3-tier Encryption at Rest, engine-level Row-Level Security (RLS), and an embedded <code>/dashboard</code> waterfall flamegraph.</p>
          <details class="workload-details">
            <summary>Live same-host H2H vs. ClickHouse 24.8, encryption &amp; caveats</summary>
            <ul class="tactile-list">
              <li><strong>Live same-host H2H vs. ClickHouse 24.8 (100k 30d spans, Intel i5-11400F NVMe):</strong> TreeDB wins point trace waterfalls (<strong>0.577 ms</strong> vs. <code>6.742 ms</code>, <strong>11.7× faster</strong>), 1h rollups (<strong>2.861 ms</strong> warm / <strong>2.457 ms</strong> cold vs. <code>4.783 / 14.134 ms</code>, <strong>1.7× / 5.7× faster</strong>), and BM25 full-text search (<strong>41.2–52.4 ms</strong> vs. <code>73.3–96.7 ms</code>, <strong>1.78×–1.85× faster</strong>) in 1 binary (<code>327 MiB</code> RSS).</li>
              <li><strong>3-tier Encryption at Rest &amp; Engine-Level RLS:</strong> Engine AEAD frame cipher adds <strong>0 B/op, 0 allocs/op</strong> (<code>+32 B/frame</code>); per-tenant envelope encryption runs at <strong>1,166–7,078 MB/s</strong> with <strong>0.0% overhead</strong> on redacted 30d rollups (<code>0</code> decrypts); adversarial RLS suite verifies <strong>0 cross-tenant leaks</strong> across all query/rollup/BM25/crypto-shredding paths.</li>
              <li><strong>Columnar rollups + BM25 search + compact disk (50k spans, Apple M3):</strong> <code>30d</code> rollups drop <code>346.3 → 23.81 ms</code> (<strong>14.5× faster</strong>); BM25 needle search drops <code>510.7 → 0.589 ms</code> (<strong>867×–1,013× faster</strong>, <code>1,138×</code> fewer allocs) — all in <strong>19.12 MiB</strong> WAL-excluded disk (<code>&gt;6.5×</code> compression vs. <code>125 MiB</code> raw JSON).</li>
            </ul>
            <p class="note-line" style="margin-top:0.65rem;"><strong>Honest caveats &amp; follow-up optimizations (<code>#362</code>):</strong> In the 100k same-host H2H, ClickHouse leads 7d/30d full-scan OLAP rollups (<code>6.09 / 6.81 ms</code> vs. TreeDB uncompacted <code>16.72 / 31.89 ms</code>; <code>CompactColumnParts(16k)</code> cuts 100k <code>30d</code> to <strong>15.21 ms</strong> and <code>7d</code> to <strong>10.11 ms</strong> on <code>host171</code>, while the selectivity-aware router runs <code>0.1%</code> 30d tenant rollups in <strong>0.691 ms</strong>), async MergeTree bulk ingest (<code>57.2k</code> vs. <code>16.4k spans/s</code> durable), and active part size (<code>2.30 MiB</code> vs. <code>28.55 MiB</code> WAL-excl; <code>38 MiB</code> container). Bounded <code>8 MiB</code> BM25 auto-flush (<code>#362</code>) cuts 100k BM25 bulk-ingest Peak RSS from <code>3.93 GiB</code> down to <strong>477.2 MiB</strong> (<strong>8.24×</strong> lower).</p>
          </details>
          <div class="usecase-card-actions" style="margin-top:1rem;">
            <a class="link-action" href="/benchmarks#llm-observability">4-axis observability scorecard →</a>
            <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/issues/275" target="_blank" rel="noopener">Observability epic (#275) ↗</a>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:1rem;">
          <div class="stat-tray stat-tray--2">
            <div class="stat-tray-item">
              <strong>14.5×</strong>
              <span>30d columnar rollups (<code>23.81 ms</code>)</span>
            </div>
            <div class="stat-tray-item">
              <strong>867×–1,013×</strong>
              <span>BM25 prompt/error search (<code>0.57 ms</code>)</span>
            </div>
            <div class="stat-tray-item">
              <strong>19.12 MiB</strong>
              <span>50k spans WAL-excl. (<code>&gt;6.5×</code>)</span>
            </div>
            <div class="stat-tray-item">
              <strong>1 vs. 5</strong>
              <span>Single binary vs. 5-service stack*</span>
            </div>
          </div>
          <div class="tactile-panel">
            <div class="tactile-panel-head">
              <span class="tactile-panel-label">Enable Local OTLP + Agent Tracing</span>
            </div>
            <div class="tactile-codebox">
<pre><code># Wire Claude Code &amp; Codex CLI OTLP exporters
treedb-repo-mcp setup --emit-otlp

# Start daemon with embedded /dashboard Trace Explorer
treedb-repo-mcp daemon --http 127.0.0.1:7337 --otlp-http 127.0.0.1:4318

# Incrementally tail local AGY transcript.jsonl files
treedb-repo-mcp trace-tail</code></pre>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="footprint-tco">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Footprint &amp; TCO Comparison</span>
        <h2 class="kit-section-title">Single-binary TreeDB footprint vs. incumbent stacks.</h2>
        <p class="kit-section-lead">Measured disk, memory, bootstrap transfer, and operational overhead across verified workloads — one pure-Go binary replacing multi-service clusters.</p>
      </div>

      <div class="tactile-card">
        <div class="tactile-table-wrap">
          <table class="tactile-table">
            <thead>
              <tr>
                <th>Verified Workload</th>
                <th>TreeDB Single-Binary Footprint</th>
                <th>Incumbent Stack Baseline</th>
                <th>Measured Advantage</th>
              </tr>
            </thead>
            <tbody>
              <tr class="is-highlight">
                <td><strong>Analytics / Column Store</strong><br />1B Bluesky JSONBench (EC2 <code>m6i.8xlarge</code>)</td>
                <td><strong>16m 11s</strong> parallel durable load (<code>1.03M rows/s</code>) · <strong>97.94 GiB</strong> MinLZ disk (<code>94.80 GiB</code> ZSTD) · <strong>5/5 warm &amp; cold wins</strong></td>
                <td>ClickHouse <code>server</code> 26.12: <code>185.79 GiB</code> · <code>1h 53m 49s</code> load</td>
                <td><strong>7.03× faster</strong> load · <strong>1.90× smaller</strong> disk (<code>1.96×</code> ZSTD) · <strong>1.73×–81.9×</strong> pure warm (<strong>1.68×–7,946×</strong> auto)</td>
              </tr>
              <tr>
                <td><strong>High-Index Document DB</strong><br />1M docs, 0–32 indexes</td>
                <td><strong>0.27×–0.35×</strong> physical disk · <code>template-v1</code> zero-alloc filtering (<code>0 B/op</code>)</td>
                <td>MongoDB v9.0.8 server (<code>2.8×–3.7×</code> larger disk)</td>
                <td><strong>65%–73% less disk</strong> &amp; 0-alloc filter path</td>
              </tr>
              <tr>
                <td><strong>Zero-Server Search / Packs</strong><br /><code>--remote-range</code> over HTTP</td>
                <td><strong>1.53 MiB</strong> bootstrap vs. <code>187 MiB</code> full pack · <strong>$0</strong> compute on S3/R2/GitHub Releases</td>
                <td>Provisioned search/vector cluster (always-on compute + query fees)</td>
                <td><strong>99.2% smaller</strong> bootstrap &amp; <strong>$0</strong> query compute</td>
              </tr>
              <tr>
                <td><strong>ES-Compatible HTTP Search</strong><br /><code>--enable-es-compat</code> (10k–1M)</td>
                <td><strong>255.6 MiB</strong> (10k) / <strong>1,123.3 MiB</strong> (1M) RSS · <code>38,403 docs/s</code> · <strong>0.13 ms</strong> <code>bigint_range</code>
                  <details class="workload-details"><summary>Full 10k / 1M metrics</summary><span>10k disk <code>3.43 / 3.43 / 3.43 MiB</code> · 1M disk <code>279.29 / 279.29 / 279.73 MiB</code> · 1M <code>match_filter</code> <code>13.57 ms</code> · <code>array_range</code> <strong>11.23 ms</strong> (<code>snissn/gomap@8926faf7</code>)</span></details>
                </td>
                <td>OpenSearch 2.19.0 Docker: <code>2,735.1 MiB</code> (10k) / <code>4,855.8 MiB</code> (1M) RAM · <code>84.31 MiB</code> disk</td>
                <td><strong>4.3×–10.7× lower RAM</strong> (<strong>3.65 GiB saved</strong> at 1M) · <strong>5.8×–8.0× faster</strong> <code>bigint_range</code> · <a class="link-action" href="/benchmarks#compat-adapters">Full matrix →</a></td>
              </tr>
              <tr>
                <td><strong>Drop-In Agent Memory MCP</strong><br /><code>memory-serve --compat=server-memory</code></td>
                <td><strong>100k:</strong> <strong>19.43 MiB</strong> compact · <strong>0.12 ms</strong> <code>open_nodes</code><br /><strong>1M:</strong> <strong>532.0 MiB</strong> RSS · <strong>238.62 MiB</strong> compact
                  <details class="workload-details"><summary>Full 100k / 1M metrics</summary><span>100k: <code>337.4 MiB</code> RSS · <code>2.20 ms</code> search · <code>5.91 ms</code> add · 1M: <code>1,278.03</code> uncomp · <code>81.44 ms</code> p95 add</span></details>
                </td>
                <td><code>@modelcontextprotocol/server-memory</code> v2.2.2: <code>607.9 MiB</code> RSS · <code>30.34 MiB</code> JSONL at 100k · <code>TIMEOUT (&gt;240s)</code> at 250k+</td>
                <td><strong>1,361× faster</strong> <code>open_nodes</code> · <strong>1.56× smaller</strong> compacted disk at 100k · scales to 1M · <a class="link-action" href="/benchmarks#compat-adapters">Full matrix →</a></td>
              </tr>
              <tr>
                <td><strong>"TreeDB Inside" <code>mem0</code> Unified Vector + Graph</strong><br /><a href="https://github.com/snissn/treedb-repo-mcp/tree/main/adapters/mem0" target="_blank" rel="noopener"><code>adapters/mem0/</code></a></td>
                <td><strong>10k:</strong> <strong>1.759 s</strong> ingest · <strong>0.74 / 1.10 ms</strong> vec · <strong>21.12 MiB</strong> compact<br /><strong>50k:</strong> <strong>7.778 s</strong> ingest · <strong>416.9 MiB</strong> RSS · <strong>106.11 MiB</strong> compact
                  <details class="workload-details"><summary>1k &amp; graph details</summary><span>1k: <strong>2.60 MiB</strong> compact (vs. <code>648.63 MiB</code> Qdrant) · 10k graph <strong>0.50 / 0.61 ms</strong> · 50k graph <strong>4.12 / 5.32 ms</strong> · 50k vec <code>3.96 / 4.63 ms</code></span></details>
                </td>
                <td>Qdrant Docker + JSON Graph: 50k <code>593.6 MiB</code> RSS · <code>686.63 MiB</code> disk · <code>18.59 ms</code> graph (<code>0.13 ms</code> vec)</td>
                <td><strong>4.5×–5.6× faster</strong> graph · <strong>6.5×–249× smaller</strong> disk vs. Qdrant · <strong>1.42× lower</strong> 50k RSS · <a class="link-action" href="/benchmarks#compat-adapters">Full matrix →</a></td>
              </tr>
              <tr class="is-highlight">
                <td><strong>LLM Traces &amp; Agent Observability</strong><br /><code>--otlp-http</code> + <code>traces-db</code> (100k H2H)</td>
                <td><strong>1 binary</strong> · <strong>0.577 ms</strong> waterfall · <strong>2.86 ms</strong> 1h rollup · <strong>0 B/op</strong> AEAD · <strong>0</strong> RLS leaks</td>
                <td>ClickHouse 24.8 (same-host NVMe): <code>6.742 ms</code> waterfall · <code>4.783 ms</code> 1h rollup · <code>73.25 ms</code> full-text</td>
                <td><strong>11.7× faster</strong> waterfall · <strong>1.7×–5.7×</strong> 1h rollup · <strong>1.8×</strong> full-text · <a class="link-action" href="/benchmarks#llm-observability">Scorecard →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="kit-section kit-section--narrow kit-section--ruled">
      <div class="tactile-card tactile-card--split">
        <div>
          <span class="eyebrow">Get Started</span>
          <h2 class="tactile-card-title">Try TreeDB locally in 30 seconds.</h2>
          <p class="tactile-card-sub">Install the single static binary for local code/docs MCP and multi-agent memory, or inspect the bare-metal benchmark suite across all workloads.</p>
          <div style="margin-top:1.25rem; display:flex; flex-wrap:wrap; gap:0.7rem;">
            <a class="tactile-btn tactile-btn--primary" href="/agents">Start with Agents →</a>
            <a class="tactile-btn tactile-btn--secondary" href="/benchmarks">View Benchmarks →</a>
            <a class="tactile-btn tactile-btn--secondary" href="/use-cases.md">Markdown Mirror</a>
          </div>
        </div>
        <div class="tactile-panel">
          <div class="tactile-panel-head">
            <span class="tactile-panel-label">Quick Install</span>
            <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-text="${INSTALL_CMD}">Copy</button>
          </div>
          <div class="tactile-codebox">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync</code></pre>
          </div>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    title: "TreeDB Use Cases — Seven Production Workloads on One Storage Engine",
    description:
      "Explore all 7 TreeDB workloads and runnable kits: 1B-row lossless JSON Column Store / HTAP, MongoDB-compatible Document DB, Embedded KV, Multi-Repo Code & Docs MCP, Scoped Agentic Memory, Enterprise RAG & PR Review Bot, and LLM Traces & Observability.",
    canonicalPath: "/use-cases",
    markdownPath: "/use-cases.md",
    currentNav: "use-cases",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "TreeDB Use Cases",
      url: "https://treedb.dev/use-cases",
      description:
        "Seven production workloads powered by TreeDB: Column Store / HTAP Analytics, Document / MongoDB-Compatible Database, Embedded Key-Value Engine, Multi-Repo Code & Docs MCP, Scoped Agentic Memory & Multi-Agent Coordination, Ontology-Grounded Enterprise RAG & PR Review Bot, and LLM Traces & Agent Observability.",
    },
    bodyHtml,
  });
}

function buildEnginePage() {
  const bodyHtml = `
    <section class="page-hero">
      <div class="page-hero-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>Storage Engine · Pure Go · MIT Licensed</div>
      <h1 class="page-hero-title">Fast writes, fast ordered reads, and a tiny footprint.</h1>
      <p class="page-hero-lead">TreeDB pairs an LSM write buffer with one dictionary-ZSTD compressed copy-on-write B+Tree — embedded in Go, behind a MongoDB-compatible wire server, or clustered with Raft.</p>
      <div class="page-hero-actions">
        <a class="tactile-btn tactile-btn--primary" href="/docs#engine-quickstart">Go Quickstart →</a>
        <a class="tactile-btn tactile-btn--secondary" href="/benchmarks#core-engine">Core Engine Benchmarks</a>
      </div>
    </section>

    <section class="kit-section kit-section--narrow" style="padding-top:0;">
      <div class="tactile-card tactile-card--split">
        <div>
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>Why It Beats Both LSMs &amp; Classic B+Trees</div>
          <h2 class="agents-title">One ordered tree. Zero compaction storms.</h2>
          <p class="agents-lead">Mutations batch sequentially through a checksummed WAL and memtable, then flush cleanly into a single copy-on-write B+Tree. Outer leaves, secondary indexes, text postings, and vectors stay compressed on disk so routing pages stay hot in RAM.</p>
          <div class="stat-tray stat-tray--3" aria-label="Measured engine efficiency">
            <div class="stat-tray-item">
              <strong>65–73%</strong>
              <span>Less disk vs. MongoDB 9</span>
            </div>
            <div class="stat-tray-item">
              <strong>12.9×</strong>
              <span>Smaller vs. SQLite WAL</span>
            </div>
            <div class="stat-tray-item">
              <strong>4.8×</strong>
              <span>Vector QPS vs. Milvus</span>
            </div>
          </div>
        </div>

        <div class="tactile-panel" data-workbench>
          <div class="tactile-panel-head">
            <span class="tactile-panel-label">Run TreeDB</span>
            <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-active>Copy</button>
          </div>
          <div class="tactile-tabs" role="tablist" aria-label="TreeDB engine deployment modes">
            <button class="tactile-tab" role="tab" aria-selected="true" aria-controls="eng-go" id="tab-eng-go">Embedded Go</button>
            <button class="tactile-tab" role="tab" aria-selected="false" aria-controls="eng-mongo" id="tab-eng-mongo">Mongo Gateway</button>
            <button class="tactile-tab" role="tab" aria-selected="false" aria-controls="eng-native" id="tab-eng-native">Native Wire</button>
          </div>

          <div class="tactile-codebox">
            <div class="tab-panel is-active" id="eng-go" role="tabpanel" aria-labelledby="tab-eng-go">
<pre><code>opts := treedb.OptionsFor(treedb.ProfileCommandWALDurable, "./my-db")
db, err := treedb.Open(opts)
if err != nil {
	log.Fatal(err)
}
defer db.Close()

_ = db.Set([]byte("user:42"), []byte("active"))
val, _ := db.Get([]byte("user:42"))</code></pre>
            </div>

            <div class="tab-panel" id="eng-mongo" role="tabpanel" aria-labelledby="tab-eng-mongo">
<pre><code>go build -o bin/treedb-mongo-gateway ./TreeDB/mongo_gateway/server.go
./bin/treedb-mongo-gateway \
  -dir ./data-mongo \
  -profile command_wal_durable \
  -addr 127.0.0.1:27130</code></pre>
            </div>

            <div class="tab-panel" id="eng-native" role="tabpanel" aria-labelledby="tab-eng-native">
<pre><code>go build -o bin/treedb-native-server ./cmd/treedb-native-server
./bin/treedb-native-server \
  -dir ./data-native \
  -profile command_wal_durable \
  -addr 127.0.0.1:17130</code></pre>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="kit-section kit-section--ruled">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Core Capabilities</span>
        <h2 class="kit-section-title">Everything inside one durability boundary.</h2>
      </div>

      <div class="tactile-grid-2">
        <article class="tactile-card">
          <div class="agents-kicker">Reads &amp; Writes</div>
          <h3 class="tactile-card-title">Lock-free snapshots, zero multi-level merges</h3>
          <p class="tactile-card-sub">Writes absorb bursts through the Command WAL and arena memtable, while reads walk a single ordered B+Tree without overlapping SSTables or in-place page latches.</p>
        </article>
        <article class="tactile-card">
          <div class="agents-kicker">Compression</div>
          <h3 class="tactile-card-title">Smaller leaves, hotter RAM</h3>
          <p class="tactile-card-sub">Dictionary-ZSTD compression shrinks outer leaves, typed JSON documents, secondary indexes, full-text postings, and HNSW vector graphs so far more of your working set stays in memory.</p>
        </article>
        <article class="tactile-card">
          <div class="agents-kicker">Multi-Model Core</div>
          <h3 class="tactile-card-title">KV, documents, text, and vectors together</h3>
          <p class="tactile-card-sub">Stop gluing together MongoDB, Elasticsearch, and a separate vector service. Secondary indexes, Block-Max WAND text search, and cosine vectors share one engine.</p>
        </article>
        <article class="tactile-card">
          <div class="agents-kicker">Durability &amp; Clustering</div>
          <h3 class="tactile-card-title">Atomic roots and built-in Raft</h3>
          <p class="tactile-card-sub">Copy-on-write never overwrites live pages, preventing torn pages on crash. Start with a single local directory and add multi-node Raft replication when you need high availability.</p>
        </article>
      </div>
    </section>

    <div class="statement-band">
      <div class="statement-band-inner">
        <p class="statement-band-lead">Run the same TreeDB database directly over S3, R2, Latitude.sh, or GitHub Releases with <a href="/object-storage">Zero-Server Object-Storage Mode</a>, or explore <a href="/analytics">Real-Time JSON Analytics</a> and <a href="/benchmarks#core-engine">Core Engine Benchmarks</a>.</p>
      </div>
    </div>
  `;

  return renderShell({
    title: "TreeDB Engine — Compressed COW B+Tree for Go, MongoDB Gateway & Raft",
    description:
      "How TreeDB pairs an LSM write front end with a dictionary-ZSTD compressed copy-on-write B+Tree for embedded Go, MongoDB wire compatibility, Raft clusters, text, and vectors.",
    canonicalPath: "/engine",
    markdownPath: "/engine.md",
    currentNav: "engine",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: "How TreeDB stays fast without eating your RAM or disk",
      url: "https://treedb.dev/engine",
      description:
        "Architecture and deployment overview of the TreeDB compressed copy-on-write B+Tree storage engine.",
    },
    bodyHtml,
  });
}

function renderSearchBench1BScorecard() {
  return `
      <div class="tactile-card" style="padding:1.15rem 1.25rem; margin-bottom:1.5rem;">
        <div class="stat-tray stat-tray--4 stat-tray--plain" aria-label="1B S3 cold search headline metrics">
          <div class="stat-tray-item">
            <strong>109.1 ms (#1)</strong>
            <span>Indexed cold GM (4.72× vs. Datadog BYOC)</span>
          </div>
          <div class="stat-tray-item">
            <strong>$1.31 (#1)</strong>
            <span>Indexed AWS cost (1 mo + 1k searches)</span>
          </div>
          <div class="stat-tray-item">
            <strong>3.25 GB (#1)</strong>
            <span>Lowest S3 transfer (11.7× less than BYOC)</span>
          </div>
          <div class="stat-tray-item">
            <strong>21.76 GB (#1)</strong>
            <span>No-Index S3 size (1.72× faster &amp; 2× cheaper than DuckDB)</span>
          </div>
        </div>
      </div>

      <h3 style="margin:0 0 0.65rem; font-size:1.05rem;">A. Indexed Full-Text Search (1B OTel Logs · Live AWS S3 Standard)</h3>
      <div class="tactile-card tactile-card--flush" style="margin-bottom:1.5rem;">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Engine (Indexed Full-Text)</th>
                <th class="num">Cold Geomean</th>
                <th class="num">Hot Geomean</th>
                <th class="num">#1 Cold Wins</th>
                <th class="num">S3 GETs</th>
                <th class="num">Downloaded</th>
                <th class="num">Load (core-hr)</th>
                <th class="num">S3 Storage</th>
                <th class="num">Total Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr class="is-highlight">
                <td><strong>TreeDB Perf8</strong> (<code>snissn/gomap</code> <code>main</code> incl. <code>#7043</code> + <code>#7044</code>, Pure Go)</td>
                <td class="num"><strong>109.1 ms</strong> (1.00× · #1)</td>
                <td class="num"><strong>85.5 ms</strong> (#1)</td>
                <td class="num"><strong>54/57</strong></td>
                <td class="num"><strong>14,521</strong></td>
                <td class="num"><strong>3.25 GB</strong> (#1)</td>
                <td class="num">3.51</td>
                <td class="num"><strong>41.89 GB</strong> (#1)</td>
                <td class="num"><strong>$1.31</strong> (#1)</td>
              </tr>
              <tr>
                <td><strong>Datadog BYOC 0.1.36</strong> (Quickwit, Rust)</td>
                <td class="num">515.2 ms (4.72×)</td>
                <td class="num">338.2 ms</td>
                <td class="num">3/57</td>
                <td class="num">26,384</td>
                <td class="num">37.96 GB</td>
                <td class="num">7.29</td>
                <td class="num">45.20 GB</td>
                <td class="num">$1.83</td>
              </tr>
              <tr>
                <td><strong>ClickHouse OSS 26.10.2</strong> (<code>MergeTree</code> S3)</td>
                <td class="num">1,343.4 ms (12.3×)</td>
                <td class="num">894.1 ms</td>
                <td class="num">0/57</td>
                <td class="num">64,111</td>
                <td class="num">51.27 GB</td>
                <td class="num"><strong>2.60</strong></td>
                <td class="num">62.40 GB</td>
                <td class="num">$2.54</td>
              </tr>
              <tr>
                <td><strong>OpenSearch 3.8.0</strong> (searchable snapshot)</td>
                <td class="num">6,089.5 ms (55.8×)</td>
                <td class="num">265.3 ms*</td>
                <td class="num">0/57</td>
                <td class="num">10,596</td>
                <td class="num">88.89 GB</td>
                <td class="num">13.98</td>
                <td class="num">85.90 GB</td>
                <td class="num">$4.83</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="tactile-card-foot">
          <p style="margin:0 0 0.45rem;"><strong>Category sweep (cold / hot):</strong> <code>count</code> (28q) <strong>101.0 / 77.5 ms</strong> (<code>4.08×</code> cold / <code>3.14×</code> hot vs. BYOC <code>411.7 / 243.3 ms</code>), <code>group_by</code> (13q) <strong>106.8 / 107.4 ms</strong> (<strong>13/13 #1</strong>, <code>5.12×</code> cold &amp; <code>3.46×</code> hot vs. BYOC <code>546.3 / 371.2 ms</code>), and <code>recent</code> (16q) <strong>127.0 / 84.4 ms</strong> (<strong>16/16 #1</strong>, <code>5.73×</code> cold &amp; <code>6.61×</code> hot vs. BYOC <code>727.2 / 557.9 ms</code>). Hot S3 <code>#1</code> wins: <strong>49/57</strong> (<code>50/57</code> H2H vs. BYOC). Break-even vs. DuckDB at <strong>72</strong> searches/mo (vs. BYOC <code>132</code>).</p>
          <p style="margin:0;">*OpenSearch hot geomean (<code>265.3 ms*</code>) reads local NVMe file cache (<code>0</code> S3 GETs); TreeDB Perf8's S3 hot geomean (<code>85.5 ms</code>) still beats it by <code>3.10×</code>. DuckDB is omitted from Indexed because its <code>fts</code> extension requires a local <code>.duckdb</code> table (rejects S3/Parquet views) and lacks positions/phrases/regex.</p>
        </div>
      </div>

      <h3 style="margin:0 0 0.65rem; font-size:1.05rem;">B. No-Index Columnar / Parquet Scan (Zero Full-Text Index · 1B OTel Logs · Live AWS S3 Standard)</h3>
      <div class="tactile-card tactile-card--flush">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Engine (No Text Index)</th>
                <th class="num">Cold Geomean</th>
                <th class="num">Hot Geomean</th>
                <th class="num">S3 GETs</th>
                <th class="num">Downloaded</th>
                <th class="num">Load (core-hr)</th>
                <th class="num">S3 Storage</th>
                <th class="num">Total Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr class="is-highlight">
                <td><strong>TreeDB <code>--no-index</code></strong> (Pure Go · <code>cols.tca + extra.tca</code>)</td>
                <td class="num"><strong>4,521.3 ms</strong> (1.00× · #1)</td>
                <td class="num"><strong>4,460.6 ms</strong> (#1)</td>
                <td class="num"><strong>59,915</strong> (#1)</td>
                <td class="num"><strong>233.46 GB</strong> (#1)</td>
                <td class="num">2.85</td>
                <td class="num"><strong>21.76 GB</strong> (#1)</td>
                <td class="num"><strong>$3.18</strong> (#1)</td>
              </tr>
              <tr>
                <td><strong>ClickHouse <code>CH_NO_INDEX=on</code></strong> (<code>MergeTree</code> S3, 1×57q)</td>
                <td class="num">5,698.9 ms (1.26×)</td>
                <td class="num">5,146.2 ms</td>
                <td class="num">—</td>
                <td class="num">—</td>
                <td class="num">2.87</td>
                <td class="num">43.88 GB</td>
                <td class="num">$4.22+</td>
              </tr>
              <tr>
                <td><strong>DuckDB 2.0.0</strong> (sorted Parquet)</td>
                <td class="num">7,768.7 ms (1.72×)</td>
                <td class="num">6,683.3 ms</td>
                <td class="num">401,572</td>
                <td class="num">357.43 GB</td>
                <td class="num"><strong>2.79</strong></td>
                <td class="num">26.60 GB</td>
                <td class="num">$6.35</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="tactile-card-foot">
          <p style="margin:0 0 0.5rem;"><strong>Protocol &amp; cost model (<code>SearchBench</code> / <code>hippo-20261105</code>):</strong> Live AWS EC2 <code>m8gd.4xlarge</code> (16 Graviton4 ARM64 vCPUs, 64 GiB RAM, <code>us-east-1</code>), S3 Standard, <code>otel_logs_1b</code> (1,000,000,000 OTel logs, <code>41.0 GB</code> raw Parquet / <code>285 GB</code> uncompressed, 100% of all 16 OTel columns), 64 immutable splits, 3 full cold/hot rounds of all 57 shared queries (1×57q for ClickHouse No-Index), server stop + OS <code>drop_caches</code> + server restart before every query, <code>DisableDataCache=true</code>, exact Datadog Hippodrome AWS cost model (<code>$0.92/hr</code> <code>m8gd.4xlarge</code>, decimal-GB <code>$0.023/GB-mo</code>, <code>$0.0004/1k GETs</code>). Datadog BYOC (Tantivy) and OpenSearch (Lucene) are omitted from No-Index because neither supports unindexed full-scan text search.</p>
          <p style="margin:0 0 0.5rem;"><strong>Native engine path (<code>snissn/gomap#7052</code>, <code>#7053</code>, <code>#7066</code> + <code>#7230</code> deep optimization wave <code>cdebb31af967</code>):</strong> <code>snissn/searchbench</code> (<code>feat/treedb-adapter</code>) runs directly on TreeDB's native <code>ColumnSplit</code> (<code>T3CS</code>) + unified <code>AutoCodec</code> + O(R) streaming <code>objstore.BuildSplitSetFromParquet</code> path — retiring <strong>2,255 LOC (-27.1%)</strong> of custom columnar/codec/prefetch/Parquet-loader code (<code>cols.go</code> &amp; <code>extra.go</code> <code>-1,482 LOC</code>; zero direct <code>klauspost/compress</code> or <code>minio/minlz</code> deps) with <strong>57/57 exact parity</strong> on real 1M OTel Parquet across both Indexed (<strong>3.20–3.26 s</strong> build = <strong>1.39× faster</strong>, bit-identical <code>44.13 MB</code>, <code>cols.tcs</code> <code>-8.3%</code> smaller, origin bytes <code>-7.8%</code> lower) and <code>--no-index</code> (<code>22.09 MB</code>, <code>3.35×</code> smaller than Parquet) modes. On embedded local DBs, first-class parallel Parquet ingest (<code>Collection.IngestFiles</code> / SQL <code>COPY FROM '*.parquet'</code>) sustains <strong>1.33M rows/s</strong> median (<strong>1.40M rows/s</strong> peak, <code>-95.3%</code> allocs, <code>6.43 MB</code> vs. <code>10.99 MB</code> Parquet) on durable <code>ENGINE = row</code> and <strong>266k–322k rows/s</strong> on mixed 11-col OTel at <strong>14.71 MB</strong> WAL-excluded vs. <strong>24.07 MB</strong> Parquet (<strong>39% smaller than Parquet</strong>, <code>host111</code>).</p>
          <p style="margin:0 0 0.65rem;"><strong>Honest caveats &amp; provenance:</strong> Datadog BYOC still wins <code>3/57</code> individual cold queries (<code>Q11</code>/<code>Q14</code>/<code>Q15</code> 4-token phrase variants, within <code>1.11×–1.21×</code>); ClickHouse leads raw ingest CPU (<code>2.60</code> vs. <code>3.51</code> core-hr); DuckDB has slightly lower no-index load CPU (<code>2.79</code> vs. <code>2.85</code> core-hr). Harness &amp; results: <a href="https://github.com/snissn/searchbench/tree/feat/treedb-adapter" target="_blank" rel="noopener"><code>snissn/searchbench</code> (<code>feat/treedb-adapter</code>)</a> · Trackers: <a href="https://github.com/snissn/gomap/issues/6718" target="_blank" rel="noopener"><code>snissn/gomap#6718</code></a> &amp; <a href="https://github.com/snissn/gomap/issues/7035" target="_blank" rel="noopener"><code>#7035</code></a>.</p>
          <details style="margin:0; border-top:1px solid var(--border); padding-top:0.65rem;">
            <summary style="cursor:pointer; font-weight:600;">How to reproduce on AWS <code>m8gd.4xlarge</code> (S3 Standard)</summary>
            <pre style="margin:0.65rem 0 0; padding:0.75rem 0.9rem; overflow-x:auto; font-size:0.8rem; line-height:1.45;"><code># 1. Clone harness (includes hippo-20261105 baselines + TreeDB &amp; ClickHouse adapters)
git clone -b feat/treedb-adapter https://github.com/snissn/searchbench.git
cd searchbench/treedb
GOOS=linux GOARCH=arm64 CGO_ENABLED=0 go build -o ./treedb-searchbench ./cmd/treedb-searchbench

# 2. Load 1B OTel Parquet corpus into 64 immutable splits on S3 Standard
#    (add --no-index for Table B zero-text-index mode: 21.76 GB on S3)
./treedb-searchbench load \\
  --input-dir /mnt/nvme/otel_logs_1b \\
  --s3-bucket &lt;your-us-east-1-bucket&gt; --s3-prefix otel_logs_1b --s3-region us-east-1 \\
  --splits 64 --workers 2

# 3. Serve cold S3 (DisableDataCache=true) &amp; run 3 cold/hot rounds × 57 queries
#    (stop server + sync &amp;&amp; echo 3 &gt; /proc/sys/vm/drop_caches + restart before every query)
./treedb-searchbench serve \\
  --listen 127.0.0.1:7380 \\
  --s3-bucket &lt;your-us-east-1-bucket&gt; --s3-prefix otel_logs_1b --s3-region us-east-1

# 4. ClickHouse No-Index baseline (Table B)
cd ../clickhouse
CH_NO_INDEX=on CH_STORAGE=s3 CH_S3_ENDPOINT="https://s3.us-east-1.amazonaws.com/&lt;bucket&gt;/ch-noindex/" \\
  SEARCHBENCH_DATASET=otel_logs_1b SEARCHBENCH_DATA_DIR=/mnt/nvme/otel_logs_1b ./benchmark.sh --index</code></pre>
          </details>
        </div>
      </div>`;
}

function buildObjectStoragePage() {
  const bodyHtml = `
    <section class="page-hero">
      <div class="page-hero-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>Index-Local, Log-Remote · Zero Compute Servers</div>
      <h1 class="page-hero-title">Zero-Server Object-Storage Mode (Index-Local, Log-Remote)</h1>
      <p class="page-hero-lead">TreeDB natively separates its tiny B+Tree internal index (<code>index.db</code>) from immutable append-only <code>leaf_vlog/*.log</code> and <code>value_vlog/*.log</code> segments — so the exact same database runs embedded locally, directly over S3/R2/Latitude.sh/GitHub Releases via HTTP <code>Range</code>, or in a hot cluster.</p>
      <div class="page-hero-actions">
        <a class="tactile-btn tactile-btn--primary" href="#quickstart">Quickstart Snippets →</a>
        <a class="tactile-btn tactile-btn--secondary" href="#live-measurement">Live <code>snissn/gomap</code> Measurement</a>
      </div>
    </section>

    <section class="kit-section kit-section--narrow" style="padding-top:0;">
      <div class="tactile-card tactile-card--split">
        <div>
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>One Format · Three Tiers</div>
          <h2 class="agents-title">Keep the routing tree local. Stream immutable logs on demand.</h2>
          <p class="agents-lead">Because TreeDB outer leaves and large values already live in immutable append-only value-log segments referenced by <code>index.db</code>, cold clients only download the tiny compressed metadata archive (<code>1.53 MiB</code> for <code>snissn/gomap</code>, with <strong>0 <code>.log</code> files</strong>) and fault in exact byte ranges on demand via HTTP <code>Range</code> — with <code>$0</code> compute servers and <code>$0</code> TreeDB query fees (standard storage-provider request/transfer pricing may apply; <code>$0</code> request and egress fees on Latitude.sh Storage or public GitHub Releases).</p>
          <div class="stat-tray stat-tray--3" aria-label="Object-storage mode headline metrics">
            <div class="stat-tray-item">
              <strong>1.53 MiB</strong>
              <span>Initial download (122× smaller)</span>
            </div>
            <div class="stat-tray-item">
              <strong>0.31 ms</strong>
              <span>Warm <code>find_symbol</code> (0 reqs)</span>
            </div>
            <div class="stat-tray-item">
              <strong>$0</strong>
              <span>Compute &amp; TreeDB query fees</span>
            </div>
          </div>
        </div>

        <div class="tactile-panel" id="quickstart" data-workbench>
          <div class="tactile-panel-head">
            <span class="tactile-panel-label">Copy-Paste Quickstart</span>
            <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-active>Copy</button>
          </div>
          <div class="tactile-tabs" role="tablist" aria-label="Object-storage quickstart modes">
            <button class="tactile-tab" role="tab" aria-selected="true" aria-controls="obj-bucket" id="tab-obj-bucket">S3 / R2 / HTTP Bucket</button>
            <button class="tactile-tab" role="tab" aria-selected="false" aria-controls="obj-gh-release" id="tab-obj-gh-release">GitHub Releases</button>
            <button class="tactile-tab" role="tab" aria-selected="false" aria-controls="obj-gh-actions" id="tab-obj-gh-actions">GitHub Actions CI</button>
          </div>

          <div class="tactile-codebox">
            <div class="tab-panel is-active" id="obj-bucket" role="tabpanel" aria-labelledby="tab-obj-bucket">
<pre><code># Available in treedb-repo-mcp v0.16.0+:
curl -fsSL https://treedb.dev/install.sh | sh

# Query a published code or PDF/doc TreeDB pack directly over S3, R2, Latitude.sh, or any HTTP Range host
treedb-repo-mcp mcp --pack https://my-bucket.s3.amazonaws.com/gomap/ --remote-range
treedb-repo-mcp mcp --pack https://my-bucket.s3.amazonaws.com/docs-pack/ --remote-range --profile=docs</code></pre>
            </div>

            <div class="tab-panel" id="obj-gh-release" role="tabpanel" aria-labelledby="tab-obj-gh-release">
<pre><code># Available in treedb-repo-mcp v0.16.0+ with a release published via publish-remote-range: "true"
curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp mcp --pack snissn/gomap@treedb-index-latest --remote-range</code></pre>
            </div>

            <div class="tab-panel" id="obj-gh-actions" role="tabpanel" aria-labelledby="tab-obj-gh-actions">
<pre><code># .github/workflows/treedb-index.yml
- name: Publish TreeDB remote-range pack
  uses: snissn/treedb-repo-mcp@v0.16.0
  with:
    release-tag: treedb-index-latest
    publish-remote-range: "true"</code></pre>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="three-tiers">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Architecture Funnel</span>
        <h2 class="kit-section-title">Exact same TreeDB database across three deployment tiers.</h2>
        <p class="kit-section-lead">Start with zero infrastructure on a laptop or static bucket, and promote the identical on-disk format to a shared daemon or Raft cluster without re-indexing or migrating schemas.</p>
      </div>

      <div class="tactile-grid-3">
        <article class="tactile-card">
          <div class="agents-kicker">Tier 01 · Embedded Local</div>
          <h3 class="tactile-card-title">Local NVMe / SSD</h3>
          <p class="tactile-card-sub">Full read/write <code>index.db</code> + local <code>leaf_vlog/*.log</code> and <code>value_vlog/*.log</code> in-process or via local stdio MCP daemon. Zero network hops and branch-exact git overlays.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>0 ms</strong>
              <span>Network RTT</span>
            </div>
            <div class="stat-tray-item">
              <strong>R/W</strong>
              <span>Full local writes</span>
            </div>
          </div>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>Tier 02 · Zero-Server HTTP Range</div>
          <h3 class="tactile-card-title">Index-Local, Log-Remote</h3>
          <p class="tactile-card-sub">Download only the compressed B+Tree metadata archive and fault in immutable <code>.log</code> byte ranges on demand from S3, Cloudflare R2, Latitude.sh, or GitHub Releases into a local block cache.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>1.53 MiB</strong>
              <span>Bootstrap pack</span>
            </div>
            <div class="stat-tray-item">
              <strong>$0</strong>
              <span>Compute &amp; TreeDB query fees</span>
            </div>
          </div>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">Tier 03 · Hot Cluster</div>
          <h3 class="tactile-card-title">Shared Daemon &amp; Raft</h3>
          <p class="tactile-card-sub">Run the same TreeDB format behind a shared Streamable HTTP daemon, MongoDB-compatible gateway, native TCP server, or multi-node Raft cluster for fleet-wide live writes and low-latency serving.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>&lt; 1 ms</strong>
              <span>Warm RPC</span>
            </div>
            <div class="stat-tray-item">
              <strong>Raft</strong>
              <span>Multi-node HA</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="live-measurement">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Verified Live Measurement · <code>snissn/gomap</code></span>
        <h2 class="kit-section-title">1.12 GB working tree → 1.53 MiB cold bootstrap.</h2>
        <p class="kit-section-lead">Measured end-to-end on the live <code>snissn/gomap</code> TreeDB index (<code>209.5 MB</code> DB, <code>7,677</code> files, <code>53,367</code> chunks, <code>81,819</code> AST symbols, <code>743,127</code> call-graph edges).</p>
      </div>

      <div class="tactile-card" style="padding:1.15rem 1.25rem; margin-bottom:1.5rem;">
        <div class="stat-tray stat-tray--4 stat-tray--plain" aria-label="Bootstrap funnel metrics">
          <div class="stat-tray-item">
            <strong>1.12 GB</strong>
            <span>Repo working tree</span>
          </div>
          <div class="stat-tray-item">
            <strong>187.0 MiB</strong>
            <span>Full <code>.tar.zst</code> pack</span>
          </div>
          <div class="stat-tray-item">
            <strong>1.53 MiB</strong>
            <span>Meta-archive (99.2% / 122× smaller)</span>
          </div>
          <div class="stat-tray-item">
            <strong>12.05 MiB</strong>
            <span>Unpacked local cache (0 <code>.log</code> files)</span>
          </div>
        </div>
      </div>

      <div class="tactile-card tactile-card--flush">
        <div class="tactile-table-wrap">
          <table class="tactile-table">
            <thead>
              <tr>
                <th>Measured Query (<code>snissn/gomap</code>)</th>
                <th class="num">Cold HTTP <code>Range</code> Reqs</th>
                <th class="num">Cold Bytes Fetched</th>
                <th class="num">Cold Latency</th>
                <th class="num">Warm Reqs</th>
                <th class="num">Warm Latency</th>
              </tr>
            </thead>
            <tbody>
              <tr class="is-highlight">
                <td><strong><code>find_symbol</code></strong></td>
                <td class="num"><strong>7</strong></td>
                <td class="num"><strong>896 KiB</strong></td>
                <td class="num"><strong>9.8 ms</strong> (0 ms RTT) / <strong>211.9 ms</strong> (25 ms S3/CDN RTT)</td>
                <td class="num"><strong>0</strong></td>
                <td class="num"><strong>0.31 ms</strong></td>
              </tr>
              <tr>
                <td><strong><code>search_code</code></strong></td>
                <td class="num">51</td>
                <td class="num">6.38 MiB</td>
                <td class="num">On-demand page fault</td>
                <td class="num"><strong>0</strong></td>
                <td class="num"><strong>11.67 ms</strong></td>
              </tr>
              <tr>
                <td><strong><code>code_graph(callers)</code></strong></td>
                <td class="num">93</td>
                <td class="num">11.55 MiB</td>
                <td class="num">On-demand page fault</td>
                <td class="num"><strong>0</strong></td>
                <td class="num"><strong>21.66 ms</strong></td>
              </tr>
              <tr>
                <td><strong>Total (all 5 queries + warm repeats)</strong></td>
                <td class="num">On-demand</td>
                <td class="num"><strong>19.44 MiB</strong> (10.35% of 187.78 MiB)</td>
                <td class="num">89.65% of segments untouched</td>
                <td class="num"><strong>0</strong></td>
                <td class="num">Served from local block cache</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="tactile-card-foot">
          <strong>Measurement basis (Measured TreeDB):</strong> Live <code>snissn/gomap</code> index (<code>209.5 MB</code> DB, <code>187.78 MiB</code> total remote <code>leaf_vlog/*.log</code> + <code>value_vlog/*.log</code> segments). Initial download is <code>1.53 MiB</code> compressed (<code>99.2%</code> / <code>122×</code> smaller than the <code>187.0 MiB</code> full <code>.tar.zst</code> pack), unpacking to a <code>12.05 MiB</code> local cache with <strong>0 <code>.log</code> files</strong>. Across all 5 queries plus warm repeats, total remote transfer was <code>19.44 MiB</code> (<code>10.35%</code> of remote segments).
        </div>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="live-aws-s3">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Live AWS Cloud Measurement · EC2 <code>c7i.xlarge</code> → S3 Standard <code>us-east-1</code></span>
        <h2 class="kit-section-title">Real S3 Range, persistent disk block cache &amp; remote vector search.</h2>
        <p class="kit-section-lead">Measured live on AWS EC2 <code>c7i.xlarge</code> (<code>us-east-1a</code>) querying same-region AWS S3 Standard (raw 128 KiB <code>Range</code> RTT: <code>25.14 ms</code> p50 / <code>38.49 ms</code> p95). Includes cold S3 Range, fresh-process warm disk block cache restart (<code>0</code> S3 requests), and hot in-memory repeats across both lexical/graph and remote <code>column_assets/</code> HNSW vector packs.</p>
      </div>

      <div class="tactile-card tactile-card--flush" style="margin-bottom:1.5rem;">
        <div class="tactile-table-wrap">
          <table class="tactile-table">
            <thead>
              <tr>
                <th><code>snissn/gomap</code> Lexical + AST + Graph (<code>211.6 MB</code> DB · <code>0</code> local <code>.log</code>)</th>
                <th class="num">Cold S3 Range</th>
                <th class="num">Cold Reqs / Bytes</th>
                <th class="num">Warm Disk Restart (0 S3 reqs)</th>
                <th class="num">Warm RAM p50 (0 S3 reqs)</th>
              </tr>
            </thead>
            <tbody>
              <tr class="is-highlight">
                <td><strong><code>find_symbol("OpenBackend")</code></strong></td>
                <td class="num">288.8 ms</td>
                <td class="num">4 / 473 KiB</td>
                <td class="num"><strong>0.91 ms</strong> (318× faster)</td>
                <td class="num"><strong>0.017 ms</strong> (17 µs)</td>
              </tr>
              <tr>
                <td><strong><code>code_graph(callers, "OpenBackend")</code></strong></td>
                <td class="num">317.4 ms</td>
                <td class="num">3 / 384 KiB</td>
                <td class="num"><strong>1.95 ms</strong> (163× faster)</td>
                <td class="num"><strong>0.071 ms</strong> (71 µs)</td>
              </tr>
              <tr>
                <td><strong><code>search_code</code> (BM25 lexical)</strong></td>
                <td class="num">1,432.2 ms</td>
                <td class="num">37 / 4.49 MiB</td>
                <td class="num"><strong>31.64 ms</strong> (45× faster)</td>
                <td class="num"><strong>4.35 ms</strong></td>
              </tr>
              <tr>
                <td><strong><code>phrase_search</code></strong></td>
                <td class="num">840.5 ms</td>
                <td class="num">26 / 3.25 MiB</td>
                <td class="num"><strong>50.57 ms</strong> (16.6× faster)</td>
                <td class="num"><strong>3.19 ms</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="tactile-card-foot">
          <strong>Live S3 Bootstrap &amp; Cost:</strong> Cold S3 bootstrap completed in <code>274.8 ms</code> (<code>7.07 MiB</code> local <code>index.db</code> + metadata, <code>1.59 MiB</code> compressed meta-archive, <strong>0 local <code>.log</code> files</strong>). Total cold S3 traffic across all 4 queries was <code>71</code> Range GETs / <code>8.60 MiB</code> (<strong><code>4.42%</code></strong> of the <code>194.7 MiB</code> remote segments). At AWS S3 Standard pricing (<code>$0.023/GB-mo</code>, <code>$0.0004</code> per 1,000 GETs, <code>$0</code> same-region EC2 transfer), storing this DB costs <strong>~$0.005/month</strong> and 10,000 cold symbol lookups cost <strong>$0.016</strong> (warm disk/RAM repeats cost <strong>$0.00</strong>).
        </div>
      </div>

      <div class="tactile-card tactile-card--flush">
        <div class="tactile-table-wrap">
          <table class="tactile-table">
            <thead>
              <tr>
                <th><code>snissn/treedb-repo-mcp</code> Vector + Hybrid (384d <code>column_assets/</code> · <code>0</code> local <code>.log</code>/<code>.tca</code>)</th>
                <th class="num">Cold S3 Range</th>
                <th class="num">Cold Reqs / Bytes</th>
                <th class="num">Warm Disk Restart (0 S3 reqs)</th>
                <th class="num">Warm RAM p50 (0 S3 reqs)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong><code>find_symbol("NewHTTPRangeReaderAt")</code></strong></td>
                <td class="num">95.8 ms</td>
                <td class="num">3 / 310 KiB</td>
                <td class="num"><strong>0.92 ms</strong></td>
                <td class="num"><strong>0.022 ms</strong> (22 µs)</td>
              </tr>
              <tr>
                <td><strong><code>code_graph(callers, "FetchRemoteRange")</code></strong></td>
                <td class="num">37.6 ms</td>
                <td class="num">2 / 256 KiB</td>
                <td class="num"><strong>0.70 ms</strong></td>
                <td class="num"><strong>0.018 ms</strong> (18 µs)</td>
              </tr>
              <tr class="is-highlight">
                <td><strong><code>search_code(mode="vector")</code></strong> (ANN + <code>quantized_rerank</code>)</td>
                <td class="num">1,356.6 ms</td>
                <td class="num">117 / 13.6 MiB</td>
                <td class="num"><strong>45.03 ms</strong></td>
                <td class="num"><strong>5.40 ms</strong></td>
              </tr>
              <tr class="is-highlight">
                <td><strong><code>search_code(mode="hybrid")</code></strong> (BM25 + ANN)</td>
                <td class="num">245.2 ms</td>
                <td class="num">8 / 833 KiB</td>
                <td class="num"><strong>12.05 ms</strong></td>
                <td class="num"><strong>7.50 ms</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="tactile-card-foot">
          <strong>Remote Vector &amp; Column Packs:</strong> Cold S3 bootstrap completed in <code>471.0 ms</code> (<code>779 KiB</code> local cache, <code>85.5 KiB</code> compressed meta-archive, <strong>0 local <code>.log</code> files and 0 local <code>column_assets/</code> files</strong>), streaming <code>10</code> value/leaf logs and <code>13</code> typed-column / HNSW <code>.tca</code> packs directly from S3 with parallel multi-block Range prefetch and CRC32C-verified disk caching.
        </div>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="landscape">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Object-Storage Landscape Control Matrix</span>
        <h2 class="kit-section-title">Measured TreeDB vs. published vendor claims.</h2>
        <p class="kit-section-lead">Every competitor row below cites <strong>published vendor claims</strong> (not live head-to-head runs). TreeDB numbers are live measurements on <code>snissn/gomap</code>.</p>
      </div>

      <div class="tactile-card tactile-card--flush">
        <div class="tactile-table-wrap">
          <table class="tactile-table">
            <thead>
              <tr>
                <th>System / Substrate</th>
                <th>Evidence Basis</th>
                <th>Scope &amp; Architecture</th>
                <th class="num">Cold / Warm Latency</th>
                <th>Pricing &amp; Compute Model</th>
              </tr>
            </thead>
            <tbody>
              <tr class="is-highlight">
                <td><strong>TreeDB Object-Storage Mode</strong></td>
                <td><strong>Measured TreeDB</strong></td>
                <td>Open-source MIT multi-model B+Tree (KV, AST symbols, call graphs, BM25F text, vectors); index-local, immutable <code>.log</code> segments over HTTP <code>Range</code></td>
                <td class="num"><strong>9.8 ms</strong> (0 ms RTT) / <strong>211.9 ms</strong> (25 ms RTT) cold · <strong>0.31 ms</strong> warm (<code>find_symbol</code>)</td>
                <td><strong>$0 compute · $0 TreeDB query fees</strong> (storage-provider request/transfer rates may apply; $0 req/egress on Latitude.sh or public GitHub Releases)</td>
              </tr>
              <tr>
                <td><strong>AWS S3 Vectors</strong></td>
                <td>Published vendor claim</td>
                <td>Managed vectors-only index on S3</td>
                <td class="num">Sub-second cold · 60–100 ms warm</td>
                <td>$0.06/GB-mo + $2.50/1M queries + per-TB scan</td>
              </tr>
              <tr>
                <td><strong>turbopuffer</strong></td>
                <td>Published vendor claim</td>
                <td>Closed SaaS vector + full-text engine on S3/GCS</td>
                <td class="num">~316–874 ms cold · ~13–14 ms warm</td>
                <td>$16–$4,096+/mo + per-PB queried</td>
              </tr>
              <tr>
                <td><strong>Kosha</strong></td>
                <td>Published vendor claim</td>
                <td>OSS Rust S3 + NVMe search cluster (search cluster only)</td>
                <td class="num">13.8 ms warm p50 BM25 (10M MS MARCO)</td>
                <td>Self-hosted NVMe search cluster compute + S3</td>
              </tr>
              <tr>
                <td><strong>Zilliz Cloud</strong></td>
                <td>Published vendor claim</td>
                <td>Managed Milvus vector cluster</td>
                <td class="num">2–7 ms warm p99</td>
                <td>Provisioned / tiered cloud compute</td>
              </tr>
              <tr>
                <td><strong>Latitude.sh Storage / Cloudflare R2 / GitHub Releases</strong></td>
                <td>Published storage substrates</td>
                <td>S3-compatible NVMe object storage &amp; static release hosts — pair directly with TreeDB HTTP <code>Range</code></td>
                <td class="num">Substrate RTT (pairs with TreeDB local cache)</td>
                <td>Latitude.sh: <strong>$0.0085–$0.024/GB-mo</strong> ($0 request fees, $0 egress) · R2: $0 egress · GitHub Releases: <strong>$0</strong> public repos</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="tactile-card-foot">
          <strong>Honest comparison policy:</strong> Competitor metrics above are <strong>published vendor claims</strong> gathered from public documentation and pricing pages, not live head-to-head benchmarks executed by us. They are provided as architectural and pricing context alongside our live <strong>Measured TreeDB</strong> numbers on <code>snissn/gomap</code>.
        </div>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="lakehouse-roadmap">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Shipped on <code>snissn/gomap</code> <code>main</code> · <code>#6582</code> + Follow-Ups F1–F4</span>
        <h2 class="kit-section-title">From low-level remote segments to a single-binary streaming lakehouse.</h2>
        <p class="kit-section-lead">TreeDB ships a zero-external-SDK <code>TreeDB/objstore</code> package (Linux, macOS, and Windows), opt-in hybrid cold-remote / hot-local read-write with cold-tier rehydration (<code>AllowHybridRemoteReadWrite</code> + <code>AllowRemoteRehydration</code>), and a verified single-binary Go streaming lakehouse (<code>examples/streaming_lakehouse</code>).</p>
      </div>

      <div class="tactile-grid-3">
        <article class="tactile-card">
          <div class="agents-kicker">01 · Core Go Package (PRs #6589 / #6651 / #6658 / #6664)</div>
          <h3 class="tactile-card-title">Zero-Dep <code>TreeDB/objstore</code> + AWS SigV4</h3>
          <p class="tactile-card-sub">Pure-stdlib HTTP 206 <code>Range</code> client + built-in AWS SigV4 (<code>NewS3SigV4Backend</code> for private S3 Standard, S3 Express One Zone, R2, and Latitude.sh — zero cloud SDK deps), <code>(segment_sha256, block_size, block_idx)</code>-keyed RAM (<strong>44.5 ns · 0 allocs</strong>) + CRC32C disk cache (<strong>8.29 µs</strong>), and quiesced <code>SnapshotManifest</code> (<code>PublishSnapshot</code> / <code>OpenRemoteSnapshot</code> / <code>OpenHybridSnapshot</code>) on POSIX &amp; Windows.</p>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">02 · Live Cold + Hot Tier (PRs #6595 / #6596 / #6651 / #6658)</div>
          <h3 class="tactile-card-title">Hybrid Cold-Remote / Hot-Local R/W &amp; Rehydration</h3>
          <p class="tactile-card-sub">Explicit <code>AllowHybridRemoteReadWrite</code> mode mounting immutable cold S3/R2 <code>.log</code> and <code>.tca</code> segments read-only alongside fresh local writes — with pre-WAL-replay remote wiring, persistent per-lane <code>FileID</code> floors, local-only Band-2 bloat accounting, and opt-in <code>AllowRemoteRehydration</code> reporting retired remote segments only after recoverable roots and historical snapshots release them.</p>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">03 · Live AWS S3 &amp; Bare-Metal Verified Lakehouse</div>
          <h3 class="tactile-card-title">1 Binary vs. 6-Tier Streaming Stacks</h3>
          <p class="tactile-card-sub"><code>examples/streaming_lakehouse</code> (<code>--open-hybrid</code>, 10k ticks across 3 waves) measured live on AWS <code>c7i.xlarge</code> (<code>us-west-2a</code>): <strong>9.77 ms</strong> cold HTTP 206 point lookup on <strong>S3 Express One Zone</strong> (<strong>52.6 ms</strong> S3 Standard, 2 GETs / 7.4 KiB, <strong>0</strong> local <code>.log</code> files), <strong>67.7 ms</strong> cold 10k-tick replay (<strong>211.5 ms</strong> Standard), <strong>28.1–33.2 ms</strong> warm RAM/disk at <strong>0 S3 GETs</strong>, <strong>1.20 ms</strong> hybrid cold+hot OHLCV, and <strong>73.4%</strong> incremental delta publish savings.</p>
        </article>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="s3-h2h-benchmark">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Live AWS EC2 <code>c7i.xlarge</code> → <code>us-west-2</code> S3 · 50k Docs · 128D Vectors</span>
        <h2 class="kit-section-title">4-Way Object-Store DB Head-to-Head on Live AWS S3.</h2>
        <p class="kit-section-lead">Measured directly on the same <code>c7i.xlarge</code> (<code>us-west-2a</code> / <code>usw2-az1</code>), same S3 Standard bucket (plus same-AZ S3 Express One Zone for TreeDB), and identical deterministic 50,000-doc + 5,000-doc delta corpus (<code>26.20 MiB</code> ZSTD Parquet / <code>69.17 MiB</code> JSONL, exact brute-force Top-10 &amp; <code>GROUP BY</code> parity).</p>
      </div>

      <div class="tactile-card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Workload Axis (50k Docs · 128D Vectors)</th>
                <th class="num">TreeDB (S3 Standard)</th>
                <th class="num">TreeDB (S3 Express)</th>
                <th class="num">SlateDB 0.4 (KV only)</th>
                <th class="num">LanceDB 0.42.1</th>
                <th class="num">DuckDB 2.0.1 (<code>httpfs</code>)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Cold Open / Bootstrap</strong></td>
                <td class="num">80.7 ms (29.6 KiB meta)</td>
                <td class="num"><strong>33.5 ms</strong> (0 local logs)</td>
                <td class="num">414.3 ms</td>
                <td class="num">per-query connect</td>
                <td class="num">per-query connect</td>
              </tr>
              <tr>
                <td><strong>Axis 1 · Cold Point Lookup (p50)</strong></td>
                <td class="num">60.94 ms (<code>col.Get</code>)</td>
                <td class="num"><strong>26.35 ms</strong> (<code>col.Get</code>)</td>
                <td class="num"><strong>24.03 ms</strong> (raw KV)</td>
                <td class="num">257.60 ms</td>
                <td class="num">75.57 ms</td>
              </tr>
              <tr>
                <td><strong>Axis 1 · Warm Point Lookup (p50, 0 S3 GETs)</strong></td>
                <td class="num">10.88 ms RAM · 21.78 ms disk</td>
                <td class="num">12.35 ms RAM · 13.83 ms disk</td>
                <td class="num"><strong>0.30 ms</strong> (raw KV)</td>
                <td class="num">36.27 ms</td>
                <td class="num">10.54 ms</td>
              </tr>
              <tr class="is-highlight">
                <td><strong>Axis 2a · Filtered 10% Vector ANN (Top-10 · Recall@10)</strong></td>
                <td class="num"><strong>1.44 ms</strong> warm (3,047 ms cold) · <strong>1.0000</strong></td>
                <td class="num"><strong>1.45 ms</strong> warm (838.5 ms cold) · <strong>1.0000</strong></td>
                <td class="num">Unsupported</td>
                <td class="num">54.23 ms (0.34) · 79.89 ms (0.77, <code>refine=10</code>)</td>
                <td class="num">Unsupported</td>
              </tr>
              <tr class="is-highlight">
                <td><strong>Axis 2b · BM25 Full-Text Search (3 rare tokens, p50)</strong></td>
                <td class="num"><strong>0.68 ms</strong> cold · <strong>0.59 ms</strong> warm</td>
                <td class="num"><strong>0.61 ms</strong> cold · <strong>0.60 ms</strong> warm</td>
                <td class="num">Unsupported</td>
                <td class="num">555.08 ms cold · 114.59 ms warm</td>
                <td class="num">Unsupported</td>
              </tr>
              <tr class="is-highlight">
                <td><strong>Axis 3 · Analytical <code>GROUP BY SUM(amount)</code></strong></td>
                <td class="num"><strong>80.20 ms</strong> cold · <strong>0.43 ms</strong> warm</td>
                <td class="num"><strong>68.01 ms</strong> cold · <strong>0.50 ms</strong> warm</td>
                <td class="num">Unsupported</td>
                <td class="num">163.05 ms cold · 33.09 ms warm</td>
                <td class="num">83.32 ms cold · 10.32 ms warm</td>
              </tr>
              <tr>
                <td><strong>Axis 4 · 5,000-Doc Incremental S3 Update</strong></td>
                <td class="num">94.0 ms local + 267.0 ms delta (<strong>98.05%</strong> dedup)</td>
                <td class="num">85.6 ms local + <strong>81.0 ms</strong> delta (<strong>98.05%</strong> dedup)</td>
                <td class="num">162.3 ms flush</td>
                <td class="num">155.8 ms append</td>
                <td class="num">Read-only Parquet</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="tactile-card-foot">
          <strong>Exact versions &amp; methodology (2026-12-07 / Wave O-6 2026-12-08):</strong> Baseline 50k table measured on TreeDB <code>snissn/gomap@d950de13</code> (Go 1.26.0, zero-dep <code>NewS3SigV4Backend</code>), SlateDB <code>0.4</code> (Rust 1.100.1, <code>object_store 0.11</code> + <code>S3ConditionalPut::ETagMatch</code>), LanceDB <code>0.42.1</code> (<code>pyarrow 26.0.1</code>, <code>tantivy</code>), DuckDB <code>2.0.1</code> (<code>httpfs</code>). <strong>Wave O-5 + Wave O-6 retest on <code>snissn/gomap@6ed876f46</code> (PRs <code>#6761</code>, <code>#6762</code>, <code>#6763</code>, <code>#6827</code>, <code>#6829</code>)</strong> on the same <code>c7i.xlarge</code> (<code>us-west-2a</code> / <code>usw2-az1</code>, 50k docs · 128D) delivered: cold filtered 10% ANN <strong>3,047 ms → 242.4 ms</strong> on S3 Standard (<strong>12.6× faster</strong>, <strong>2.1×–3.4× faster than LanceDB</strong>) and <strong>838.5 ms → 92.1 ms</strong> on S3 Express (<strong>9.1× faster</strong>, <strong>5.4×–9.0× faster than LanceDB</strong>) @ <strong>1.0000 Recall@10</strong>; cold unfiltered ANN <strong>88.1 ms</strong> Express / <strong>253.5 ms</strong> Standard (<strong>22 µs</strong> warm); warm filtered ANN <strong>0.34 ms</strong>; warm <code>col.Get</code> <strong>10.88 ms → 8.8 µs</strong> Standard (<strong>1,240×</strong>) / <strong>11.3 µs</strong> Express; cold S3 Express <code>col.Get</code> <strong>15.05 ms</strong> (beating SlateDB <code>24.03 ms</code>); and cold <code>GROUP BY</code> <strong>29.94 ms</strong> Standard / <strong>7.30 ms</strong> Express (<strong>9.3×</strong>).
        </div>
      </div>

      <div class="kit-section-head" style="margin-top: 3rem;">
        <span class="kit-eyebrow">Wave O-5 Scale-Up · 1,000,000 Documents (1.58 GiB on S3)</span>
        <h2 class="kit-section-title">1M-Doc Live AWS S3 Head-to-Head (<code>c7i.xlarge</code>)</h2>
        <p class="kit-section-lead">Scaled 20× to <strong>1,000,000 documents · 64D float32 vectors + JSON + BM25 FTS + secondary index + HNSW</strong> (<code>1,582.24 MiB</code> on S3 for TreeDB; <code>234.83 MiB</code> ZSTD Parquet for DuckDB) on the same <code>c7i.xlarge</code> (<code>us-west-2a</code> / <code>usw2-az1</code>) and same S3 Standard bucket (plus turnkey <code>NewS3ExpressBackend</code> on S3 Express One Zone).</p>
      </div>

      <div class="tactile-card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Workload Axis (1,000,000 Docs · 64D Vectors)</th>
                <th class="num">TreeDB (S3 Standard)</th>
                <th class="num">TreeDB (S3 Express · Turnkey)</th>
                <th class="num">LanceDB 0.42.1 (IVF-PQ + FTS)</th>
                <th class="num">DuckDB 2.0.1 (<code>httpfs</code>)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Cold Open / Bootstrap</strong></td>
                <td class="num"><strong>93.8 ms</strong> (O(1) vs 50k)</td>
                <td class="num"><strong>32.4 ms</strong> (0 local logs)</td>
                <td class="num">100.1 ms</td>
                <td class="num">per-query connect</td>
              </tr>
              <tr>
                <td><strong>Cold Point Lookup (p50)</strong></td>
                <td class="num">158.8 ms (<code>col.Get</code>)</td>
                <td class="num"><strong>12.35 ms</strong> (<code>col.Get</code>)</td>
                <td class="num">176.2 ms</td>
                <td class="num">114.8 ms</td>
              </tr>
              <tr class="is-highlight">
                <td><strong>Warm Point Lookup (p50)</strong></td>
                <td class="num"><strong>8.3 µs</strong> (0 S3 GETs)</td>
                <td class="num"><strong>6.2 µs</strong> (0 S3 GETs)</td>
                <td class="num">122.4 ms</td>
                <td class="num">28.98 ms</td>
              </tr>
              <tr class="is-highlight">
                <td><strong>Cold Unfiltered &amp; Selective ANN (1M Docs · Wave O-6 / O-7)</strong></td>
                <td class="num"><strong>1.26 s</strong> SQ4-Rerank · 3.54 s FP32 · 1.05 s tiny-filter</td>
                <td class="num"><strong>333.9–342.5 ms</strong> SQ4-Rerank (<strong>7.6 ms</strong> warm) · <strong>367.4 ms</strong> FP32 (19.2 MiB, <strong>21× less egress</strong>) · <strong>195.8 ms</strong> tiny-filter</td>
                <td class="num">607 ms (0.90) · 751 ms (1.00) cold</td>
                <td class="num">Unsupported</td>
              </tr>
              <tr class="is-highlight">
                <td><strong>Filtered 10% Vector ANN (100k matches · Wave O-8 BulkL0 + SQ4 + Columnar)</strong></td>
                <td class="num"><strong>1.63 s</strong> cold (<strong>3.26×</strong> vs O-5) · <strong>4.96–7.79 ms</strong> warm · <strong>1.0000</strong></td>
                <td class="num"><strong>471.7 ms</strong> cold (<strong>1.29×–1.59× faster than LanceDB</strong>) · <strong>4.91–11.15 ms</strong> warm · <strong>1.0000</strong></td>
                <td class="num">105.6 ms (0.90) · 128.4 ms (1.00, <code>rf=10</code>) warm · 607–751 ms cold</td>
                <td class="num">Unsupported</td>
              </tr>
              <tr class="is-highlight">
                <td><strong>Compound <code>AND</code> + <code>Range</code> Filtered ANN (3% · 30k matches, Wave O-8)</strong></td>
                <td class="num"><strong>1.33 s</strong> cold · <strong>9.54 ms</strong> warm · <strong>1.0000</strong></td>
                <td class="num"><strong>561.8 ms</strong> cold · <strong>9.39 ms</strong> warm · <strong>1.0000</strong></td>
                <td class="num">Not tested</td>
                <td class="num">Unsupported</td>
              </tr>
              <tr class="is-highlight">
                <td><strong>10,000,000-Doc Scale-Up ANN (<code>~15.8 GiB</code>, Wave O-8, 0 local logs)</strong></td>
                <td class="num">—</td>
                <td class="num"><strong>2.07 s</strong> unfilt · <strong>2.32 s</strong> 10%-filt (<strong>1.0000</strong>) · <strong>3.22 s</strong> <code>AND</code>+<code>Range</code> · <strong>204–210 ms</strong> warm</td>
                <td class="num">—</td>
                <td class="num">Unsupported</td>
              </tr>
              <tr class="is-highlight">
                <td><strong>BM25 Full-Text Search (p50)</strong></td>
                <td class="num"><strong>344.3 ms</strong> cold · <strong>0.53 ms</strong> warm</td>
                <td class="num"><strong>67.7 ms</strong> cold · <strong>0.52 ms</strong> warm</td>
                <td class="num">485.6 ms cold · 34.27 ms warm</td>
                <td class="num">Unsupported</td>
              </tr>
              <tr class="is-highlight">
                <td><strong>Analytical <code>GROUP BY</code> (8 categories)</strong></td>
                <td class="num">289.6 ms cold · <strong>0.90 ms</strong> warm</td>
                <td class="num"><strong>29.9 ms</strong> cold · <strong>0.90 ms</strong> warm</td>
                <td class="num">101.0 ms cold · 42.51 ms warm</td>
                <td class="num">121.4 ms cold · 13.00 ms warm</td>
              </tr>
              <tr>
                <td><strong>Live Async Mirror &amp; Multi-AZ Failover (Express ↔ Standard)</strong></td>
                <td class="num"><strong>1.26 s</strong> live failover ANN (<strong>1.0000</strong> R@10, 0 errors)</td>
                <td class="num"><strong>8.99–9.27 s</strong> initial (170–176 MiB/s) · <strong>96.2 ms</strong> idempotent (0 B) · <strong>6.06 s</strong> +50k delta</td>
                <td class="num">Not built-in</td>
                <td class="num">Not built-in</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="tactile-card-foot">
          <strong>Scale-up takeaways (Wave O-5 <code>d3bed018</code> → Wave O-8 <code>40414f595</code>, PRs <code>#6827</code>/<code>#6829</code>/<code>#6843</code>/<code>#6868</code>/<code>#6917</code>/<code>#6922</code>/<code>#6934</code>):</strong> At 1M documents (<code>1.54–1.58 GiB</code> on S3), TreeDB's cold open stays flat (<code>32.4–34.6 ms</code> Express / <code>93.8 ms</code> Standard). Wave O-8 pairs parallel bulk Layer-0 adjacency prefetch (<code>&lt;= 160 MiB</code>, 0 graph S3 GETs during traversal), single-gen <code>RowRef</code> wire reduction (<code>8 MiB</code> vs <code>24 MiB</code>), remote SQ4 quantized rerank, and compound <code>AND</code> + <code>int64</code> <code>Range</code> columnar filters — delivering <strong>471.7 ms cold 10%-filtered ANN</strong> on S3 Express @ <strong>1.0000 Recall@10</strong> (<strong>1.29×–1.59× faster cold than LanceDB <code>607–751 ms</code></strong>; <strong>4.91–11.15 ms warm</strong> = <strong>9.5×–26× faster warm</strong>), <strong>561.8 ms cold compound <code>AND</code>+<code>Range</code> (3%) ANN</strong> @ <strong>1.0000 Recall@10</strong> (<code>9.39 ms</code> warm), <strong>1.33–1.63 s cold filtered ANN</strong> on S3 Standard (<strong>3.26×–3.97× faster than Wave O-5</strong>), <strong>333.9–367.4 ms cold unfiltered ANN</strong> (<strong>1.8×–2.2× faster than LanceDB</strong>), and transparent <code>FailoverBackend</code> S3 Express → S3 Standard outage failover in <strong>1.26 s @ 1.0000 Recall@10</strong> with 0 errors. At <strong>10,000,000 documents (<code>~15.8 GiB</code> on S3 Express, 0 local <code>.log</code>/<code>.tca</code> files)</strong>, TreeDB serves cold unfiltered ANN in <strong>2.07 s</strong> (<code>765.5 MiB</code> wire = <strong>~20× less egress</strong>), cold 10%-filtered ANN (1M matches) in <strong>2.32 s @ 1.0000 Recall@10</strong>, cold compound <code>AND</code>+<code>Range</code> (300k matches) in <strong>3.22 s</strong>, and warm repeats in <strong>204–210 ms</strong>.
        </div>
      </div>

      <div class="kit-section-head" style="margin-top: 3rem;">
        <span class="kit-eyebrow">Turnkey S3 Express One Zone + Multi-AZ Durability</span>
        <h2 class="kit-section-title">Single-AZ Speed, Multi-AZ Durability — Zero AWS SDK Dependencies</h2>
        <p class="kit-section-lead">AWS S3 Express One Zone directory buckets cut HTTP <code>Range</code> RTT from ~25 ms to ~4 ms, but require short-lived 5-minute <code>CreateSession</code> credentials (<code>s3express</code> SigV4 scope + <code>x-amz-s3session-token</code>) and store data in a single AZ. Wave O-5 (PR <code>#6761</code>) ships both halves turnkey in pure Go stdlib:</p>
      </div>

      <div class="grid-2" style="margin-bottom: 1.5rem;">
        <div class="tactile-card">
          <div class="tactile-card-head">
            <h3 class="tactile-card-title">1. Turnkey <code>objstore.NewS3ExpressBackend</code></h3>
          </div>
          <p class="tactile-card-sub">Auto-extracts the AZ ID from <code>--&lt;azid&gt;--x-s3</code> bucket names, builds <code>https://&lt;bucket&gt;.s3express-&lt;azid&gt;.&lt;region&gt;.amazonaws.com</code>, exchanges IAM keys via <code>GET /?session</code> (XML <code>CreateSession</code>), signs object requests with <code>x-amz-s3session-token</code>, proactively refreshes before expiry via singleflight (with clock-skew protection and zero background goroutines), and performs a single reactive refresh+retry on HTTP 403.</p>
        </div>
        <div class="tactile-card">
          <div class="tactile-card-head">
            <h3 class="tactile-card-title">2. Async Multi-AZ <code>objstore.MirrorSnapshot</code></h3>
          </div>
          <p class="tactile-card-sub">Keep hot serverless readers and delta publishes on same-AZ S3 Express One Zone, then call <code>objstore.MirrorSnapshot(ctx, express, standard, prefix, opts)</code> asynchronously to replicate into S3 Standard (11-nines multi-AZ durability). Copies only missing content-addressed immutable segments/column assets concurrently with SHA-256 verification and writes <code>manifest.json</code> last for atomic crash-safe cutover — <strong>0 bytes copied</strong> on repeat calls.</p>
        </div>
      </div>

      <div class="tactile-card">
        <pre class="code-block"><code>// 1. Hot tier: turnkey S3 Express One Zone (auto CreateSession + proactive refresh, zero SDK deps)
express, err := objstore.NewS3ExpressBackend(objstore.S3ExpressConfig{
    Bucket:          "my-lakehouse--usw2-az1--x-s3", // AZID "usw2-az1" auto-extracted
    Region:          "us-west-2",
    AccessKeyID:     os.Getenv("AWS_ACCESS_KEY_ID"),
    SecretAccessKey: os.Getenv("AWS_SECRET_ACCESS_KEY"),
}, httpClient, nil)

// 2. Durable multi-AZ archive tier: standard S3 (zero-dep SigV4)
standard, err := objstore.NewS3SigV4Backend("https://my-archive.s3.us-west-2.amazonaws.com", objstore.SigV4Config{
    AccessKeyID:     os.Getenv("AWS_ACCESS_KEY_ID"),
    SecretAccessKey: os.Getenv("AWS_SECRET_ACCESS_KEY"),
    Region:          "us-west-2",
    Service:         "s3",
}, httpClient, nil)

// 3. Publish O(delta) to Express, then asynchronously mirror missing immutable objects to Standard
_, err = objstore.PublishIncrementalSnapshot(ctx, db, localDir, express, "prod", prevManifest, objstore.PublishOptions{})
_, stats, err := objstore.MirrorSnapshot(ctx, express, standard, "prod", objstore.MirrorOptions{Concurrency: 8})
// Initial 1.58 GiB mirror: 8.99s (176 MiB/s) · Repeat idempotent mirror: 96.2ms (0 objects / 0 B copied)</code></pre>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="parquet-column-split">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Native Split Format &amp; Parquet Ingest · <code>snissn/gomap#7049</code> &amp; <code>#7230</code> (<code>cdebb31af967</code>)</span>
        <h2 class="kit-section-title">First-Class Parquet Ingest, Unified <code>AutoCodec</code> &amp; Native <code>ColumnSplit</code> (<code>T3CS</code>).</h2>
        <p class="kit-section-lead">Stream raw Parquet globs directly into immutable SHA-256 content-addressed object-store split sets (<code>cols.tcs</code>, optional cold <code>extra.tcs</code>, optional <code>text_v3.tca</code>, and atomic <code>splitset.json</code>) or local TreeDB collections in pure Go (<code>CGO_ENABLED=0</code>) with O(R) bounded RAM, parallel straddling-split finish pipelining, and flat arena-backed columnar readers.</p>
      </div>

      <div class="tactile-card" style="padding:1.15rem 1.25rem; margin-bottom:1.5rem;">
        <div class="stat-tray stat-tray--4 stat-tray--plain" aria-label="Parquet ingest and ColumnSplit metrics">
          <div class="stat-tray-item">
            <strong>5.14M rows/s</strong>
            <span><code>AutoCodec</code> speed (6.11×; -99.8% allocs)</span>
          </div>
          <div class="stat-tray-item">
            <strong>1.33M rows/s</strong>
            <span>Durable <code>IngestFiles</code> Parquet (1.40M peak, -95.3% allocs)</span>
          </div>
          <div class="stat-tray-item">
            <strong>864k rows/s</strong>
            <span>O(R) <code>BuildSplitSetFromParquet</code> (894k peak, -93.8% allocs)</span>
          </div>
          <div class="stat-tray-item">
            <strong>-2,255 LOC</strong>
            <span>SearchBench retired (3.20–3.26s / 1M, 57/57 parity)</span>
          </div>
        </div>
      </div>

      <div class="tactile-grid-3" style="margin-bottom:1.5rem;">
        <article class="tactile-card">
          <div class="agents-kicker">01 · Shared AutoCodec &amp; ColumnSplit (<code>#7052</code> + <code>#7243</code>)</div>
          <h3 class="tactile-card-title">Unified Per-Block Compression &amp; Zero-Map Ingest</h3>
          <p class="tactile-card-sub"><code>TreeDB/collections.EncodeAutoBlock</code> / <code>DecodeAutoBlock</code> selects <code>AutoBlockCodecRaw</code>, <code>AutoBlockCodecMinLZ</code>, or <code>AutoBlockCodecZSTD</code> across <code>AutoCodecSpeed</code>, <code>AutoCodecBalanced</code>, and <code>AutoCodecDensity</code> at <code>0 allocs/op</code> steady-state. Benchmarked on <code>host111</code> (AMD Ryzen 7 9700X): <strong>5.14M rows/s</strong> (<code>speed</code>, <code>6.11×</code>, <code>132</code> vs. <code>60,138</code> allocs), <strong>3.24M rows/s</strong> (<code>balanced</code>, <code>6.53×</code>), and <strong>2.72M rows/s</strong> (<code>density</code>, <code>6.58×</code>); zero-map <code>AppendStringMapPairs</code> hits <strong>9.59M rows/s</strong> (<code>-99.9%</code> allocs) and <code>TextV3Writer.AddDocument</code> hits <strong>1.67M docs/s</strong> (<code>2.48×</code> faster, <code>-96.9%</code> allocs).</p>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">02 · Native <code>ColumnSplit</code> (<code>T3CS</code> · <code>#7066</code> + <code>#7243</code>)</div>
          <h3 class="tactile-card-title">Immutable Object-Store Columnar Splits</h3>
          <p class="tactile-card-sub">Backed by <code>AutoCodec</code> with delta+zigzag <code>int64</code> zone maps &amp; bucketed RLE (<code>GroupByCountRLE</code> / <code>GroupByCountRLEPair</code>), sorted dictionaries with partition ranges, automatic lower-hex nibble packing (<code>TraceId</code>/<code>SpanId</code>), key-interned <code>StringMap</code>, per-block Castagnoli CRC32C payload integrity, and single-Range-GET footer + coalesced parallel prefetch.</p>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">03 · Streaming Builder (<code>#7066</code> + <code>#7247</code> + <code>#7282</code>)</div>
          <h3 class="tactile-card-title">O(R) <code>objstore.BuildSplitSetFromParquet</code></h3>
          <p class="tactile-card-sub">Single-pass bounded-RAM streaming builder with direct columnar page reads, flat string/map arenas, and parallel straddling-unit split finishing, emitting SHA-256 content-addressed <code>cols.tcs</code>, optional cold <code>extra.tcs</code>, and optional <code>text_v3.tca</code> with atomic <code>splitset.json</code> publish. Measured on <code>host111</code>: <strong>864k rows/s</strong> median (<strong>894k rows/s</strong> peak, <code>1.64×</code> faster, <code>-93.8%</code> allocs on 100k streaming 16-col OTel + <code>TextV3</code>) and <strong>3.20–3.26 s</strong> on real 1M OTel Parquet (<code>1.39×</code> faster, bit-identical <code>44.13 MB</code>; powers <code>snissn/searchbench</code> directly at <strong>-2,255 LOC</strong>, <code>--no-index</code> <code>22.09 MB</code> = <code>3.35×</code> smaller than Parquet).</p>
        </article>
      </div>

      <div class="tactile-card">
        <pre class="code-block"><code>// Stream Parquet globs directly into immutable S3 ColumnSplit (T3CS) + TextV3 splits in O(R) bounded RAM
manifest, err := objstore.BuildSplitSetFromParquet(ctx, backend, "otel_logs", []string{"data/*.parquet"}, objstore.ParquetSplitBuildOptions{
    NumSplits: 64,
    WithinSplitSortKeys: []objstore.ParquetSplitSortKey{
        {Column: "Timestamp", BucketDiv: 60e9},
        {Column: "ServiceName"},
        {Column: "Timestamp"},
    },
    TimestampColumn:    "Timestamp",
    TimestampBucketDiv: 60e9,
    PartitionColumn:    "ServiceName",
    TextIndexColumn:    "Body",
    ColdColumns:        []string{"LogAttributes", "ResourceAttributes"},
})
// Emits SHA-256 content-addressed cols.tcs + extra.tcs + text_v3.tca and publishes splitset.json atomically</code></pre>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="searchbench-1b-s3">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">Live AWS S3 Standard · 1,000,000,000 OTel Logs · <code>SearchBench</code> / <code>hippo-20261105</code></span>
        <h2 class="kit-section-title">1B OpenTelemetry Logs Cold Search on Live AWS S3 Standard.</h2>
        <p class="kit-section-lead">5-way cold search head-to-head on AWS EC2 <code>m8gd.4xlarge</code> (16 Graviton4 ARM64 vCPUs, 64 GiB RAM, <code>us-east-1</code>) across 64 immutable splits (<code>41.0 GB</code> raw Parquet / <code>285 GB</code> uncompressed) with OS <code>drop_caches</code> + server restart before every query and <code>DisableDataCache=true</code>.</p>
      </div>
      ${renderSearchBench1BScorecard()}
    </section>

    <div class="statement-band">
      <div class="statement-band-inner">
        <p class="statement-band-lead">Ready to try it? Wire <a href="/agents">TreeDB for Agents</a> locally or inspect the <a href="/engine">TreeDB Storage Engine</a> and <a href="/benchmarks">Benchmarks</a>.</p>
      </div>
    </div>
  `;

  return renderShell({
    title: "Zero-Server Object-Storage Mode (Index-Local, Log-Remote) — TreeDB",
    description:
      "Run the exact same TreeDB database directly over S3, Cloudflare R2, Latitude.sh, or GitHub Releases via HTTP Range — 1.53 MiB bootstrap (122x smaller), 0.31 ms warm queries, $0 compute, and $0 TreeDB query fees.",
    canonicalPath: "/object-storage",
    markdownPath: "/object-storage.md",
    currentNav: "object-storage",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: "Zero-Server Object-Storage Mode (Index-Local, Log-Remote)",
      url: "https://treedb.dev/object-storage",
      description:
        "How TreeDB separates its B+Tree internal index from immutable value-log segments to serve queries directly over HTTP Range from S3, R2, Latitude.sh, or GitHub Releases with zero compute servers.",
    },
    bodyHtml,
  });
}

function buildAnalyticsPage() {
  const bodyHtml = `
    <section class="page-hero">
      <div class="page-hero-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>Real-Time JSON Analytics · One Engine</div>
      <h1 class="page-hero-title">Point reads and JSON aggregations without a second database.</h1>
      <p class="page-hero-lead">Skip ETL pipelines into ClickHouse. Pick Row Store, Hybrid Row + Column Sidecars, or Lossless Column Store per collection inside one embedded TreeDB process.</p>
      <div class="page-hero-actions">
        <a class="tactile-btn tactile-btn--primary" href="/benchmarks#json-analytics">View 1B EC2 Benchmarks →</a>
        <a class="tactile-btn tactile-btn--secondary" href="/clickbench">ClickBench 100M (43/43) →</a>
        <a class="tactile-btn tactile-btn--secondary" href="/engine">Explore /engine</a>
      </div>
    </section>

    <section class="kit-section" style="padding-top:0;">
      <div class="tactile-grid-3">
        <article class="tactile-card">
          <div class="agents-kicker">01 · Operational Default</div>
          <h2 class="tactile-card-title">Row Store</h2>
          <p class="tactile-card-sub">Store raw or slotted JSON documents directly by primary key with zero upfront column schema. Fast operational lookups plus multi-core ad-hoc scans.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>8.9 µs</strong>
              <span>10M point read p50</span>
            </div>
            <div class="stat-tray-item">
              <strong>1.99 GiB</strong>
              <span>10M disk</span>
            </div>
          </div>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>02 · Best of Both Worlds</div>
          <h2 class="tactile-card-title">Hybrid Row + Column Sidecars</h2>
          <p class="tactile-card-sub">Keep primary-indexed JSON documents alongside compressed analytical sidecars — winning 6/6 analytical queries against ClickHouse 26.11 with zero ETL.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>13.7 µs</strong>
              <span>10M point read p50</span>
            </div>
            <div class="stat-tray-item">
              <strong>6 / 6 wins</strong>
              <span>vs. ClickHouse 26.11</span>
            </div>
          </div>
        </article>

        <article class="tactile-card">
          <div class="agents-kicker">03 · Max Disk Density</div>
          <h2 class="tactile-card-title">Lossless Column Store</h2>
          <p class="tactile-card-sub">Compact 10M full lossless JSON events and typed columns into 1.05 GiB on disk while running all six analytical queries in under 50 ms.</p>
          <div class="stat-tray" style="margin-top:auto;">
            <div class="stat-tray-item">
              <strong>0.66–47 ms</strong>
              <span>10M analytics</span>
            </div>
            <div class="stat-tray-item">
              <strong>1.05 GiB</strong>
              <span>10M disk</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="kit-section kit-section--ruled">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">10M Bluesky Events · Bare-Metal NVMe</span>
        <h2 class="kit-section-title">Side-by-side layout comparison.</h2>
      </div>

      <div class="tactile-card tactile-card--flush">
        <div class="tactile-table-wrap">
          <table class="tactile-table">
            <thead>
              <tr>
                <th>10M Layout (WAL-Durable)</th>
                <th class="num">Point Read (p50 / p99)</th>
                <th class="num">6 Analytical Queries</th>
                <th class="num">Load + Prep</th>
                <th class="num">WAL-Excl. Disk</th>
                <th>Best Fit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Row Store</strong></td>
                <td class="num"><strong>8.9 µs</strong> / 36.0 µs</td>
                <td class="num">562–1,374 ms</td>
                <td class="num">27.27 s + 0 s</td>
                <td class="num">1.99 GiB</td>
                <td>Zero-schema operational docs</td>
              </tr>
              <tr class="is-highlight">
                <td><strong>Hybrid Row + Column Sidecars</strong></td>
                <td class="num"><strong>13.7 µs</strong> / 128.1 µs</td>
                <td class="num"><strong>0.71–47.27 ms</strong></td>
                <td class="num">24.27 s + 2.07 s</td>
                <td class="num">2.21 GiB</td>
                <td>Mixed lookups + real-time analytics</td>
              </tr>
              <tr>
                <td><strong>Lossless Column Store</strong></td>
                <td class="num">38.4 ms / 52.4 ms</td>
                <td class="num"><strong>0.66–47.24 ms</strong></td>
                <td class="num">23.68 s + 2.06 s</td>
                <td class="num"><strong>1.05 GiB</strong></td>
                <td>Highest density with lossless JSON</td>
              </tr>
              <tr>
                <td>ClickHouse 26.11.6.4 (Analytics-Only)</td>
                <td class="num">N/A (no primary index)</td>
                <td class="num">28.0–116.0 ms</td>
                <td class="num">24.21 s load</td>
                <td class="num">988.3 MiB</td>
                <td>Dedicated external OLAP server</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="tactile-card-foot">
          <strong>Honest trade-off:</strong> Hybrid uses 2.21 GiB at 10M (2.12× Column Store) because it keeps both primary-indexed rows and analytical sidecars, and runs a 2.07 s columnar build after ingest. <a class="link-action" href="/benchmarks#json-analytics">See 1B EC2 benchmark results →</a>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    title: "Real-Time JSON Analytics — Row, Hybrid Sidecars & Column Store vs. ClickHouse 26.11",
    description:
      "Choose Row Store, Hybrid Row + Column Sidecars, or Lossless Column Store per collection in one embedded process — pairing microsecond _id point reads with 6/6 analytical wins over ClickHouse 26.11 on 10M Bluesky events.",
    canonicalPath: "/analytics",
    markdownPath: "/analytics.md",
    currentNav: "analytics",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: "Real-Time JSON Analytics in TreeDB: Three Storage Layouts, One Engine",
      url: "https://treedb.dev/analytics",
      description:
        "How TreeDB runs Row Store, Hybrid Row + Column Sidecars, and Lossless Column Store in one embedded engine for microsecond point reads and sub-50 ms 10M JSON aggregations.",
    },
    bodyHtml,
  });
}

function buildBenchmarksPage() {
  const bodyHtml = `
    <section class="page-hero">
      <div class="page-hero-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>Bare-Metal Measurements</div>
      <h1 class="page-hero-title">Benchmarks</h1>
      <p class="page-hero-lead">Reproducible bare-metal runs with explicit durability settings, dataset sizes, hardware specs, and honest caveats showing where other engines lead.</p>
      <div class="suite-tablist-bar">
        <div class="suite-tablist" role="tablist" aria-label="Benchmark suites">
          <button class="suite-tab" type="button" role="tab" data-suite-filter="token-diet" data-default-suite aria-selected="true" aria-controls="agent-results" tabindex="0">Coding Agents</button>
          <button class="suite-tab" type="button" role="tab" data-suite-filter="codegraph" aria-selected="false" aria-controls="agent-suites" tabindex="-1">5-Way &amp; 4 GiB</button>
          <button class="suite-tab" type="button" role="tab" data-suite-filter="xerj" aria-selected="false" aria-controls="xerj" tabindex="-1">vs. XERJ</button>
          <button class="suite-tab" type="button" role="tab" data-suite-filter="clickhouse" aria-selected="false" aria-controls="json-analytics-1000m" tabindex="-1">vs. ClickHouse</button>
          <button class="suite-tab" type="button" role="tab" data-suite-filter="postgres" aria-selected="false" aria-controls="postgres-fdw" tabindex="-1">vs. PostgreSQL 17</button>
          <button class="suite-tab" type="button" role="tab" data-suite-filter="engine" aria-selected="false" aria-controls="core-engine" tabindex="-1">Core Engine</button>
          <button class="suite-tab" type="button" role="tab" data-suite-filter="compat" aria-selected="false" aria-controls="compat-adapters" tabindex="-1">ES, server-memory &amp; mem0</button>
          <button class="suite-tab" type="button" role="tab" data-suite-filter="observability" aria-selected="false" aria-controls="llm-observability" tabindex="-1">LLM Observability</button>
          <button class="suite-tab" type="button" role="tab" data-suite-filter="searchbench" aria-selected="false" aria-controls="searchbench-1b-s3" tabindex="-1">1B S3 Search</button>
          <button class="suite-tab" type="button" role="tab" data-suite-filter="all" aria-selected="false" tabindex="-1">All Suites</button>
        </div>
        <a class="suite-ext-link" href="/clickbench">ClickBench 100M · 43/43 SQL →</a>
      </div>
    </section>

    <section class="kit-section" style="padding-top:0; padding-bottom:1.25rem;">
      <div class="tactile-card" style="padding:1.15rem 1.25rem;">
        <div class="stat-tray stat-tray--4 stat-tray--plain" aria-label="Benchmark headline highlights">
          <div class="stat-tray-item">
            <strong>8:1 (16 vs. 2)</strong>
            <span>Failures → solves across 51 tasks</span>
          </div>
          <div class="stat-tray-item">
            <strong>-27.3%</strong>
            <span>Fewer tokens per SWE-bench solve</span>
          </div>
          <div class="stat-tray-item">
            <strong>2 / 2</strong>
            <span>Finished Kubernetes &amp; Linux in 4 GiB</span>
          </div>
          <div class="stat-tray-item">
            <strong>5 / 5 wins</strong>
            <span>1B JSON vs. ClickHouse 26.12</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight" id="agent-results" data-suite="token-diet">
      <div class="section-head" style="margin-bottom:0.5rem;">
        <span class="eyebrow">Suite 01 · End-to-End Agent Benchmarks</span>
        <h2 class="section-title" style="font-size:1.55rem;">End-to-End Coding &amp; SRE Agent Benchmarks</h2>
        <p class="section-sub">LLM-in-the-loop evaluations (<code>gemini-3-flash-preview</code>, <code>temperature=0</code>, exact API token accounting) comparing standard grep/read (Vanilla) against TreeDB.</p>
      </div>
      ${renderAgentBenchmarkStory({ onBand: false, includeDeterministicRow: true })}
      <div class="section-head" style="margin-top:2.25rem;margin-bottom:1rem;">
        <span class="eyebrow">Compact <code>--code-only</code> Surface (6 Tools · 5,974 B vs. 20,234 B Full)</span>
        <h3 class="section-title" style="font-size:1.3rem;">3-Model × 4-Suite Head-to-Head (<code>N=20</code>: CodeScaleBench, SWE-bench Pro Hard, SWE-PolyBench, LocBench v1)</h3>
        <p class="section-sub">Paired Vanilla vs. <code>treedb-repo-mcp --code-only</code> runs across three frontier models (<code>N=20</code> tasks / <code>40</code> paired trials per model). <strong>Mean Score</strong> is the unweighted 20-task average of <code>file_f1</code> (15 localization tasks) and <code>CodeScaleBench</code> <code>composite_score</code> (5 tasks), with <code>pass = score ≥ 0.50</code>.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table table--sticky-col">
          <thead>
            <tr>
              <th>Model · Arm</th>
              <th class="num">Pass (<code>N=20</code>)</th>
              <th class="num">Mean Score</th>
              <th class="num"><code>CodeScale</code></th>
              <th class="num">Tokens (Raw / Passed)</th>
              <th class="num">Mean Wall</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong><code>gemini-4-hydrogen</code></strong> · Vanilla<span class="cell-sub">MEDIUM</span></td>
              <td class="num">15 / 20 (75%)</td>
              <td class="num">0.620</td>
              <td class="num">0.260</td>
              <td class="num num--stack">207.1k raw<span class="cell-sub">276.1k / pass</span></td>
              <td class="num">81.2 s</td>
            </tr>
            <tr class="is-highlight">
              <td><strong><code>gemini-4-hydrogen</code> · TreeDB</strong><span class="cell-sub">MEDIUM</span></td>
              <td class="num"><strong>16 / 20 (80%)</strong></td>
              <td class="num"><strong>0.647</strong></td>
              <td class="num"><strong>0.303</strong></td>
              <td class="num num--stack"><strong>163.7k (-20.9%)</strong><span class="cell-sub"><strong>204.7k (-25.9%)</strong> / pass</span></td>
              <td class="num"><strong>64.4 s (-20.7%)</strong></td>
            </tr>
            <tr>
              <td><strong><code>gemini-4-neon</code></strong> · Vanilla<span class="cell-sub">LOW*</span></td>
              <td class="num">15 / 20 (75%)</td>
              <td class="num">0.580</td>
              <td class="num">0.319</td>
              <td class="num num--stack">105.5k raw<span class="cell-sub">140.7k / pass</span></td>
              <td class="num">89.7 s</td>
            </tr>
            <tr class="is-highlight">
              <td><strong><code>gemini-4-neon</code> · TreeDB</strong><span class="cell-sub">LOW*</span></td>
              <td class="num"><strong>15 / 20 (75%)</strong></td>
              <td class="num"><strong>0.600</strong></td>
              <td class="num">0.303</td>
              <td class="num num--stack"><strong>73.7k (-30.2%)</strong><span class="cell-sub"><strong>98.3k (-30.2%)</strong> / pass</span></td>
              <td class="num"><strong>78.8 s (-12.2%)</strong></td>
            </tr>
            <tr>
              <td><strong><code>gpt-6.2-sol</code></strong> · Vanilla<span class="cell-sub">low, Codex CLI</span></td>
              <td class="num">14 / 20 (70%)</td>
              <td class="num">0.624</td>
              <td class="num">0.225</td>
              <td class="num num--stack">174.7k raw<span class="cell-sub">249.5k / pass</span></td>
              <td class="num">57.6 s</td>
            </tr>
            <tr class="is-highlight">
              <td><strong><code>gpt-6.2-sol</code> · TreeDB</strong><span class="cell-sub">low, Codex CLI</span></td>
              <td class="num"><strong>16 / 20 (80%)</strong></td>
              <td class="num"><strong>0.635</strong></td>
              <td class="num"><strong>0.299</strong></td>
              <td class="num num--stack"><strong>133.9k (-23.4%)</strong><span class="cell-sub"><strong>167.4k (-32.9%)</strong> / pass</span></td>
              <td class="num"><strong>51.6 s (-10.4%)</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line" style="margin-top:0.75rem;">*<code>gemini-4-neon (LOW)</code>: 18/20 tasks on the final build and 2/20 carried over from an earlier build. Raw JSON scorecards &amp; harnesses: <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/agent-evals/fast5" target="_blank" rel="noopener">benchmarks/agent-evals/fast5</a>, <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/agent-evals" target="_blank" rel="noopener">benchmarks/agent-evals</a> &amp; <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/token-diet" target="_blank" rel="noopener">benchmarks/token-diet</a>.</p>

      <div class="tactile-card" id="okf-benchmarks" style="margin-top:1.75rem;">
        <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>Native Open Knowledge Format (OKF v0.3) · <code>snissn/treedb-repo-mcp</code> <code>main@745a9bcc</code> (<code>#397</code>)</div>
        <h3 class="tactile-card-title">4-Bundle OKF v0.3 Retrieval, Validation &amp; Lineage Scorecard</h3>
        <p class="tactile-card-sub">Evaluated via <code>benchmarks/doc-retrieval/run_bench.py --okf --okf-upstream-dir</code> across 4 upstream OKF bundles (<code>acme_retail</code>, <code>ga4</code>, <code>stackoverflow</code>, <code>crypto_bitcoin</code> — 78 <code>.md</code> files, 53 concepts, 21 competency queries) with zero new top-level MCP tools.</p>
        <div class="table-wrap" style="margin-top:1rem;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Metric (4 Upstream OKF Bundles · 78 <code>.md</code> · 53 Concepts)</th>
                <th class="num">TreeDB Native OKF v0.3</th>
                <th class="num">Raw Markdown FTS5</th>
                <th class="num">Delta / Gate</th>
              </tr>
            </thead>
            <tbody>
              <tr class="is-highlight">
                <td><strong>21-Query Competency <code>Recall@1</code></strong></td>
                <td class="num"><strong>0.9524</strong></td>
                <td class="num">0.4762</td>
                <td class="num"><strong>+0.4762</strong></td>
              </tr>
              <tr class="is-highlight">
                <td><strong>21-Query Competency <code>Recall@5</code></strong></td>
                <td class="num"><strong>1.0000</strong></td>
                <td class="num">0.9048</td>
                <td class="num"><strong>+0.0952</strong></td>
              </tr>
              <tr class="is-highlight">
                <td><strong>21-Query Competency <code>MRR@10</code></strong></td>
                <td class="num"><strong>0.9762</strong></td>
                <td class="num">0.6667</td>
                <td class="num"><strong>+0.3095</strong></td>
              </tr>
              <tr>
                <td><strong>Search latency (p50)</strong></td>
                <td class="num"><strong>0.83 ms</strong></td>
                <td class="num">—</td>
                <td class="num">Sub-millisecond</td>
              </tr>
              <tr>
                <td><strong><code>doc_graph(mode="okf")</code> summary (p50 / p95)</strong></td>
                <td class="num"><strong>0.39 ms / 0.46 ms</strong></td>
                <td class="num">N/A</td>
                <td class="num">4/4 conformant · 0 broken links</td>
              </tr>
              <tr>
                <td><strong><code>doc_graph</code> 2-hop lineage traversal</strong></td>
                <td class="num"><strong>4 / 4 PASS (0.39 ms)</strong></td>
                <td class="num">N/A</td>
                <td class="num">100% pass</td>
              </tr>
              <tr>
                <td><strong>Cold sync &amp; durable TreeDB disk</strong></td>
                <td class="num"><strong>314.89 ms · 1,402,948 B</strong></td>
                <td class="num">—</td>
                <td class="num">Bounded native indexes</td>
              </tr>
              <tr>
                <td><strong>MCP <code>--profile=docs</code> <code>tools/list</code> wire size</strong></td>
                <td class="num"><strong>4,500 B</strong></td>
                <td class="num">—</td>
                <td class="num"><strong>+11 B</strong> (&lt; 6,000 B budget)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="note-line" style="margin-top:0.75rem;"><strong>Scope &amp; release note:</strong> Landed on <code>snissn/treedb-repo-mcp</code> <code>main@745a9bcc</code> (PRs <code>#405</code>, <code>#410</code>, <code>#409</code>, <code>#411</code>; upcoming in the next tagged release after <code>v0.18.0</code>). Sprint 1 implements Direction A (read-only OKF v0.3 consumer, validator, inline <code>okf:*</code> qualifiers, and <code>doc_graph(mode="okf")</code>); bidirectional <code>memory_*</code> ↔ OKF export/import is deferred.</p>
      </div>
    </section>

    <section class="section section--tight" id="agent-suites" data-suite="codegraph">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 02 · 5-Way Code-Graph &amp; 2-Tier Memory-Cap Survival</span>
        <h2 class="section-title" style="font-size:1.55rem;">5-Way Code-Graph &amp; 4 GiB Survival</h2>
        <p class="suite-meta">treedb-repo-mcp (Pure TreeDB) vs. CodeGraph v1.6.7, CodeDB v0.2.5864, XERJ v1.0.0-rc.105, and codebase-memory-mcp v0.12.1</p>
        <p class="section-sub">Bare-metal Linux NVMe comparison (i5-11400F, 12 threads, 100% pure TreeDB native storage with zero in-RAM sidecar indexes): 15-iteration head-to-head on <code>treedb-repo-mcp</code> (187 files) and <code>snissn/gomap</code> (13,346 files), plus strict no-swap cgroup v2 <code>4 GiB</code> Laptop and <code>24 GiB</code> Workstation survival runs on <code>kubernetes/kubernetes</code> (32,101 files) and <code>torvalds/linux</code> (97,390 files).</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>5-Way Head-to-Head (<code>--iters 15</code>)</th>
              <th class="num">TreeDB v0.9.0 (Warm RPC / C CLI)</th>
              <th class="num">CodeGraph v1.6.7</th>
              <th class="num">CodeDB v0.2.5864</th>
              <th class="num">XERJ v1.0.0-rc.105 (HTTP)</th>
              <th class="num"><code>codebase-memory-mcp</code> v0.12.1 (MCP RPC)</th>
              <th>Key Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>gomap</code> (13,346 files) — Cold Index &amp; Peak RAM</td>
              <td class="num"><strong>26.46 s</strong> · <strong>1,106.8 MiB</strong></td>
              <td class="num">77.51 s · 4,437.5 MiB</td>
              <td class="num"><strong>5.33 s</strong> · 2,279.4 MiB</td>
              <td class="num">437.17 s · 7,247.2 MiB</td>
              <td class="num">57.24 s · 8,076.5 MiB *(cg)*</td>
              <td><strong>#1 lowest RAM</strong> (<strong>2.06×</strong> &lt; CodeDB, <strong>4.01×</strong> &lt; CodeGraph, <strong>7.30×</strong> &lt; <code>codebase-memory-mcp</code>)</td>
            </tr>
            <tr>
              <td><code>gomap</code> (13,346 files) — Index Disk (<code>du</code>)</td>
              <td class="num"><strong>331.73 MiB</strong></td>
              <td class="num">736.39 MiB</td>
              <td class="num">705.58 MiB</td>
              <td class="num">1,395.60 MiB</td>
              <td class="num">3,012.27 MiB (2.94 GiB)</td>
              <td><strong>#1 smallest disk</strong> (<strong>2.13×–4.21×</strong> smaller; <strong>9.08×</strong> &lt; <code>codebase-memory-mcp</code>)</td>
            </tr>
            <tr>
              <td><code>gomap</code> (13,346 files) — Symbol &amp; Callers (p50)</td>
              <td class="num"><strong>0.48 ms</strong> / <strong>0.40 ms</strong> (C CLI: 3.56 / 3.22 ms)</td>
              <td class="num">130.51 ms · 116.70 ms</td>
              <td class="num">0.94 ms* · 1.00 ms*</td>
              <td class="num">3.30 ms · N/A</td>
              <td class="num">85.50 ms · 11.28 ms</td>
              <td><strong>#1 fastest warm</strong> (<strong>1.96×–2.50×</strong> &lt; CodeDB, <strong>28×–178×</strong> &lt; <code>codebase-memory-mcp</code>)</td>
            </tr>
            <tr>
              <td><code>gomap</code> (13,346 files) — Call Path, Impact &amp; Phrase (p50)</td>
              <td class="num">4.72 ms · 7.28 ms · 25.48 ms</td>
              <td class="num">1,379.49 ms · 150.52 ms · 80.75 ms</td>
              <td class="num"><strong>1.13 ms*</strong> · <strong>1.21 ms*</strong> · <strong>0.90 ms*</strong></td>
              <td class="num">N/A · N/A · 6.39 ms</td>
              <td class="num">638.43 ms · 11.24 ms · 426.46 ms</td>
              <td><strong>135× faster</strong> call path &amp; <strong>16.7× faster</strong> phrase than <code>codebase-memory-mcp</code></td>
            </tr>
            <tr>
              <td><code>treedb-repo-mcp</code> (187 files) — Index, Disk, RAM &amp; Queries</td>
              <td class="num">0.91 s · 12.01 MiB · 196.6 MiB · <strong>0.13–2.62 ms</strong></td>
              <td class="num">3.09 s · 18.77 MiB · 568.8 MiB · 93.4–254.9 ms</td>
              <td class="num"><strong>0.20 s</strong> · 11.97 MiB · <strong>82.5 MiB</strong> · 1.02–1.18 ms*</td>
              <td class="num">6.44 s · <strong>6.58 MiB</strong> · 556.0 MiB · 0.36–1.60 ms</td>
              <td class="num">2.82 s · 25.47 MiB · 385.2 MiB · 11.0–22.8 ms</td>
              <td><strong>#1 warm symbol/callers/impact</strong> (<code>0.13–0.28 ms</code>); <strong>3.09× faster</strong> index than <code>codebase-memory-mcp</code></td>
            </tr>
            <tr>
              <td><strong>Unindexed Feature-Branch Freshness</strong></td>
              <td class="num"><strong>PASS (9.23 / 23.62 ms 1st, 3.02 / 8.33 ms cached, drift=false)</strong></td>
              <td class="num">FAIL (stale)</td>
              <td class="num">FAIL (stale)</td>
              <td class="num">FAIL (no git overlay)</td>
              <td class="num">FAIL (stale)</td>
              <td><strong>Only TreeDB</strong> proves <code>drift: false</code> on unindexed branches via <code>ref=HEAD</code></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="table-wrap" style="margin-top:1.5rem;">
        <table class="data-table">
          <thead>
            <tr>
              <th>2-Tier No-Swap Survival (<code>MemorySwapMax=0</code>)</th>
              <th class="num">TreeDB v0.9.0 (Pure Native)</th>
              <th class="num">CodeGraph v1.6.7</th>
              <th class="num">CodeDB v0.2.5864</th>
              <th class="num">XERJ v1.0.0-rc.105</th>
              <th class="num"><code>codebase-memory-mcp</code> v0.12.1</th>
              <th>Key Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong><code>4 GiB</code> Cap — <code>kubernetes</code> (32,101 files)</strong></td>
              <td class="num"><strong>SURVIVED</strong> · 74.30 s · <strong>1,743.8 MiB</strong> cg · <strong>366.2 MiB</strong> disk</td>
              <td class="num"><strong>OOM (rc=137)</strong> · 4,096 MiB</td>
              <td class="num"><strong>OOM (rc=137)</strong> · 4,096 MiB</td>
              <td class="num"><strong>FAILED (rc=3)</strong> · 4,096 MiB</td>
              <td class="num">SURVIVED · <strong>39.36 s</strong> · 3,191.6 MiB cg · 1,160.0 MiB disk</td>
              <td>TreeDB uses <strong>1.83× less RAM</strong>, <strong>3.17× less disk</strong> &amp; <strong>114×–677× faster</strong> AST queries than <code>codebase-memory-mcp</code></td>
            </tr>
            <tr>
              <td><strong><code>4 GiB</code> Cap — <code>torvalds/linux</code> (97,390 files)</strong></td>
              <td class="num"><strong>SURVIVED</strong> · 895.31 s · <strong>3,586.0 MiB</strong> anon · <strong>2,433.2 MiB</strong> disk</td>
              <td class="num"><strong>OOM (rc=137)</strong> · 4,096 MiB</td>
              <td class="num"><strong>OOM (rc=137)</strong> · 4,096 MiB</td>
              <td class="num"><strong>OOM (rc=-9)</strong> · 4,096 MiB</td>
              <td class="num"><strong>OOM (rc=1, 9.71 s)</strong> · 4,096 MiB</td>
              <td><strong>Only TreeDB of all 5 survives 97.4k files in 4 GiB</strong>; warm AST RPC <code>0.12–0.26 ms</code></td>
            </tr>
            <tr>
              <td><strong><code>24 GiB</code> Cap — <code>kubernetes</code> (32,101 files)</strong></td>
              <td class="num"><strong>SURVIVED</strong> · 72.08 s · <strong>984.9 MiB</strong> anon · <strong>365.6 MiB</strong> disk · <strong>0.11–0.28 ms</strong> AST</td>
              <td class="num">SURVIVED · 90.39 s · 5,494.4 anon · 1,214.2 MiB disk</td>
              <td class="num">SURVIVED · <strong>11.03 s</strong> · 6,726.0 anon · 539.5 MiB disk</td>
              <td class="num"><strong>FAILED (rc=3)</strong> · 6,779.5 cg</td>
              <td class="num">SURVIVED · 39.34 s · 2,877.2 anon · 1,160.8 MiB disk · 11.5–321 ms</td>
              <td><strong>2.92×–6.83× less private heap</strong> &amp; <strong>1.48×–3.32× smaller disk</strong> than every survivor</td>
            </tr>
            <tr>
              <td><strong><code>24 GiB</code> Cap — <code>torvalds/linux</code> (97,390 files)</strong></td>
              <td class="num"><strong>SURVIVED</strong> · 1,224.48 s · <strong>3,385.7 MiB</strong> anon · <strong>2,404.7 MiB</strong> disk · <strong>0.11–0.27 ms</strong> AST</td>
              <td class="num"><strong>TIMEOUT (&gt;1,800 s)</strong> · 17,874 cg</td>
              <td class="num">SURVIVED · <strong>105.47 s</strong> · 13,052.5 anon · 3,531.2 MiB disk · 5.0–13.5 ms</td>
              <td class="num"><strong>FAILED (rc=3)</strong> · 16,245.6 cg</td>
              <td class="num">SURVIVED · 646.39 s · 19,101.9 anon (23,324 cg) · 13,578 MiB (13.3 GiB) · 1,085–5,374 ms</td>
              <td><strong>5.64× less heap</strong>, <strong>5.65× smaller disk</strong> &amp; <strong>7,231×–38,386× faster</strong> symbol/callpath than <code>codebase-memory-mcp</code></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Caveats:</strong> *CodeDB's Zig cold indexer (<code>0.20–105.5 s</code>) and in-RAM phrase search (<code>0.90–5.0 ms</code>) remain fastest when the entire repo fits in RAM (<code>&gt;=14 GiB</code> for Linux), at the cost of OOM-killing under <code>4 GiB</code> and returning stale branch results. <code>codebase-memory-mcp v0.12.1</code> supports 66 languages and fast <code>4 GiB</code> Kubernetes indexing (<code>39.36 s</code>), before OOM-killing in <code>9.71 s</code> on <code>4 GiB</code> Linux and requiring <code>23.3 GiB</code> cgroup peak / <code>13.26 GiB</code> disk on <code>24 GiB</code> Linux. Full scorecards: <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/vs-codegraph-codedb" target="_blank" rel="noopener">benchmarks/vs-codegraph-codedb</a> &amp; <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/laptop-survival" target="_blank" rel="noopener">benchmarks/laptop-survival</a>.</p>
    </section>

    <section class="section section--tight" data-suite="xerj">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 03 · Bare-Metal NVMe Comparison</span>
        <h2 class="section-title" style="font-size:1.55rem;">Head-to-Head vs. XERJ</h2>
        <p class="suite-meta">treedb-repo-mcp (WAL-Durable) vs. xerj v1.0.0-rc.105</p>
        <p class="section-sub">Both engines tested on identical bare-metal NVMe hardware; hybrid runs share the exact same local GPU <code>BAAI/bge-m3</code> server.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Benchmark Suite</th>
              <th>Corpus</th>
              <th>TreeDB (command_wal_durable)</th>
              <th>XERJ v1.0.0-rc.105</th>
              <th>Key Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Exact Phrase &amp; Rust Code</td>
              <td>537 <code>.rs</code> files (21.4 MiB), 300 queries</td>
              <td>5.21 s · 0.9808 MRR@10 · 2.7 ms p50 · 204 MiB RSS</td>
              <td>5.43 s · 0.6023 MRR@10 · 167 ms p50 · 5.21 GiB RSS</td>
              <td><strong>62× faster cold p50</strong>, 26× less RSS, +63% phrase MRR@10</td>
            </tr>
            <tr>
              <td>Perf-Gate &amp; 120s Idle</td>
              <td>100.4 MiB code + markdown</td>
              <td>30.2 s · 133.6 MiB disk · 8.4 ms · 47 MiB idle RSS</td>
              <td>53.2 s · 192.9 MiB disk · 34.0 ms · 346 MiB idle RSS</td>
              <td><strong>1.76× faster ingest</strong>, 7.3× less idle RSS, -31% disk</td>
            </tr>
            <tr>
              <td>BEIR Public Retrieval</td>
              <td>NFCorpus, SciFact, FiQA-2018 (57.6k)</td>
              <td>6/6 nDCG@10 wins · FiQA 65.1 ms hybrid p50</td>
              <td>0/6 nDCG@10 wins · FiQA 1,588 ms hybrid p50</td>
              <td><strong>6-for-6 Lexical + Hybrid sweep</strong>, 24.4× faster FiQA hybrid</td>
            </tr>
            <tr>
              <td>Linux Kernel v6.12</td>
              <td>Featherweight (7.1 MiB) &amp; Welterweight (182.6 MiB)</td>
              <td>1.78 s / 57.98 s lex · 2.3 ms / 25.4 ms phrase</td>
              <td>5.96 s / 81.30 s lex · 454 ms / 12.2 s phrase</td>
              <td><strong>200×–479× faster exact phrase</strong>; XERJ hybrid DNF @ 6–8 GiB cap</td>
            </tr>
            <tr>
              <td>Home Turf (Repo + GitHub)</td>
              <td>1.06 GiB repo + 500 issues/PRs (2,274 comments)</td>
              <td>37.9 s · 181.5 MiB · 153 MiB RSS · 0% bot leaks</td>
              <td>234.6 s · 871.4 MiB · 2.73 GiB RSS · 20.8% bot leaks</td>
              <td><strong>6.19× faster ingest</strong>, 18.3× less RSS, native bot filtering</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Honest caveats &amp; XERJ strengths:</strong> XERJ ingests small lexical-only BEIR JSONL corpora faster (1.1–2.8 s vs. 2.3–23.0 s), produces smaller lexical-only BEIR/CSV/JSONL indexes, and leads warm cached single-index BM25 QPS at 183 MiB. Full scorecards: <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/vs-xerj" target="_blank" rel="noopener">benchmarks/vs-xerj</a>.</p>
    </section>

    <div id="json-analytics" data-suite="clickhouse">
    <section class="section section--tight" id="json-analytics-1000m">
      <div class="section-head">
        <span class="eyebrow">Suite 04 · 1,000M (1 Billion Row) JSON Analytics</span>
        <h2 class="section-title" style="font-size:1.55rem;">1B Row Bluesky JSON Analytics vs. ClickHouse 26.12</h2>
        <p class="suite-meta">1,000 × <code>.json.gz</code> (125 GiB compressed) · AWS EC2 <code>m6i.8xlarge</code> (32 vCPU, 128 GiB RAM, 600 GiB gp3)</p>
        <p class="section-sub">Same-host comparison of TreeDB Lossless Column Store (durable, MinLZ, <code>snissn/gomap@a62c87de</code>) versus official ClickHouse <code>server</code> <code>26.12.1.1997</code> (ZSTD). TreeDB loads <strong>7.03× faster</strong>, uses <strong>1.90× less disk</strong> (<strong>1.96×</strong> ZSTD compacted), and beats ClickHouse on all <strong>5 of 5</strong> JSONBench queries both warm and cold in both automatic rollup mode (up to <strong>7,946×</strong> warm / <strong>270×</strong> cold; up to <strong>2,554×</strong> cold after ZSTD compaction) and strict no-rollup pure-scan mode with bit-exact SHA-256 parity.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table ch-bench-table ch-ingest-table table--no-sticky-col">
          <colgroup>
            <col class="ch-col-query" />
            <col class="ch-col-cache" />
            <col class="ch-col-ch" />
            <col class="ch-col-tdb-auto" />
            <col class="ch-col-tdb-pure" />
            <col class="ch-col-ratio-auto" />
            <col class="ch-col-ratio-pure" />
          </colgroup>
          <thead>
            <tr>
              <th>Load &amp; Storage</th>
              <th class="num" colspan="2">ClickHouse</th>
              <th class="ch-group-th" colspan="2">TreeDB</th>
              <th class="ch-group-th" colspan="2">Ratio</th>
            </tr>
          </thead>
          <tbody class="ch-query-group">
            <tr class="ch-row--single ch-row--load-parallel">
              <td class="ch-query-cell">
                <div class="ch-query-head">
                  <span class="ch-query-title">Load Time</span>
                </div>
                <pre class="ch-sql"><code><span class="ch-sql-kw">COPY</span> bluesky <span class="ch-sql-kw">FROM</span> '/data/bluesky/*.json.gz'
<span class="ch-sql-kw">WITH</span> (<span class="ch-sql-kw">FORMAT</span> json);</code></pre>
              </td>
              <td class="num" colspan="2"><strong>1h 53m 49s</strong></td>
              <td class="ch-group-val" colspan="2"><strong>16m 11s</strong></td>
              <td class="ch-group-val ch-outcome-col" colspan="2"><strong>7.03× faster</strong></td>
            </tr>
          </tbody>
          <tbody class="ch-query-group">
            <tr class="ch-row--single">
              <td class="ch-query-cell">
                <div class="ch-query-head" style="margin-bottom:0;">
                  <span class="ch-query-title">Durable Disk Footprint</span>
                </div>
              </td>
              <td class="num" colspan="2"><strong>185.79 GiB</strong></td>
              <td class="ch-group-val" colspan="2"><strong>97.94 GiB</strong></td>
              <td class="ch-group-val ch-outcome-col" colspan="2"><strong>1.90× smaller</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="table-wrap" style="margin-top:1.35rem;">
        <table class="data-table ch-bench-table table--no-sticky-col">
          <colgroup>
            <col class="ch-col-query" />
            <col class="ch-col-cache" />
            <col class="ch-col-ch" />
            <col class="ch-col-tdb-auto" />
            <col class="ch-col-tdb-pure" />
            <col class="ch-col-ratio-auto" />
            <col class="ch-col-ratio-pure" />
          </colgroup>
          <thead>
            <tr class="ch-thead-group">
              <th rowspan="2"><span class="ch-query-th-inner"><span>Query</span><button class="ch-sql-toggle-all" type="button" data-sql-toggle-all aria-expanded="false">Expand SQL</button></span></th>
              <th class="ch-cache-col" rowspan="2">Cache</th>
              <th class="num" rowspan="2">ClickHouse</th>
              <th class="ch-group-th" colspan="2">TreeDB</th>
              <th class="ch-group-th" colspan="2">Ratio</th>
            </tr>
            <tr class="ch-thead-sub">
              <th class="num ch-sub-th ch-sub-th--first">Auto</th>
              <th class="num ch-sub-th">JSONBench*</th>
              <th class="num ch-sub-th ch-sub-th--first">Auto</th>
              <th class="num ch-sub-th">JSONBench*</th>
            </tr>
          </thead>
          <tbody class="ch-query-group">
            <tr class="ch-row--warm">
              <td class="ch-query-cell" rowspan="2">
                <div class="ch-query-head">
                  <span class="ch-query-tag">Q1</span>
                  <span class="ch-query-title">Event Volume Breakdown</span>
                </div>
                <pre class="ch-sql ch-sql--compact"><code><span class="ch-sql-kw">SELECT</span> data.commit.collection <span class="ch-sql-kw">AS</span> event, COUNT(*) <span class="ch-sql-kw">AS</span> count
<span class="ch-sql-kw">FROM</span> bluesky
<span class="ch-sql-kw">GROUP BY</span> event <span class="ch-sql-kw">ORDER BY</span> count <span class="ch-sql-kw">DESC</span>;</code></pre>
              </td>
              <td class="ch-cache-col"><span class="ch-mode-label">Warm</span></td>
              <td class="num"><strong>173 ms</strong></td>
              <td class="num ch-sub-cell--first"><strong>0.079 ms</strong></td>
              <td class="num ch-sub-cell--pure"><strong>44.0 ms</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--first"><strong>2,190×</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--pure"><strong>3.93×</strong></td>
            </tr>
            <tr class="ch-row--cold">
              <td class="ch-cache-col"><span class="ch-mode-label">Cold</span></td>
              <td class="num"><strong>225 ms</strong></td>
              <td class="num ch-sub-cell--first"><strong>28.3 ms</strong></td>
              <td class="num ch-sub-cell--pure"><strong>82.8 ms</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--first"><strong>7.94×</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--pure"><strong>2.72×</strong></td>
            </tr>
          </tbody>
          <tbody class="ch-query-group">
            <tr class="ch-row--warm">
              <td class="ch-query-cell" rowspan="2" data-sql-expandable data-sql-expanded="false">
                <div class="ch-query-head">
                  <span class="ch-query-tag">Q2</span>
                  <span class="ch-query-title">Filtered Unique-Author Reach</span>
                  <button class="ch-sql-collapse" type="button" data-sql-toggle aria-expanded="false" hidden>Collapse</button>
                </div>
                <pre class="ch-sql ch-sql--compact"><code><span class="ch-sql-kw">SELECT</span> data.commit.collection <span class="ch-sql-kw">AS</span> event, COUNT(*), <button class="ch-sql-ellipsis" type="button" data-sql-toggle aria-expanded="false" title="Expand full SQL">…</button>
<span class="ch-sql-kw">FROM</span> bluesky <span class="ch-sql-kw">WHERE</span> data.kind = 'commit' <span class="ch-sql-kw">AND</span> <button class="ch-sql-ellipsis" type="button" data-sql-toggle aria-expanded="false" title="Expand full SQL">…</button>
<span class="ch-sql-kw">GROUP BY</span> event <span class="ch-sql-kw">ORDER BY</span> count <span class="ch-sql-kw">DESC</span>;</code></pre>
                <pre class="ch-sql ch-sql--full" hidden><code><span class="ch-sql-kw">SELECT</span> data.commit.collection <span class="ch-sql-kw">AS</span> event, COUNT(*) <span class="ch-sql-kw">AS</span> count,
       COUNT(<span class="ch-sql-kw">DISTINCT</span> data.did) <span class="ch-sql-kw">AS</span> users
<span class="ch-sql-kw">FROM</span> bluesky
<span class="ch-sql-kw">WHERE</span> data.kind = 'commit' <span class="ch-sql-kw">AND</span> data.commit.operation = 'create'
<span class="ch-sql-kw">GROUP BY</span> event <span class="ch-sql-kw">ORDER BY</span> count <span class="ch-sql-kw">DESC</span>;</code></pre>
              </td>
              <td class="ch-cache-col"><span class="ch-mode-label">Warm</span></td>
              <td class="num"><strong>2,985 ms</strong></td>
              <td class="num ch-sub-cell--first"><strong>571.3 ms</strong></td>
              <td class="num ch-sub-cell--pure"><strong>574.2 ms</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--first"><strong>5.23×</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--pure"><strong>5.20×</strong></td>
            </tr>
            <tr class="ch-row--cold">
              <td class="ch-cache-col"><span class="ch-mode-label">Cold</span></td>
              <td class="num"><strong>3,316 ms</strong></td>
              <td class="num ch-sub-cell--first"><strong>659.2 ms</strong></td>
              <td class="num ch-sub-cell--pure"><strong>604.4 ms</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--first"><strong>5.03×</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--pure"><strong>5.49×</strong></td>
            </tr>
          </tbody>
          <tbody class="ch-query-group">
            <tr class="ch-row--warm">
              <td class="ch-query-cell" rowspan="2" data-sql-expandable data-sql-expanded="false">
                <div class="ch-query-head">
                  <span class="ch-query-tag">Q3</span>
                  <span class="ch-query-title">Hourly Feed Engagement Histogram</span>
                  <button class="ch-sql-collapse" type="button" data-sql-toggle aria-expanded="false" hidden>Collapse</button>
                </div>
                <pre class="ch-sql ch-sql--compact"><code><span class="ch-sql-kw">SELECT</span> data.commit.collection <span class="ch-sql-kw">AS</span> event, <button class="ch-sql-ellipsis" type="button" data-sql-toggle aria-expanded="false" title="Expand full SQL">…</button>, COUNT(*)
<span class="ch-sql-kw">FROM</span> bluesky <span class="ch-sql-kw">WHERE</span> data.kind = 'commit' <span class="ch-sql-kw">AND</span> <button class="ch-sql-ellipsis" type="button" data-sql-toggle aria-expanded="false" title="Expand full SQL">…</button>
<span class="ch-sql-kw">GROUP BY</span> event, hour_of_day <span class="ch-sql-kw">ORDER BY</span> hour_of_day, event;</code></pre>
                <pre class="ch-sql ch-sql--full" hidden><code><span class="ch-sql-kw">SELECT</span> data.commit.collection <span class="ch-sql-kw">AS</span> event,
       toHour(fromUnixTimestamp64Micro(data.time_us)) <span class="ch-sql-kw">AS</span> hour_of_day,
       COUNT(*) <span class="ch-sql-kw">AS</span> count
<span class="ch-sql-kw">FROM</span> bluesky
<span class="ch-sql-kw">WHERE</span> data.kind = 'commit' <span class="ch-sql-kw">AND</span> data.commit.operation = 'create'
  <span class="ch-sql-kw">AND</span> data.commit.collection <span class="ch-sql-kw">IN</span> ('app.bsky.feed.post', 'app.bsky.feed.repost', 'app.bsky.feed.like')
<span class="ch-sql-kw">GROUP BY</span> event, hour_of_day <span class="ch-sql-kw">ORDER BY</span> hour_of_day, event;</code></pre>
              </td>
              <td class="ch-cache-col"><span class="ch-mode-label">Warm</span></td>
              <td class="num"><strong>1,033 ms</strong></td>
              <td class="num ch-sub-cell--first"><strong>0.130 ms</strong></td>
              <td class="num ch-sub-cell--pure"><strong>513.1 ms</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--first"><strong>7,946×</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--pure"><strong>2.01×</strong></td>
            </tr>
            <tr class="ch-row--cold">
              <td class="ch-cache-col"><span class="ch-mode-label">Cold</span></td>
              <td class="num"><strong>6,992 ms</strong></td>
              <td class="num ch-sub-cell--first"><strong>25.9 ms</strong></td>
              <td class="num ch-sub-cell--pure"><strong>555.6 ms</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--first"><strong>270×</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--pure"><strong>12.6×</strong></td>
            </tr>
          </tbody>
          <tbody class="ch-query-group">
            <tr class="ch-row--warm">
              <td class="ch-query-cell" rowspan="2" data-sql-expandable data-sql-expanded="false">
                <div class="ch-query-head">
                  <span class="ch-query-tag">Q4</span>
                  <span class="ch-query-title">Earliest Post per Author (Top 3)</span>
                  <button class="ch-sql-collapse" type="button" data-sql-toggle aria-expanded="false" hidden>Collapse</button>
                </div>
                <pre class="ch-sql ch-sql--compact"><code><span class="ch-sql-kw">SELECT</span> data.did <span class="ch-sql-kw">AS</span> user_id, MIN(<button class="ch-sql-ellipsis" type="button" data-sql-toggle aria-expanded="false" title="Expand full SQL">…</button>) <span class="ch-sql-kw">AS</span> first_post_ts
<span class="ch-sql-kw">FROM</span> bluesky <span class="ch-sql-kw">WHERE</span> data.kind = 'commit' <span class="ch-sql-kw">AND</span> <button class="ch-sql-ellipsis" type="button" data-sql-toggle aria-expanded="false" title="Expand full SQL">…</button>
<span class="ch-sql-kw">GROUP BY</span> user_id <span class="ch-sql-kw">ORDER BY</span> first_post_ts <span class="ch-sql-kw">ASC</span> <span class="ch-sql-kw">LIMIT</span> 3;</code></pre>
                <pre class="ch-sql ch-sql--full" hidden><code><span class="ch-sql-kw">SELECT</span> data.did <span class="ch-sql-kw">AS</span> user_id,
       MIN(fromUnixTimestamp64Micro(data.time_us)) <span class="ch-sql-kw">AS</span> first_post_ts
<span class="ch-sql-kw">FROM</span> bluesky
<span class="ch-sql-kw">WHERE</span> data.kind = 'commit' <span class="ch-sql-kw">AND</span> data.commit.operation = 'create'
  <span class="ch-sql-kw">AND</span> data.commit.collection = 'app.bsky.feed.post'
<span class="ch-sql-kw">GROUP BY</span> user_id <span class="ch-sql-kw">ORDER BY</span> first_post_ts <span class="ch-sql-kw">ASC</span> <span class="ch-sql-kw">LIMIT</span> 3;</code></pre>
              </td>
              <td class="ch-cache-col"><span class="ch-mode-label">Warm</span></td>
              <td class="num"><strong>383 ms</strong></td>
              <td class="num ch-sub-cell--first"><strong>4.48 ms</strong></td>
              <td class="num ch-sub-cell--pure"><strong>4.68 ms</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--first"><strong>85.4×</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--pure"><strong>81.9×</strong></td>
            </tr>
            <tr class="ch-row--cold">
              <td class="ch-cache-col"><span class="ch-mode-label">Cold</span></td>
              <td class="num"><strong>1,067 ms</strong></td>
              <td class="num ch-sub-cell--first"><strong>145.9 ms</strong></td>
              <td class="num ch-sub-cell--pure"><strong>45.7 ms</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--first"><strong>7.31×</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--pure"><strong>23.3×</strong></td>
            </tr>
          </tbody>
          <tbody class="ch-query-group">
            <tr class="ch-row--warm">
              <td class="ch-query-cell" rowspan="2" data-sql-expandable data-sql-expanded="false">
                <div class="ch-query-head">
                  <span class="ch-query-tag">Q5</span>
                  <span class="ch-query-title">Longest Author Activity Span (Top 3)</span>
                  <button class="ch-sql-collapse" type="button" data-sql-toggle aria-expanded="false" hidden>Collapse</button>
                </div>
                <pre class="ch-sql ch-sql--compact"><code><span class="ch-sql-kw">SELECT</span> data.did <span class="ch-sql-kw">AS</span> user_id, date_diff(<button class="ch-sql-ellipsis" type="button" data-sql-toggle aria-expanded="false" title="Expand full SQL">…</button>) <span class="ch-sql-kw">AS</span> activity_span
<span class="ch-sql-kw">FROM</span> bluesky <span class="ch-sql-kw">WHERE</span> data.kind = 'commit' <span class="ch-sql-kw">AND</span> <button class="ch-sql-ellipsis" type="button" data-sql-toggle aria-expanded="false" title="Expand full SQL">…</button>
<span class="ch-sql-kw">GROUP BY</span> user_id <span class="ch-sql-kw">ORDER BY</span> activity_span <span class="ch-sql-kw">DESC</span> <span class="ch-sql-kw">LIMIT</span> 3;</code></pre>
                <pre class="ch-sql ch-sql--full" hidden><code><span class="ch-sql-kw">SELECT</span> data.did <span class="ch-sql-kw">AS</span> user_id,
       date_diff('milliseconds', MIN(fromUnixTimestamp64Micro(data.time_us)),
                 MAX(fromUnixTimestamp64Micro(data.time_us))) <span class="ch-sql-kw">AS</span> activity_span
<span class="ch-sql-kw">FROM</span> bluesky
<span class="ch-sql-kw">WHERE</span> data.kind = 'commit' <span class="ch-sql-kw">AND</span> data.commit.operation = 'create'
  <span class="ch-sql-kw">AND</span> data.commit.collection = 'app.bsky.feed.post'
<span class="ch-sql-kw">GROUP BY</span> user_id <span class="ch-sql-kw">ORDER BY</span> activity_span <span class="ch-sql-kw">DESC</span> <span class="ch-sql-kw">LIMIT</span> 3;</code></pre>
              </td>
              <td class="ch-cache-col"><span class="ch-mode-label">Warm</span></td>
              <td class="num"><strong>562 ms</strong></td>
              <td class="num ch-sub-cell--first"><strong>333.7 ms</strong></td>
              <td class="num ch-sub-cell--pure"><strong>324.0 ms</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--first"><strong>1.68×</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--pure"><strong>1.73×</strong></td>
            </tr>
            <tr class="ch-row--cold">
              <td class="ch-cache-col"><span class="ch-mode-label">Cold</span></td>
              <td class="num"><strong>795 ms</strong></td>
              <td class="num ch-sub-cell--first"><strong>443.2 ms</strong></td>
              <td class="num ch-sub-cell--pure"><strong>384.6 ms</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--first"><strong>1.79×</strong></td>
              <td class="num ch-outcome-col ch-sub-cell--pure"><strong>2.07×</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>* Auto vs. JSONBench Compliant:</strong> Under <strong>TreeDB</strong> and <strong>Ratio</strong>, <strong>Auto</strong> (<code>auto_aggregate_metadata</code>) sits beside <strong>JSONBench*</strong> pure column scan (<code>no_aggregate_metadata</code>) with matching <code>ClickHouse / TreeDB</code> ratios. Out of the box, TreeDB automatically maintains compact per-part rollup summaries and consolidates them into a single generation-level metadata record (<code>1,834 B</code> on 1B rows, zero materialized views to configure, 100% snapshot-consistent) that accelerates supported <code>GROUP BY</code> queries (<code>q1</code>, <code>q3</code>) down to sub-millisecond warm and tens-of-ms cold with 5/5 bit-exact SHA-256 parity. Because official JSONBench rules disallow pre-aggregated rollups, <strong>JSONBench*</strong> disables them for a strict pure column scan — still beating ClickHouse on all <strong>5 of 5</strong> queries warm and cold.</p>
      <p class="note-line"><strong>Optional ZSTD Storage Compaction (94.80 GiB, 1.96× smaller):</strong> Running offline ZSTD compaction (<code>ColumnStoreCompact</code> merging 5,192 parts → 518 × 2M-row ZSTD parts + <code>ValueLogRewriteOnline(ZSTD)</code> + GC) completes in <strong>34m 15s</strong> (<code>2,054.6 s</code>) and trims WAL-excluded disk from <strong>97.94 GiB</strong> → <strong>94.80 GiB</strong> (<code>101.8 B/row</code>). Fewer merged parts cut true OS-cold (<code>drop_caches=3</code>) latency even further: <code>q1</code> <strong>3.34 ms</strong> auto / <strong>53.4 ms</strong> pure (<strong>67.4× / 4.22×</strong>), <code>q2</code> <strong>771.6 ms / 758.1 ms</strong> (<strong>4.30× / 4.37×</strong>), <code>q3</code> <strong>2.74 ms / 538.4 ms</strong> (<strong>2,554× / 13.0×</strong>), <code>q4</code> <strong>9.99 ms / 16.3 ms</strong> (<strong>107× / 65.5×</strong>), and <code>q5</code> <strong>362.7 ms / 384.8 ms</strong> (<strong>2.19× / 2.07×</strong>); warm auto/pure stays at <code>q1</code> <code>0.085 / 43.1 ms</code>, <code>q2</code> <code>743.6 / 740.7 ms</code>, <code>q3</code> <code>0.129 / 520.8 ms</code>, <code>q4</code> <code>4.71 / 4.98 ms</code>, <code>q5</code> <code>346.8 / 346.5 ms</code> (5/5 exact SHA-256 parity).</p>
      <p class="note-line"><strong>Methodology:</strong> Both systems ran on the same AWS EC2 <code>m6i.8xlarge</code> host (32 vCPU, 128 GiB RAM, 600 GiB gp3 EBS) against the 1,000-file Bluesky corpus (<code>125 GiB</code> compressed; TreeDB <code>999,999,245</code> rows vs. ClickHouse <code>999,999,258</code> rows). Load Time uses parallel multi-file <code>COPY FROM '&lt;glob&gt;'</code> / <code>Collection.IngestFiles</code> (<code>1,029,638 rows/s</code> with full durable Command WAL at <code>snissn/gomap@a62c87de</code>, <code>1.36 s</code> clean reopen, <code>10.6 s</code> consolidated rollup publish; single-stream durable load is <code>1h 40m 36s</code> / <code>165,679 rows/s</code> vs. ClickHouse <code>1h 53m 49s</code> / <code>146,435 rows/s</code>). Cold runs flush Linux page cache (<code>drop_caches=3</code>) before each query. Durable Disk Footprint is WAL-excluded (MinLZ lossless JSON + ZSTD-blocked typed columns). Harness &amp; scripts: <a class="link-action" href="https://github.com/snissn/JSONBench/tree/main/treedb" target="_blank" rel="noopener">snissn/JSONBench/treedb</a>.</p>
      <p class="note-line"><strong>100M ClickBench <code>hits</code> SQL Milestone (43 / 43 PASS):</strong> On the same AWS EC2 <code>m6i.8xlarge</code> class hardware (<code>snissn/gomap@4d037d86b</code>, PRs <code>#7075</code>/<code>#7077</code>/<code>#7114</code>, pure Go <code>CGO_ENABLED=0</code>), TreeDB's embedded hybrid columnar SQL engine passes all <strong>43 / 43</strong> official ClickBench queries on <code>99,997,497</code> 105-column rows in <strong>370.27 s</strong> best-of-3 sum (<strong>386.03 s</strong> median, <strong>3.672 s</strong> geomean, <strong>14/43 &lt; 2 s</strong>, <strong>27/43 &lt; 5 s</strong>, <strong>13.57 s</strong> clean reopen, <strong>51.98 GiB</strong> post-load / <strong>63.95 GiB</strong> post-compaction WAL-excluded disk). <a class="link-action" href="/clickbench">View full 100M ClickBench 43/43 scorecard &amp; caveats →</a></p>
    </section>
    </div>

    <section class="section section--tight" id="postgres-fdw" data-suite="postgres">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 05 · PostgreSQL 17 Foreign Data Wrapper (2.0 GiB Heavy Corpus)</span>
        <h2 class="section-title" style="font-size:1.55rem;">TreeDB Pooled FDW vs. PostgreSQL 17.5 Heap</h2>
        <p class="suite-meta">500,000 × 4 KiB Incompressible Payloads (2.0 GiB Raw, 50 Buckets × 10,000 Rows) · Shared Native-Wire Owner over <code>AF_UNIX</code> · <code>fsync=on</code> / <code>ProfileCommandWALDurable</code></p>
        <p class="section-sub">Measured on bare-metal Linux NVMe (Intel i5-11400F, <code>GOMAXPROCS=4</code>, PostgreSQL 17.5, Go 1.26.3, <code>snissn/gomap@14f005079</code> &amp; <code>e4d2770f9</code>). Kernel <code>strace -f</code> verified apples-to-apples commit durability: <code>1.05 fdatasync/commit</code> for TreeDB (<code>CommitSync()</code> in <code>XACT_EVENT_PRE_COMMIT</code>, <code>0</code> syncs on reads) vs. <code>1.00 fdatasync/commit</code> for PostgreSQL 17.5 Heap (<code>fsync=on</code>, <code>synchronous_commit=on</code>, <code>full_page_writes=on</code>).</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th><code>GROUP BY</code> Pushdown &amp; Ingest (500k × 4 KiB Incompressible)</th>
              <th class="num">TreeDB FDW (Pushdown)</th>
              <th class="num">PostgreSQL 17.5 Heap</th>
              <th class="num">TreeDB Pre-Pushdown</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Bulk Ingest (<code>COPY</code>, 500k × 4 KiB synced)</strong></td>
              <td class="num"><strong>29,285 rows/s</strong> (17.1 s)</td>
              <td class="num">18,773 rows/s (26.6 s)</td>
              <td class="num">—</td>
              <td><strong>1.56× faster</strong> durable ingest</td>
            </tr>
            <tr>
              <td><strong>On-Disk Footprint (2.0 GiB raw random bytes)</strong></td>
              <td class="num"><strong>2.02 GiB</strong> (2,168.9 MB)</td>
              <td class="num">2.63 GiB rel+TOAST+idx<br />(3.63 GiB incl. <code>pg_wal</code>)</td>
              <td class="num">—</td>
              <td><strong>23% smaller</strong> table/index (<strong>44% smaller</strong> incl. WAL)</td>
            </tr>
            <tr>
              <td><strong>Settled 1c · <code>GROUP BY bucket</code></strong><br /><code>SELECT bucket, count(*), sum(id) ... GROUP BY bucket</code></td>
              <td class="num"><strong>15.30 ms</strong> (52.85 QPS)</td>
              <td class="num">39.83 ms (20.59 QPS)</td>
              <td class="num">146.01 ms (5.57 QPS)</td>
              <td><strong>2.60× faster</strong> vs. PG Heap · <strong>9.5×</strong> vs. pre-pushdown</td>
            </tr>
            <tr>
              <td><strong>Settled 1c · <code>GROUP BY bucket ORDER BY bucket</code></strong><br />Sort-eliminated via ascending <code>bucket</code> <code>pathkeys</code></td>
              <td class="num"><strong>14.57 ms</strong> (54.24 QPS)</td>
              <td class="num">39.94 ms (20.50 QPS)</td>
              <td class="num">160.60 ms (5.17 QPS)</td>
              <td><strong>2.74× faster</strong> vs. PG Heap · <strong>11.0×</strong> vs. pre-pushdown</td>
            </tr>
            <tr>
              <td><strong>Settled 4c · <code>GROUP BY bucket</code> / <code>ORDER BY bucket</code></strong><br />Sharded 16-stripe <code>cowReadGate</code> + <code>ForEachKey</code></td>
              <td class="num"><strong>50.26 ms</strong> / <strong>57.26 ms</strong><br />(57.99 / 52.20 QPS)</td>
              <td class="num">72.13 ms / 87.40 ms<br />(38.52 / 34.45 QPS)</td>
              <td class="num">~531 ms (4c)</td>
              <td><strong>1.44×–1.53× faster</strong> vs. PG Heap (zero 4c oversubscription)</td>
            </tr>
            <tr>
              <td><strong>Unsettled 1c · <code>GROUP BY bucket</code> / <code>ORDER BY bucket</code></strong><br />Immediately after 2.0 GiB <code>COPY</code> (active memtable)</td>
              <td class="num"><strong>26.06 ms</strong> / <strong>13.52 ms</strong><br />(30.99 / 58.05 QPS)</td>
              <td class="num">38.17 ms / 33.65 ms<br />(21.59 / 23.87 QPS)</td>
              <td class="num">181.97 ms / 147.89 ms</td>
              <td><strong>1.46×–2.49× faster</strong> vs. PG Heap · <strong>7.0×–10.9×</strong> vs. pre-pushdown</td>
            </tr>
            <tr>
              <td><strong>Unsettled 4c · <code>GROUP BY bucket</code> / <code>ORDER BY bucket</code></strong><br />4 concurrent PostgreSQL clients on unsettled DB</td>
              <td class="num"><strong>40.81 ms</strong> / <strong>44.73 ms</strong><br />(71.44 / 65.79 QPS)</td>
              <td class="num">71.87 ms / 73.63 ms<br />(40.60 / 37.74 QPS)</td>
              <td class="num">~526 ms (4c)</td>
              <td><strong>1.65×–1.76× faster</strong> vs. PG Heap</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="table-wrap" style="margin-top:1.5rem;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Heavy 2.0 GiB Operational OLTP &amp; Range Scans (Same Corpus)</th>
              <th class="num">TreeDB FDW (1c / 4c)</th>
              <th class="num">PostgreSQL 17.5 Heap (1c / 4c)</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Synced Indexed Update (500 × 4 KiB + 500 bucket moves)</strong><br />Unsettled (active write buffer) · 4c disjoint concurrent writers</td>
              <td class="num"><strong>21.1 ms</strong> (1c) · <strong>47.8 ms</strong> (4c, 20/20 ok)</td>
              <td class="num">37.2 ms (1c) · 52.6 ms (4c)</td>
              <td><strong>1.77× faster</strong> (1c) · <strong>1.10× faster</strong> (4c unsettled; settled 4c 50.2 vs. 47.3 ms parity)</td>
            </tr>
            <tr>
              <td><strong>Primary Range Scan (10,000 × 4 KiB = 40 MiB)</strong></td>
              <td class="num"><strong>92.8 ms</strong> (1c) · <strong>137.3–148.8 ms</strong> (4c)</td>
              <td class="num">114.9–142.2 ms (1c) · 158.1–185.1 ms (4c)</td>
              <td><strong>1.24×–1.53× faster</strong> (1c) · <strong>1.15×–1.24× faster</strong> (4c)</td>
            </tr>
            <tr>
              <td><strong>Scattered Secondary Index Range (10,000 × 4 KiB = 40 MiB)</strong></td>
              <td class="num"><strong>111.9–123.9 ms</strong> (1c) · <strong>178.3 ms</strong> (4c uns.)</td>
              <td class="num">155.1–179.5 ms (1c) · 188.6 ms (4c uns.)</td>
              <td><strong>1.39×–1.45× faster</strong> (1c) · <strong>1.06× faster</strong> (4c unsettled)</td>
            </tr>
            <tr>
              <td><strong>512-Key Random Point-Lookup Burst (4 KiB rows)</strong></td>
              <td class="num">66.0 ms (1c) · <strong>93.3 ms</strong> (4c uns.)</td>
              <td class="num"><strong>62.3–71.7 ms</strong> (1c) · 117.6 ms (4c uns.)</td>
              <td>1c parity vs. PG Heap · <strong>1.26× faster</strong> at 4c unsettled</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Honest caveats &amp; scope:</strong> <code>examples/postgres_fdw</code> (<code>treedb_ipc</code> PostgreSQL 17 extension + shared Go owner daemon) is an experimental prototype for the benchmark <code>(id bigint, bucket bigint, payload bytea)</code> table with full ACID RYW, pinned snapshots, optimistic conflict checks, and crash recovery. <code>GetForeignUpperPaths</code> aggregate pushdown handles <code>GROUP BY bucket</code> and ungrouped <code>COUNT</code>/<code>SUM</code>/<code>MIN</code>/<code>MAX</code> over <code>id</code>/<code>bucket</code> (including 128-bit exact <code>numeric</code> sums and automatic 2 MiB cursor pagination tested up to 250k distinct buckets) and fails closed to standard PostgreSQL execution for joins, <code>HAVING</code>, <code>DISTINCT</code>, <code>FILTER</code>, <code>GROUPING SETS</code>, or payload expressions. Memory: TreeDB runs one shared owner process across all PG backends (<code>578–839 MiB</code> RSS, of which <code>~512 MiB</code> is mmap'd sealed value-log page cache and <code>~90–120 MiB</code> is Go heap) vs. PostgreSQL's <code>128–256 MiB</code> <code>shared_buffers</code> plus <code>18–151 MiB</code>/backend. At 1c point bursts (<code>66.0</code> vs. <code>62.3 ms</code> settled PG) and 4c settled 500-row updates (<code>50.2</code> vs. <code>47.3 ms</code>), Unix-socket IPC puts TreeDB at parity with native PG Heap. Code &amp; harness: <a class="link-action" href="https://github.com/snissn/gomap/tree/main/examples/postgres_fdw" target="_blank" rel="noopener">snissn/gomap/examples/postgres_fdw</a> (<a class="link-action" href="https://github.com/snissn/gomap/pull/6117" target="_blank" rel="noopener">PR #6117</a> &amp; <a class="link-action" href="https://github.com/snissn/gomap/pull/6152" target="_blank" rel="noopener">PR #6152</a>).</p>

      <div class="section-head" id="postgres-table-engines" style="margin-top:2.25rem; margin-bottom:1.25rem;">
        <span class="eyebrow">Suite 05B · First-Class Table Engines (<code>row</code>, <code>column</code>, <code>hybrid</code>, <code>vector</code>)</span>
        <h3 class="section-title" style="font-size:1.35rem;">Multi-Engine HTAP Analytics, Filtered Vector ANN &amp; Typed Row Store vs. PostgreSQL 17</h3>
        <p class="suite-meta">Bare-Metal Linux NVMe (Intel i5-11400F, <code>GOMAXPROCS=4</code>, PostgreSQL 17.12, Go 1.26.3, <code>snissn/gomap@a8a57f19e</code>) · 100% SHA-256 Parity (Matrices 1 &amp; 2) · <code>recall@10 = 1.0000</code> (Matrix 3)</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Matrix 1 · 500,000 × 4 KiB Typed Row Store (Settled, Detoasted 40 MiB)</th>
              <th class="num">TreeDB <code>engine='row'</code></th>
              <th class="num">TreeDB Legacy <code>engine='kv'</code></th>
              <th class="num">PostgreSQL 17.12 Heap<br />(TOAST + B-tree)</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong><code>COPY 500k × 4 KiB</code> Ingest + Index Ready</strong></td>
              <td class="num"><strong>22.94 s</strong></td>
              <td class="num">22.90 s</td>
              <td class="num">35.54 s (35.36 s + 0.18 s IDX)</td>
              <td><strong>1.55× faster than PG</strong> · at parity with raw <code>kv</code></td>
            </tr>
            <tr>
              <td><strong>Durable Disk (WAL-excl, Settled)</strong></td>
              <td class="num"><strong>2,020.5 MiB</strong></td>
              <td class="num">2,008.3 MiB</td>
              <td class="num">2,683.9 MiB</td>
              <td><strong>-24.7% disk vs. PG</strong> (within 0.6% of raw KV)</td>
            </tr>
            <tr>
              <td><strong><code>GROUP BY bucket COUNT(*)</code> (1c / 4c Settled)</strong></td>
              <td class="num"><strong>10.25 ms</strong> / <strong>27.30 ms</strong></td>
              <td class="num">15.57 ms / 55.44 ms</td>
              <td class="num">33.62 ms / 68.27 ms</td>
              <td><strong>3.28× faster than PG</strong> (1c) · <strong>2.03× faster than KV</strong> (4c)</td>
            </tr>
            <tr>
              <td><strong>40 MiB PK Range Scan (10k × 4 KiB, 1c Settled)</strong></td>
              <td class="num"><strong>43.69 ms</strong></td>
              <td class="num">26.51 ms</td>
              <td class="num">59.61 ms</td>
              <td><strong>1.36× faster than PG</strong> (down from 69.1 ms Wave 0)</td>
            </tr>
            <tr>
              <td><strong>40 MiB Indexed Bucket Scan (10k × 4 KiB, 1c / 4c Settled)</strong></td>
              <td class="num"><strong>63.13 ms</strong> / <strong>105.25 ms</strong></td>
              <td class="num">62.93 ms / 99.81 ms</td>
              <td class="num">101.43 ms / 139.12 ms</td>
              <td><strong>1.61× faster than PG</strong> (1c) · matches raw KV</td>
            </tr>
            <tr>
              <td><strong>4 KiB Point Lookup p50 (1c / 4c Settled)</strong></td>
              <td class="num"><strong>0.086 ms</strong> / <strong>0.115 ms</strong> (p95 <strong>0.252 ms</strong>)</td>
              <td class="num">0.095 ms / 0.126 ms (p95 0.261 ms)</td>
              <td class="num">0.074 ms / 0.091 ms (p95 0.255 ms)</td>
              <td><strong>Beats raw KV</strong> on 1c &amp; 4c · <strong>beats PG on p95</strong> (zero-<code>TXN_END</code> autocommit RO)</td>
            </tr>
            <tr>
              <td><strong>Settled <code>UPDATE 500 × 4 KiB</code> (Payload-Only)</strong></td>
              <td class="num"><strong>17.99 ms</strong> (min 16.92 ms)</td>
              <td class="num">—</td>
              <td class="num">33.98 ms</td>
              <td><strong>1.89× faster than PG</strong> (exact <code>updated_mask</code> + single-snapshot <code>TemplateV1</code> batch)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="table-wrap" style="margin-top:1.5rem;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Matrix 2 · 1,000,000 Event / JSONB Analytics (Settled)</th>
              <th class="num">TreeDB <code>engine='hybrid'</code></th>
              <th class="num">TreeDB <code>engine='column'</code></th>
              <th class="num">PostgreSQL 17.5 Heap<br />(B-tree + GIN)</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Load + Index Ready (1M JSONB events)</strong></td>
              <td class="num"><strong>9.12 s</strong></td>
              <td class="num"><strong>7.75 s</strong></td>
              <td class="num">9.24 s (2.87 s COPY + 6.36 s IDX)</td>
              <td>Both engines beat PG ingest-to-queryable (<strong>1.19×</strong> column)</td>
            </tr>
            <tr>
              <td><strong>Durable Disk (WAL-excl) / Settled RSS</strong></td>
              <td class="num">310.0 MiB · <strong>24.1 MiB</strong></td>
              <td class="num"><strong>195.9 MiB</strong> · <strong>24.2 MiB</strong></td>
              <td class="num">252.2 MiB · 29.0 MiB</td>
              <td><code>column</code> <strong>-22.3% disk</strong> · flat ~24 MiB owner RSS</td>
            </tr>
            <tr>
              <td><strong><code>GROUP BY kind COUNT(*)</code> p50</strong></td>
              <td class="num"><strong>4.86 ms</strong></td>
              <td class="num"><strong>5.07 ms</strong></td>
              <td class="num">78.25 ms</td>
              <td><strong>16.1× faster</strong> (hybrid) · <strong>15.4× faster</strong> (column)</td>
            </tr>
            <tr>
              <td><strong><code>GROUP BY kind MAX(amount)</code> p50</strong></td>
              <td class="num"><strong>9.75 ms</strong></td>
              <td class="num"><strong>8.83 ms</strong></td>
              <td class="num">79.80 ms</td>
              <td><strong>8.2× faster</strong> (hybrid) · <strong>9.0× faster</strong> (column)</td>
            </tr>
            <tr>
              <td><strong><code>GROUP BY kind SUM(amount)</code> p50</strong></td>
              <td class="num"><strong>12.34 ms</strong></td>
              <td class="num"><strong>12.83 ms</strong></td>
              <td class="num">80.45 ms</td>
              <td><strong>6.5× faster</strong> (hybrid) · <strong>6.3× faster</strong> (column)</td>
            </tr>
            <tr>
              <td><strong><code>WHERE kind='click' GROUP BY bucket COUNT(*)</code> p50</strong></td>
              <td class="num"><strong>3.47 ms</strong></td>
              <td class="num"><strong>3.50 ms</strong></td>
              <td class="num">42.49 ms</td>
              <td><strong>12.2× faster</strong> (hybrid) · <strong>12.1× faster</strong> (column) · sorted granule zone pruning (unindexed!)</td>
            </tr>
            <tr>
              <td><strong>Phase 3 Wave 2 · <code>GROUP BY bucket</code> <code>SUM</code> / <code>MAX</code> / <code>MIN(amount)</code> (1M)</strong></td>
              <td class="num"><strong>7.15</strong> / <strong>4.88</strong> / <strong>3.87 ms</strong></td>
              <td class="num">—</td>
              <td class="num">168.01 / 161.42 / 145.20 ms</td>
              <td><strong>23.5× / 33.1× / 37.6× faster than PG</strong> (<code>4.05×–9.02×</code> vs pre-W2; filtered <code>COUNT(*)</code> <strong>2.13 ms</strong>, <strong>48.1× vs PG</strong>)</td>
            </tr>
            <tr>
              <td><strong>Full-JSONB <code>_id</code> Point Lookup (<code>n=500</code>) p50</strong></td>
              <td class="num"><strong>0.122 ms</strong> (W3 Go TD1D: <strong>0.0063 ms/op</strong>)</td>
              <td class="num">N/A (pure columnar)</td>
              <td class="num">0.072 ms</td>
              <td><strong>3.29× faster</strong> Go <code>TD1D</code> point materializer (<code>20.67 → 6.29 ms/1k</code>; E2E <strong>1.97× faster than PG</strong> under load)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="table-wrap" style="margin-top:1.5rem;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Matrix 3 · 50,000 × 128d Filtered Vector ANN (10 Categories, <code>k=10</code>)</th>
              <th class="num">TreeDB <code>engine='vector'</code></th>
              <th class="num">PostgreSQL 17.5 Heap<br />(Exact Brute-Force)</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Filtered ANN Latency (1c p50 / p95)</strong></td>
              <td class="num"><strong>0.80 ms</strong> / <strong>1.02 ms</strong></td>
              <td class="num">5.66 ms / 8.68 ms</td>
              <td><strong>7.08× faster p50</strong> · <strong>8.50× faster p95</strong> (<code>collection_vector_filtered_ann</code>)</td>
            </tr>
            <tr>
              <td><strong>Throughput 1c / 4c &amp; Recall@10</strong></td>
              <td class="num"><strong>1,219.1 QPS</strong> (1c) · <strong>2,727.2 QPS</strong> (4c) · <strong>1.0000</strong></td>
              <td class="num">157.7 QPS (1c) · 540.9 QPS (4c) · 1.0000</td>
              <td><strong>7.73× higher 1c QPS</strong> · <strong>5.04× higher 4c QPS</strong> · <strong>100% recall@10</strong> · <strong>0 timeouts</strong></td>
            </tr>
            <tr>
              <td><strong>Index Build / Durable Disk / RSS</strong></td>
              <td class="num">20.56 s · 93.6 MiB · <strong>24.5 MiB</strong></td>
              <td class="num">0.32 s · 29.7 MiB · 29.1 MiB</td>
              <td>Concurrent searcher pool + <code>VectorIndexOrdinalFilter</code> (zero doc-fetch)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="table-wrap" style="margin-top:1.5rem;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Matrix 3B · Quantized + Exact Rerank Vector ANN (<code>scalar_u8</code>, <code>rerank=64</code>, <code>k=10</code>)</th>
              <th class="num">TreeDB <code>scalar_u8+rerank64</code></th>
              <th class="num">TreeDB Exact FP32 / PG 17.5</th>
              <th>Recall@10 &amp; Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>50,000 × 128d Unfiltered (1c / 4c)</strong></td>
              <td class="num"><strong>0.211 ms</strong> (<strong>4,614 QPS</strong> 1c · <strong>8,114 QPS</strong> 4c)</td>
              <td class="num">1,449 QPS 4c exact · PG 29.63 ms</td>
              <td><strong>140× faster than PG</strong> · <strong>5.6× higher 4c QPS vs exact</strong> · <strong><code>0.9950</code></strong> avg recall</td>
            </tr>
            <tr>
              <td><strong>20,000 × 768d Unfiltered (1c / 4c)</strong></td>
              <td class="num"><strong>0.472 ms</strong> (<strong>2,154 QPS</strong> 1c · <strong>3,959 QPS</strong> 4c)</td>
              <td class="num">725 QPS 4c exact · PG 115.35 ms</td>
              <td><strong>244× faster than PG</strong> · <strong>5.5× higher 4c QPS vs exact</strong> · <strong><code>1.0000</code></strong> avg &amp; min recall</td>
            </tr>
            <tr>
              <td><strong>200,000 × 128d Unfiltered (1c / 4c)</strong></td>
              <td class="num"><strong>0.336 ms</strong> (<strong>2,819 QPS</strong> 1c · <strong>3,714 QPS</strong> 4c)</td>
              <td class="num">413 QPS 4c exact</td>
              <td><strong>9.0× higher 4c QPS vs exact</strong> · <strong><code>0.9510</code></strong> avg recall (<code>0.8000</code> min)</td>
            </tr>
            <tr>
              <td><strong>200,000 × 128d Filtered (20k/cat, 10% sel · <code>scalar_u8</code> + rerank64)</strong></td>
              <td class="num"><strong>1.369 ms</strong> p50 (<strong>620 QPS</strong> 1c · <strong>1.914 ms</strong> / <strong>672 QPS</strong> 4c; <code>u8_only</code> <strong>1,277 QPS</strong> 4c)</td>
              <td class="num">20.05 ms exact · 14.20 ms u8 base</td>
              <td><strong>10.4× faster than u8 base (14.6× vs exact)</strong> · <strong><code>1.0000</code></strong> recall@10</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="table-wrap" style="margin-top:1rem;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Matrix 3C · Head-to-Head vs. <code>pgvector 0.8.7</code> HNSW (Same PG 17.12, <code>M=16, ef=64, k=10</code>)</th>
              <th class="num">TreeDB <code>scalar_u8+rerank64</code></th>
              <th class="num"><code>pgvector 0.8.7</code> HNSW</th>
              <th class="num">Delta (TreeDB vs. pgvector)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>50k × 128D · Unfiltered ANN</strong> (<code>cosine_normalized_f32_v1</code>)</td>
              <td class="num"><strong>0.170 ms</strong> · <strong>14,967 QPS</strong> 4c (<code>0.922</code>; <code>62.7 MiB</code> disk)</td>
              <td class="num">0.356 ms · 8,402 QPS 4c (<code>0.922</code>; 69.4 MiB)</td>
              <td class="num"><span class="win">2.09× lower p50 · 1.78× 4c QPS · -9.7% disk</span></td>
            </tr>
            <tr>
              <td><strong>50k × 128D · 10% Filtered ANN</strong> (<code>iterative_scan=relaxed_order</code>)</td>
              <td class="num"><strong>0.163 ms</strong> · <strong>16,087 QPS</strong> 4c (<code>1.000</code>)</td>
              <td class="num">10.423 ms · 294.1 QPS 4c (<code>0.324</code>)</td>
              <td class="num"><span class="win">63.9× lower p50 · 54.7× 4c QPS</span></td>
            </tr>
            <tr>
              <td><strong>20k × 768D · Build &amp; WAL-excl Disk</strong> (<code>cosine_normalized_f32_v1</code>)</td>
              <td class="num"><strong>2.33 s</strong> · <strong>85.0 MiB</strong> (UNF <code>0.912</code> rec)</td>
              <td class="num">5.10 s · 159.0 MiB (UNF <code>0.916</code> rec)</td>
              <td class="num"><span class="win">2.19× faster build · 46.5% smaller</span></td>
            </tr>
            <tr>
              <td><strong>20k × 768D · 10% Filtered ANN</strong> (<code>p50</code> / 1c / 4c QPS · recall)</td>
              <td class="num"><strong>0.504 ms</strong> · <strong>1,962</strong> / <strong>5,948 QPS</strong> (<code>1.000</code>)</td>
              <td class="num">2.289 ms · 434.8 / 1,571 QPS (<code>1.000</code>)</td>
              <td class="num"><span class="win">4.54× lower p50 · 3.79× 4c QPS</span></td>
            </tr>
            <tr>
              <td><strong>200k × 128D · Unfiltered ANN + Disk + Live Writes</strong> (<code>+100</code> no-rebuild)</td>
              <td class="num"><strong>0.188 ms</strong> (<code>0.756</code> rec) · <strong>236.3 MiB</strong> · +100 delta <strong>0.191 ms</strong> (<code>0.850</code>)</td>
              <td class="num">0.708 ms (<code>0.748</code> rec) · 276.2 MiB · 17.66 s build</td>
              <td class="num"><span class="win">3.77× lower p50 · -14.4% disk · 1.30× build</span></td>
            </tr>
            <tr>
              <td><strong>200k × 128D · 10% Filtered ANN</strong> (<code>p50</code> / 1c / 4c QPS · recall)</td>
              <td class="num"><strong>0.294 ms</strong> · <strong>3,187</strong> / <strong>8,651 QPS</strong> (<code>1.000</code>; exact <strong>0.350 ms</strong> / <code>1.000</code>)</td>
              <td class="num">24.381 ms · 43.5 / 140.0 QPS (<code>0.084</code>)</td>
              <td class="num"><span class="win">82.9× lower p50 · 61.8× 4c QPS</span></td>
            </tr>
            <tr>
              <td><strong>Phase 7 · Multi-Metric <code>L2</code> &amp; <code>IP</code> Parallel Build + Filtered ANN</strong> (50k×128D)</td>
              <td class="num"><strong>2.32 s</strong> L2 / <strong>2.27 s</strong> IP build · <strong>0.191 / 0.186 ms</strong> FLT10% (<code>1.000</code> rec; IP UNF <strong><code>0.913</code></strong>)</td>
              <td class="num">2.85 s L2 / 2.82 s IP · 11.12 / 9.72 ms FLT10% (<code>0.433 / 0.363</code>)</td>
              <td class="num"><span class="win">5.5×–5.9× faster build vs P6 · 58.2× L2 / 52.2× IP FLT</span></td>
            </tr>
            <tr>
              <td><strong>Phase 9 · Isolated 5-Codec Pareto Sweep</strong> (50k×128D Cosine, standalone disk)</td>
              <td class="num"><code>rabitq_1bit_fs</code> <strong>57.7 MiB</strong> (<code>0.684</code>) · <code>sq4</code> <strong>60.0 MiB</strong> (<code>0.908</code>) · <code>scalar_u8</code> <strong>62.7 MiB</strong> (<code>0.922</code>) · <code>fp8_e4m3</code> <strong>62.8 MiB</strong> (<code>0.924</code>) · <code>float16</code> <strong>68.7 MiB</strong> (<code>0.922</code>)</td>
              <td class="num">pgvector 69.4 MiB (7.8k–8.4k QPS UNF / 283–307 QPS FLT10%)</td>
              <td class="num"><span class="win">Beats pgvector disk at all 3 scales · 1.000 FLT recall</span></td>
            </tr>
            <tr>
              <td><strong>Phase 9 · Unified <code>engine='hybrid'</code></strong> (50k×128D OLTP + Columnar + Vector on 1 table)</td>
              <td class="num"><strong>0.037 ms</strong> <code>COUNT(*)</code> · <strong>0.634 ms</strong> <code>GROUP BY</code> · <strong>1.496 ms</strong> <code>flt_grp_bool</code> · <strong>0.166 ms</strong> FLT10% (<strong>14,988 QPS</strong>, <code>1.000</code>)</td>
              <td class="num">1.428 ms <code>COUNT(*)</code> · 4.321 ms <code>GROUP BY</code> · 2.511 ms <code>flt_grp_bool</code> · 9.922 ms FLT10% (304 QPS, <code>0.408</code>)</td>
              <td class="num"><span class="win">38.6× COUNT(*) · 6.82× GROUP BY · 59.8× Hybrid ANN</span></td>
            </tr>
            <tr>
              <td><strong>Phase 10 · 100k × 768D Scale Matrix</strong> (<code>scalar_u8</code> / <code>sq4</code> / <code>rabitq_1bit_fs</code>, adaptive rerank)</td>
              <td class="num"><code>u8</code> <strong>0.630 ms</strong> UNF (<strong>4,682 QPS</strong>, <code>0.794</code>) · <strong>0.653 ms</strong> FLT10% (<strong>4,147 QPS</strong>, <code>1.000</code>) · <strong>421.8 MiB</strong> (<code>sq4</code> <strong>390.8</strong> · <code>1bit</code> <strong>366.4 MiB</strong>)</td>
              <td class="num">1.345 ms UNF (2,180 QPS, <code>0.706</code>) · 17.514 ms FLT10% (163 QPS, <code>1.000</code>) · 794.3 MiB · 41.60 s build</td>
              <td class="num"><span class="win">2.13× UNF · 26.8× FLT10% · -46.9% to -53.9% disk · +8.8pt recall</span></td>
            </tr>
            <tr>
              <td><strong>Phase 11 · 500k × 128D Byte-Aware Filtered ANN</strong> (<code>scalar_u8</code>, <code>50k</code> eligible FLT10%)</td>
              <td class="num"><strong>0.209 ms</strong> UNF (<strong>12,771 QPS</strong>) · <strong>0.481 ms</strong> FLT10% (<strong>4,968 QPS</strong>, <code>1.000</code>) · <strong>586.6 MiB</strong> · <strong>24.44 s</strong> build</td>
              <td class="num">0.986 ms UNF (2,940 QPS) · 21.666 ms FLT10% (146 QPS, <code>0.066</code>) · 690.4 MiB · 31.82 s build</td>
              <td class="num"><span class="win">45.0× FLT10% · 4.72× UNF · -15.0% disk · 1.30× build</span></td>
            </tr>
            <tr>
              <td><strong>Phase 11 · 1,000,000 × 128D Scale Matrix</strong> (<code>scalar_u8</code> &amp; <code>sq4</code> FWHT, 100k eligible FLT10%)</td>
              <td class="num"><code>u8</code> <strong>0.214 ms</strong> UNF (<strong>11,747 QPS</strong>) · <strong>1,178.6 MiB</strong> · <strong>48.09 s</strong> build · <code>sq4</code> <strong>1,103.5 MiB</strong> · <strong>1.858 ms</strong> FLT10% (<code>1.000</code>)</td>
              <td class="num">1.221 ms UNF (2,001 QPS) · 28.069 ms FLT10% (123 QPS, <code>0.053</code>) · 1,380.3 MiB · 71.75 s build</td>
              <td class="num"><span class="win">5.71× UNF · 15.1× FLT10% @ 1.000 · -14.6% to -20.1% disk · 1.49× build</span></td>
            </tr>
            <tr>
              <td><strong>Phase 11 · 100k × 768D FWHT-Rotated <code>sq4</code></strong> (<code>Float32VectorsFlat</code> + Wave 6 FWHT)</td>
              <td class="num"><strong>9.67 s</strong> build · <strong>401.8 MiB</strong> · <strong>0.676 ms</strong> UNF (<strong>4,100 QPS</strong>, <code>0.744</code>) · <strong>0.741 ms</strong> FLT10% (<strong>3,874 QPS</strong>, <code>1.000</code>)</td>
              <td class="num">41.56 s build · 794.3 MiB · 1.304 ms UNF (2,194 QPS, <code>0.672</code>) · 17.615 ms FLT10% (160 QPS, <code>1.000</code>)</td>
              <td class="num"><span class="win">4.30× build · -49.4% disk · +7.2pt UNF recall · 23.8× FLT10%</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <h4 id="phase11-execution-tiers" style="margin:1.5rem 0 0.5rem; font-size:1.05rem;">Phase 11 · 4-Tier Execution Layer Comparison (In-Process Go vs. <code>nativewire</code> TCP vs. <code>postgres_fdw</code> vs. <code>pgvector 0.8.7</code>)</h4>
      <p class="suite-meta" style="margin-top:0; margin-bottom:0.75rem;">Same single-SHA build (<code>964f9973ccf3</code>) on idle <code>host111</code> · identical synthetic clustered Cosine dataset &amp; <code>M=16, efConstruction=64, efSearch=64</code> · shows exact transport/SQL overhead from bare in-process Go (<code>VectorIndexSearcher</code>) → <code>nativewire</code> binary TCP (<code>127.0.0.1</code>) → PostgreSQL 17.12 FDW → <code>pgvector 0.8.7</code>. (Note: <code>nativewire</code> normalized quantized route currently runs <code>scalar_u8+rerank</code> and <code>exact</code>; <code>sq4+rerank</code> runs via In-Process Go and <code>postgres_fdw</code>.)</p>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Scale &amp; Mode (Phase 11 · <code>964f9973ccf3</code>)</th>
              <th class="num">TreeDB In-Process Go<br />(<code>VectorIndexSearcher</code>)</th>
              <th class="num">TreeDB <code>nativewire</code><br />(TCP <code>127.0.0.1</code>)</th>
              <th class="num">PG 17 + TreeDB FDW<br />(Unix IPC)</th>
              <th class="num">PG 17 + <code>pgvector 0.8.7</code><br />(HNSW)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>500k × 128D</strong> (<code>scalar_u8</code>) · <strong>UNF</strong></td>
              <td class="num"><strong>0.078 ms</strong> · <strong>31,794</strong> 4c QPS<span class="cell-sub">12.6× p50 · 10.8× QPS vs PG</span></td>
              <td class="num"><strong>0.219 ms</strong> · <strong>12,377</strong> 4c QPS<span class="cell-sub">4.50× p50 · 4.21× QPS vs PG</span></td>
              <td class="num"><strong>0.209 ms</strong> · <strong>12,771</strong> 4c QPS<span class="cell-sub">4.72× p50 · 4.34× QPS vs PG</span></td>
              <td class="num">0.986 ms · 2,940 4c QPS</td>
            </tr>
            <tr>
              <td><strong>500k × 128D</strong> (<code>scalar_u8</code>) · <strong>FLT10%</strong> (50k elig.)</td>
              <td class="num"><strong>0.342 ms</strong> · <strong>7,790</strong> 4c QPS · <code>1.000</code><span class="cell-sub">63.4× p50 · 53.5× QPS vs PG</span></td>
              <td class="num">1.702 ms · <strong>10,944</strong> 4c QPS<span class="cell-sub"><code>exact</code>: 0.202 ms / 15,230 QPS</span></td>
              <td class="num"><strong>0.481 ms</strong> · <strong>4,968</strong> 4c QPS · <code>1.000</code><span class="cell-sub">45.0× p50 · 34.1× QPS vs PG</span></td>
              <td class="num">21.666 ms · 146 4c QPS · <code>0.066</code></td>
            </tr>
            <tr>
              <td><strong>100k × 768D</strong> (FWHT <code>sq4</code>) · <strong>UNF</strong></td>
              <td class="num"><strong>0.230 ms</strong> · <strong>11,646</strong> 4c QPS · <code>0.792</code><span class="cell-sub"><code>sq4_only</code>: 0.118 ms / 23,409 QPS</span></td>
              <td class="num"><strong>0.320 ms</strong> · <strong>8,452</strong> 4c QPS (<code>exact</code>)<span class="cell-sub">4.08× p50 · 3.85× QPS vs PG</span></td>
              <td class="num"><strong>0.676 ms</strong> · <strong>4,100</strong> 4c QPS · <code>0.744</code><span class="cell-sub">1.93× p50 · +7.2pt rec vs PG</span></td>
              <td class="num">1.304 ms · 2,194 4c QPS · <code>0.672</code></td>
            </tr>
            <tr>
              <td><strong>100k × 768D</strong> (FWHT <code>sq4</code>) · <strong>FLT10%</strong> (10k elig.)</td>
              <td class="num"><strong>0.243 ms</strong> · <strong>14,681</strong> 4c QPS · <code>1.000</code><span class="cell-sub">72.5× p50 · 91.8× QPS vs PG</span></td>
              <td class="num"><strong>0.340 ms</strong> · <strong>14,447</strong> 4c QPS (<code>exact</code>)<span class="cell-sub">51.8× p50 · 90.3× QPS vs PG</span></td>
              <td class="num"><strong>0.741 ms</strong> · <strong>3,874</strong> 4c QPS · <code>1.000</code><span class="cell-sub">23.8× p50 · 24.2× QPS vs PG</span></td>
              <td class="num">17.615 ms · 160 4c QPS · <code>1.000</code></td>
            </tr>
            <tr>
              <td><strong>1,000,000 × 128D</strong> (<code>scalar_u8</code>) · <strong>UNF</strong></td>
              <td class="num"><strong>0.094 ms</strong> · <strong>31,979</strong> 4c QPS<span class="cell-sub">13.0× p50 · 16.0× QPS vs PG</span></td>
              <td class="num"><strong>0.263 ms</strong> · <strong>13,629</strong> 4c QPS<span class="cell-sub">4.64× p50 · 6.81× QPS vs PG</span></td>
              <td class="num"><strong>0.214 ms</strong> · <strong>11,747</strong> 4c QPS<span class="cell-sub">5.71× p50 · 5.87× QPS vs PG</span></td>
              <td class="num">1.221 ms · 2,001 4c QPS</td>
            </tr>
            <tr>
              <td><strong>1,000,000 × 128D</strong> (FWHT <code>sq4</code>) · <strong>FLT10%</strong> (100k elig.)</td>
              <td class="num"><strong>1.626 ms</strong> · <strong>1,514</strong> 4c QPS · <code>1.000</code><span class="cell-sub">17.3× p50 · 12.3× QPS vs PG</span></td>
              <td class="num"><code>exact</code> 4c: <strong>13,718</strong> QPS<span class="cell-sub"><code>sq4+rerank</code> via In-Proc / FDW</span></td>
              <td class="num"><strong>1.858 ms</strong> · <strong>800</strong> 4c QPS · <code>1.000</code><span class="cell-sub">15.1× p50 · 6.50× QPS vs PG</span></td>
              <td class="num">28.069 ms · 123 4c QPS · <code>0.053</code></td>
            </tr>
            <tr>
              <td><strong>Durable Load</strong> (<code>500k × 128D</code> / <code>1M × 128D</code>)</td>
              <td class="num"><strong>4.17 s</strong> / <strong>22.94 s</strong><span class="cell-sub">UpsertTypedDocuments</span></td>
              <td class="num">Same durable engine<span class="cell-sub">23.97 s / 60.86 s build</span></td>
              <td class="num">47.71 s / 100.28 s<span class="cell-sub">PG COPY text parse + IPC</span></td>
              <td class="num">18.42 s / 42.34 s<span class="cell-sub">31.82 s / 71.75 s HNSW build</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <h4 id="postgres-phase-history" style="margin:1.5rem 0 0.75rem; font-size:1.05rem;">Table engine results by phase</h4>
      <div class="table-wrap">
        <table class="data-table phase-history-table">
          <thead>
            <tr>
              <th>Wave</th>
              <th>Change</th>
              <th>Measured result</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            <tr class="table-group-row">
              <th scope="rowgroup" colspan="4"><a class="link-action" href="https://github.com/snissn/gomap/issues/6322" target="_blank" rel="noopener">Phase 1 · #6322</a></th>
            </tr>
            <tr>
              <td>1–3</td>
              <td>Streaming row scans, filtered vector search and exact <code>SUM(bigint)</code> pushdown.</td>
              <td>Baseline for the row, vector and aggregation comparisons in Matrices 1–3.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6328" target="_blank" rel="noopener">PR #6328</a><br><a class="link-action" href="https://github.com/snissn/gomap/pull/6332" target="_blank" rel="noopener">PR #6332</a><br><a class="link-action" href="https://github.com/snissn/gomap/pull/6333" target="_blank" rel="noopener">PR #6333</a></td>
            </tr>
          </tbody>
          <tbody>
            <tr class="table-group-row">
              <th scope="rowgroup" colspan="4"><a class="link-action" href="https://github.com/snissn/gomap/issues/6343" target="_blank" rel="noopener">Phase 2 · #6343</a></th>
            </tr>
            <tr>
              <td>1</td>
              <td>Use <code>TypedStorageOwnerColumnPart</code> and granule zone-map pruning for unindexed, filtered <code>GROUP BY</code> on the column and hybrid engines.</td>
              <td>On 500k rows with one client, column fell from 4,157 to <strong>2.47 ms</strong> and hybrid from 182 to <strong>2.02 ms</strong>. At 1M rows, hybrid took <strong>3.47 ms</strong> vs. 42.49 ms for PostgreSQL (12.2×).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6348" target="_blank" rel="noopener">PR #6348</a><span class="cell-sub"><code>b54c48154</code></span></td>
            </tr>
            <tr>
              <td>2</td>
              <td>Enable <code>quantized_rerank</code> for <code>scalar_u8</code> and <code>rabitq_1bit</code> in <code>VectorIndexSearcher.SearchFiltered</code>, <code>Collection.SearchVectorIndexFiltered</code>, <code>TreeDB/query</code> and the FDW options and GUCs.</td>
              <td>Unfiltered <code>scalar_u8</code> on 50k × 128D reached <strong>0.211 ms</strong> p50 with one client and <strong>8,114 QPS</strong> with four. At 20k × 768D, <strong>0.472 ms</strong> vs. 115.35 ms for the PostgreSQL heap brute-force scan (244×) at recall@10 = 1.0000.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6355" target="_blank" rel="noopener">PR #6355</a><span class="cell-sub"><code>ff9a1c66a</code></span></td>
            </tr>
            <tr>
              <td>3</td>
              <td>Skip <code>TXN_END</code> on autocommit point reads. Derive <code>updated_mask</code> from <code>ExecGetUpdatedCols</code> and <code>ExecGetExtraUpdatedCols</code>. Apply <code>TemplateV1</code> batch updates with one rollback-safe snapshot.</td>
              <td>Single-client 4 KiB point reads fell from 0.157 to <strong>0.086 ms</strong> p50 (raw KV 0.095 ms). Updating 500 payloads took <strong>17.99 ms</strong> vs. 33.98 ms for PostgreSQL (1.89×). Copying 500k rows took <strong>11.18 s</strong> vs. 19.41 s (1.74×).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6366" target="_blank" rel="noopener">PR #6366</a><span class="cell-sub"><code>9e280a979</code></span></td>
            </tr>
          </tbody>
          <tbody>
            <tr class="table-group-row">
              <th scope="rowgroup" colspan="4"><a class="link-action" href="https://github.com/snissn/gomap/issues/6405" target="_blank" rel="noopener">Phase 3 · #6405</a></th>
            </tr>
            <tr>
              <td>1</td>
              <td>Traverse prepared quantized vector indexes and rerank bitmap matches using <code>scalar_u8</code> and AVX2.</td>
              <td>On 200k × 128D with 20k matching vectors, single-client p50 fell from 14.199 to <strong>1.369 ms</strong> (10.4× vs. the earlier u8 path, 14.6× vs. exact FP32). Recall@10 was <strong>1.0000</strong>.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6428" target="_blank" rel="noopener">PR #6428</a><span class="cell-sub"><code>061ed1b60</code></span></td>
            </tr>
            <tr>
              <td>2</td>
              <td>Parallelize grouped integer aggregates and filtered counts. Specialize loops for dictionary keys and floating-point columns.</td>
              <td>Grouping 1M hybrid rows by bucket took <strong>7.15 ms</strong> for <code>SUM</code>, <strong>4.88 ms</strong> for <code>MAX</code> and <strong>3.87 ms</strong> for <code>MIN</code> (4.05–9.02× vs. the prior TreeDB run, 23.5–37.6× vs. PostgreSQL). Filtered <code>COUNT(*)</code> took <strong>2.13 ms</strong> (48.1× vs. PostgreSQL).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6446" target="_blank" rel="noopener">PR #6446</a><span class="cell-sub"><code>48fa52b3b</code></span></td>
            </tr>
            <tr>
              <td>3</td>
              <td>Cache the JSON materializer per session and reuse projection buffers for point lookups.</td>
              <td>Time for 1,000 hybrid <code>TD1D</code> lookups in Go fell from 20.668 to <strong>6.291 ms</strong> (3.29×). An end-to-end JSONB lookup took <strong>0.374 ms/op</strong> vs. 0.735 ms/op for PostgreSQL (1.97×).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6449" target="_blank" rel="noopener">PR #6449</a><span class="cell-sub"><code>022e0873f</code></span></td>
            </tr>
          </tbody>
          <tbody>
            <tr class="table-group-row">
              <th scope="rowgroup" colspan="4"><a class="link-action" href="https://github.com/snissn/gomap/issues/6480" target="_blank" rel="noopener">Phase 4 · #6480</a> · <code>57094c0349</code> · idle <code>host111</code> · PostgreSQL 17.12 + pgvector 0.8.7</th>
            </tr>
            <tr>
              <td>1</td>
              <td>Compare HNSW indexes with <code>bench_pgvector.py</code>. Matrix 3C synchronizes four clients, measures disk per case excluding WAL, and checks cosine recall@10 against exact search.</td>
              <td>At 200k × 128D with a 10% filter, TreeDB had <strong>99.2× lower p50</strong> and <strong>67.5× higher four-client QPS</strong> than pgvector (recall 1.000 vs. 0.098). At 20k × 768D, the build was 2.6× faster and used 8% less disk.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6487" target="_blank" rel="noopener">PR #6487</a><span class="cell-sub"><code>57094c0349</code></span></td>
            </tr>
            <tr>
              <td>2</td>
              <td>Push down <code>float8 SUM/MIN/MAX</code> with matching overflow behavior. Batch primary-key <code>ANY</code> and <code>IN</code> lookups via <code>COLL_SUB_MULTI_GET</code>.</td>
              <td>On 100k rows, column aggregation took <strong>5.49 ms</strong> vs. 7.58 ms for PostgreSQL. A 100-key lookup took 0.274–0.322 ms.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6486" target="_blank" rel="noopener">PR #6486</a><span class="cell-sub"><code>86fa52d5b</code></span></td>
            </tr>
            <tr>
              <td>3</td>
              <td>Scan <code>EngineRow</code> with a zero-copy primary-key cursor and reuse the C page buffer.</td>
              <td>The 40 MiB full scan fell from 332.86 to <strong>16.17 ms</strong> (20.6×). Row vs. legacy KV took 16.17 vs. 19.61 ms for a full scan, 16.59 vs. 18.43 ms for a key range, and 53.46 vs. 54.99 ms for <code>SELECT *</code>.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6491" target="_blank" rel="noopener">PR #6491</a><span class="cell-sub"><code>6111b55c6</code></span></td>
            </tr>
          </tbody>
          <tbody>
            <tr class="table-group-row">
              <th scope="rowgroup" colspan="4"><a class="link-action" href="https://github.com/snissn/gomap/issues/6510" target="_blank" rel="noopener">Phase 5 · #6510</a> · <code>c1f3843d41</code> · idle <code>host111</code> · PostgreSQL 17.12 + pgvector 0.8.7</th>
            </tr>
            <tr>
              <td>1</td>
              <td>Warm up to four pooled searchers after rebuild and warm each benchmark worker for <code>scalar_u8</code> with 64-candidate reranking.</td>
              <td>Unfiltered four-client throughput at 200k × 128D rose from 2,133 to <strong>12,054 QPS</strong> (5.65× its previous throughput, 3.61× pgvector). At 50k × 128D it reached 14,735 QPS (1.55× pgvector). At 200k × 128D with a 10% filter, TreeDB reached <strong>10,079 QPS</strong> (156.3× pgvector, recall 1.000 vs. 0.124). The 200k build was 3.71× faster than pgvector.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6524" target="_blank" rel="noopener">PR #6524</a><span class="cell-sub"><code>c1f3843d4</code></span></td>
            </tr>
            <tr>
              <td>2</td>
              <td>Specialize projected float decoding and dictionary-key grouped aggregates.</td>
              <td>The Go paths ran <strong>3.9–5.0× faster</strong> than before. End-to-end <code>float8 SUM/MIN/MAX</code> on 100k rows ran <strong>1.50× faster than PostgreSQL</strong>.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6516" target="_blank" rel="noopener">PR #6516</a><span class="cell-sub"><code>ae0df85bb</code></span></td>
            </tr>
            <tr>
              <td>3</td>
              <td>Use validated float32 projections and little-endian bulk copies for <code>engine='vector'</code> binary <code>float4[]</code> ingest.</td>
              <td>Go ingest ran <strong>4.36× faster</strong> and end-to-end <code>COPY</code> ran <strong>1.54× faster</strong> than the previous path.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6519" target="_blank" rel="noopener">PR #6519</a><span class="cell-sub"><code>2d26f59ce</code></span></td>
            </tr>
            <tr>
              <td>4</td>
              <td>Batch <code>MULTI_GET</code> document fetches and projections under one read snapshot.</td>
              <td>A 100-key lookup took <strong>0.289 ms</strong> with projection and <strong>0.381 ms</strong> for full rows. The reported full-row speed was 0.92× native PostgreSQL.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6524" target="_blank" rel="noopener">PR #6524</a><span class="cell-sub"><code>c1f3843d4</code></span></td>
            </tr>
          </tbody>
          <tbody>
            <tr class="table-group-row">
              <th scope="rowgroup" colspan="4"><a class="link-action" href="https://github.com/snissn/gomap/issues/6574" target="_blank" rel="noopener">Phase 6 · #6574</a> · <code>c6b5b3e2f8</code> · idle <code>host111</code> · PostgreSQL 17.12 + pgvector 0.8.7</th>
            </tr>
            <tr>
              <td>1</td>
              <td>Stop the secondary-index scan once <code>ORDER BY pk ASC LIMIT K</code> has enough keys, then fetch documents in a batch.</td>
              <td>On 100k rows, the top-100 lookup fell from 11.082 to <strong>0.244 ms</strong> (45.4×). Native PostgreSQL took 0.259 ms.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6578" target="_blank" rel="noopener">PR #6578</a><span class="cell-sub"><code>414693b64</code></span></td>
            </tr>
            <tr>
              <td>2</td>
              <td>Decode nullable projected columns directly and reuse filter scratch space per worker.</td>
              <td>On 100k rows, nullable <code>float8 SUM/MIN/MAX</code> fell from 5.25 to <strong>0.565 ms</strong> on column and <strong>0.562 ms</strong> on hybrid (13.74× and 13.81× faster than PostgreSQL).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6579" target="_blank" rel="noopener">PR #6579</a><span class="cell-sub"><code>455002272</code></span></td>
            </tr>
            <tr>
              <td>3–4</td>
              <td>Add <code>rabitq_1bit_fastscan</code>, <code>sq4</code>, and <code>fp8_e4m3</code>. Test L2 and inner product after 100 inserts without rebuilding. Store one FP32 plane for <code>cosine_normalized_f32_v1</code>.</td>
              <td>At 50k × 128D, online recall reached <strong>0.957 L2 / 0.827 IP</strong> at ~1 ms. WAL-excluded disk fell from 113.8 to 88.1 MiB at 50k × 128D and from 440.0 to 344.1 MiB at 200k × 128D. At 20k × 768D, TreeDB used <strong>142.1 MiB</strong> (10.6% less than pgvector) and built 3.82× faster.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6581" target="_blank" rel="noopener">PR #6581</a><span class="cell-sub"><code>c9d8f16f2</code></span></td>
            </tr>
          </tbody>
          <tbody>
            <tr class="table-group-row">
              <th scope="rowgroup" colspan="4"><a class="link-action" href="https://github.com/snissn/gomap/issues/6678" target="_blank" rel="noopener">Phase 7 · #6678</a> · <code>91c318ae442f</code> · idle <code>host111</code> · PostgreSQL 17.12 + pgvector 0.8.7</th>
            </tr>
            <tr>
              <td>1</td>
              <td>Push down bare boolean columns and their negations in FDW aggregates.</td>
              <td>On 100k rows, <code>flt_grp_float8_sum</code> fell from 7.64 to <strong>2.025 ms</strong> (3.77×), or <strong>2.14× faster</strong> than PostgreSQL.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6686" target="_blank" rel="noopener">PR #6686</a><span class="cell-sub"><code>3cf2b4cbe</code></span></td>
            </tr>
            <tr>
              <td>2</td>
              <td>Add SIMD dot products, parallel HNSW builds for L2 and inner product, and inner-product diversity pruning.</td>
              <td>At 50k × 128D, L2 builds fell from 12.7 to <strong>2.32 s</strong> and IP builds from 13.3 to <strong>2.27 s</strong>. pgvector took 2.85 and 2.82 s respectively. Unfiltered IP recall rose from 0.730 to <strong>0.9133</strong>.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6688" target="_blank" rel="noopener">PR #6688</a><span class="cell-sub"><code>45db6cf6d</code></span></td>
            </tr>
            <tr>
              <td>3</td>
              <td>Measure codecs in isolation and run aggregate and vector queries against one hybrid table.</td>
              <td>At 50k × 128D, standalone WAL-excluded storage was <strong>84.8–90.0 MiB</strong> (67.6–72.8 MiB column assets plus ~17.2 MiB B-tree and value log). Hybrid ran <code>GROUP BY</code> 7.03× and boolean-filtered aggregation 2.07× faster than PostgreSQL. With a 10% ANN filter, it had <strong>52.4× lower p50</strong> and <strong>51.0× higher four-client QPS</strong> than pgvector at TreeDB recall 1.000.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6689" target="_blank" rel="noopener">PR #6689</a><span class="cell-sub"><code>1ce928bb3</code></span></td>
            </tr>
          </tbody>
          <tbody>
            <tr class="table-group-row">
              <th scope="rowgroup" colspan="4"><a class="link-action" href="https://github.com/snissn/gomap/issues/6730" target="_blank" rel="noopener">Phase 8 · #6730</a> · <code>dc3498f58046</code> · idle <code>host111</code> · PostgreSQL 17.12 + pgvector 0.8.7</th>
            </tr>
            <tr>
              <td>1</td>
              <td>Keep idle PostgreSQL FDW IPC sessions alive past 45s, recover stale sockets across collection/KV paths, close active sockets cleanly on shutdown, and use incremental live-write truth in <code>bench_pgvector.py</code>.</td>
              <td>48s idle-pause SQL session passed with 0 disconnects; <code>200k × 128D --live-writes 100</code> completed cleanly end-to-end with <strong>49.5 ms</strong> live-delta insert and <strong>0.176 ms</strong> post-delta ANN (<code>0.836</code> recall, 5,455 QPS).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6777" target="_blank" rel="noopener">PR #6777</a><span class="cell-sub"><code>d7bf3796c</code></span></td>
            </tr>
            <tr>
              <td>2</td>
              <td>Route unfiltered covering-index <code>COUNT(*)</code> through shared O(1) <code>execFastCountStar</code> (<code>liveDocCount</code>, 0 index/value-log reads).</td>
              <td>On unified 50k × 128D <code>engine='hybrid'</code>, <code>COUNT(*)</code> fell <strong>24.6×</strong> from 0.862 to <strong>0.035 ms</strong> (<strong>41.4× faster</strong> than PostgreSQL 1.450 ms) while preserving <strong>0.171 ms</strong> / <code>1.000</code> recall filtered ANN.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6789" target="_blank" rel="noopener">PR #6789</a><span class="cell-sub"><code>078158b8e</code></span></td>
            </tr>
            <tr>
              <td>3</td>
              <td>Advance durable column-asset fallback root before <code>ColumnAssetGC</code> on vector index rebuild so superseded <code>COPY</code> <code>.tca</code> segments are unlinked immediately.</td>
              <td>At 50k × 128D, all 5 codecs beat pgvector's 69.4 MiB disk (<strong>57.7–68.7 MiB</strong>, <code>scalar_u8</code> <strong>62.7 MiB</strong>, -30.5 MiB vs P7). At 20k × 768D, WAL-excluded disk dropped to <strong>85.0 MiB</strong> (<strong>46.5% smaller</strong> than pgvector's 159.0 MiB).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6778" target="_blank" rel="noopener">PR #6778</a><span class="cell-sub"><code>43fb69b79</code></span></td>
            </tr>
          </tbody>
          <tbody>
            <tr class="table-group-row">
              <th scope="rowgroup" colspan="4"><a class="link-action" href="https://github.com/snissn/gomap/issues/6879" target="_blank" rel="noopener">Phase 9 · #6879</a> · <code>e934714fcccf</code> · idle <code>host111</code> · PostgreSQL 17.12 + pgvector 0.8.7</th>
            </tr>
            <tr>
              <td>1</td>
              <td>Preserve default <code>efSearch</code> on <code>quantized_rerank</code> and raise SIMD flat filtered-scan cap (<code>exactMaxDocs</code>) to 32,768 across <code>exact</code> and all quantized codecs.</td>
              <td><code>scalar_u8+rerank</code> unfiltered recall jumped +12.8 to +19.2 pts across all 3 scales (<strong>0.922</strong> @ 50k×128D, <strong>0.912</strong> @ 20k×768D, <strong>0.756</strong> @ 200k×128D). <code>200k × 128D</code> <code>exact</code> FLT10% fell <strong>21.6×</strong> from 7.566 ms / 0.400 rec to <strong>0.350 ms / 1.000 rec</strong>.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6881" target="_blank" rel="noopener">PR #6881</a><span class="cell-sub"><code>ec422f655</code></span></td>
            </tr>
            <tr>
              <td>2</td>
              <td>Retry <code>ColumnAssetGC</code> on <code>ErrColumnAssetGCPlanStale</code> after vector rebuild so concurrent cached-DB flushes do not leave superseded <code>COPY</code> <code>.tca</code> segments behind.</td>
              <td><code>200k × 128D</code> WAL-excluded disk fell <strong>-80.6 MiB</strong> from 316.9 to <strong>236.3 MiB</strong> (<strong>14.4% smaller</strong> than pgvector's 276.2 MiB) — TreeDB now beats pgvector on disk across all 3 tested scales (50k×128D, 20k×768D, 200k×128D).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6883" target="_blank" rel="noopener">PR #6883</a><span class="cell-sub"><code>29192742a</code></span></td>
            </tr>
            <tr>
              <td>3</td>
              <td>Advance column-asset durable fallback on pure-Go SQL <code>REINDEX</code> (fixing an 8-goroutine <code>ModeHashSorted</code> leak in <code>AdvanceColumnAssetDurableFallback</code>) and wire all 8 quantized codecs + <code>hnsw.query_mode</code>/<code>rerank_candidates</code> session options in <code>TreeDB/sql</code>.</td>
              <td><code>REINDEX TABLE</code>/<code>INDEX</code> in <code>TreeDB/sql</code> now reclaims 100% of superseded <code>.tca</code> segments with zero goroutine leaks under <code>goleak</code>, and supports <code>quantized_rerank</code>/<code>quantized_only</code>/<code>exact</code> session routing.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6882" target="_blank" rel="noopener">PR #6882</a><span class="cell-sub"><code>f215e84a6</code></span></td>
            </tr>
            <tr>
              <td>4</td>
              <td>Add adaptive 1-bit default rerank shortlist (<code>max(topK×12, 128)</code>) for <code>rabitq_1bit_fastscan</code> while preserving explicit caller overrides.</td>
              <td>At 50k × 128D (<strong>57.7 MiB</strong>, -16.9% vs pgvector), <code>rabitq_1bit_fastscan+rerank</code> doubled recall from 0.338 → <strong>0.684</strong> UNF and 0.370 → <strong>0.710</strong> FLT10% at <strong>0.192–0.213 ms</strong> p50.</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6884" target="_blank" rel="noopener">PR #6884</a><span class="cell-sub"><code>24fb2c4fa</code></span></td>
            </tr>
          </tbody>
          <tbody>
            <tr class="table-group-row">
              <th scope="rowgroup" colspan="4"><a class="link-action" href="https://github.com/snissn/gomap/issues/6913" target="_blank" rel="noopener">Phase 10 · #6913</a> · <code>9a9b337d10e5</code> · idle <code>host111</code> · PostgreSQL 17.12 + pgvector 0.8.7</th>
            </tr>
            <tr>
              <td>1</td>
              <td>High-D (<code>dims ≥ 512</code>) adaptive rerank shortlist defaults (<code>max(topK×8, 96)</code> for 8/4-bit, <code>max(topK×16, 160)</code> for 1-bit) + streaming scale-ready <code>bench_pgvector.py</code> with PG C-SIMD exact ground truth.</td>
              <td>At <code>20k × 768D</code>, <code>scalar_u8+rerank</code> lifted UNF recall to <strong>0.942</strong> (beating pgvector <code>0.922</code> by +2.0 pts) at <strong>0.577 ms</strong> (1.14× faster), <strong>1.95 s</strong> build (2.57×), and <strong>85.0 MiB</strong> (-46.5%). At <code>100k × 768D</code>: <strong>0.630 ms</strong> UNF (<strong>4,682 QPS</strong>, <strong>0.794</strong> rec vs pgvector 1.345 ms / <code>0.706</code>), <strong>0.653 ms</strong> FLT10% (<strong>26.8×</strong> lower p50 / <strong>25.4×</strong> 4c QPS @ <code>1.000</code>), <strong>421.8 MiB</strong> (-46.9%; <code>sq4</code> <strong>390.8 MiB</strong> -50.8%; <code>1bit</code> <strong>366.4 MiB</strong> -53.9%). At <code>500k × 128D</code>: <strong>0.210 ms</strong> UNF (<strong>12,150 QPS</strong>, <strong>4.68×</strong> lower p50), <strong>607.3 MiB</strong> (-12.0%; <code>sq4</code> <strong>558.8 MiB</strong> -19.0%; <code>1bit</code> <strong>557.4 MiB</strong> -19.3%).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6931" target="_blank" rel="noopener">PR #6931</a><span class="cell-sub"><code>1d84933b9</code></span></td>
            </tr>
            <tr>
              <td>2</td>
              <td>Wire canonical typed vector admission (<code>InsertTypedBatchWithStats</code>) into pure-Go <code>TreeDB/sql</code> <code>INSERT</code> &amp; <code>INSERT ... RETURNING</code> and expose <code>vector_representation = 'cosine_normalized_f32_v1'</code> in <code>CREATE TABLE ... ENGINE = vector</code>.</td>
              <td>Pure-Go <code>TreeDB/sql</code> now supports topology-only normalized cosine tables with unit-normalized <code>RETURNING</code> projection, string/int document IDs, <code>REINDEX TABLE</code> GC, and <code>quantized_rerank</code>/<code>quantized_only</code>/<code>exact</code> ANN queries (0 <code>goleak</code> leaks).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/6932" target="_blank" rel="noopener">PR #6932</a><span class="cell-sub"><code>9a9b337d1</code></span></td>
            </tr>
          </tbody>
          <tbody>
            <tr class="table-group-row">
              <th scope="rowgroup" colspan="4"><a class="link-action" href="https://github.com/snissn/gomap/issues/7192" target="_blank" rel="noopener">Phase 11 · #7192</a> · <code>964f9973ccf3</code> · idle <code>host111</code> · PostgreSQL 17.12 + pgvector 0.8.7</th>
            </tr>
            <tr>
              <td>1</td>
              <td>Make <code>TreeDB/collections</code> <code>planFilteredVectorRouteForScoreBytes</code> codec/dimension byte-budget aware (8 MiB quantized / 16 MiB FP32 SIMD scan cap) and remove the hardcoded FDW <code>exactMaxDocs</code> override so all engines share one planner.</td>
              <td><code>500k × 128D</code> <code>scalar_u8</code> FLT10% (<code>50k</code> eligible) dropped <strong>29.0×</strong> from 13.934 ms / <code>0.288</code> rec to <strong>0.481 ms / 1.000 rec</strong> (<strong>45.0×</strong> lower p50 / <strong>34.1×</strong> 4c QPS vs pgvector 21.666 ms / <code>0.066</code>). At <code>1M × 128D</code>, <code>sq4</code> FLT10% (<code>100k</code> eligible) hit <strong>1.858 ms / 1.000 rec</strong> (<strong>15.1×</strong> faster than pgvector 28.069 ms / <code>0.053</code>).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/7196" target="_blank" rel="noopener">PR #7196</a><span class="cell-sub"><code>ae303983c</code></span></td>
            </tr>
            <tr>
              <td>2</td>
              <td>Wire Wave 6 contiguous <code>Float32VectorsFlat</code> carrier into FDW atomic <code>InsertTypedBatchWithStats</code> and match the server's 10-minute <code>COLL_SUB_REBUILD_VECTOR</code> deadline in <code>ext/client.c</code> (plus Wave 6 FWHT-rotated <code>sq4</code>).</td>
              <td>Unlocked full <strong>1,000,000 × 128D</strong> head-to-head: <strong>48.09 s</strong> build (<strong>1.49×</strong> vs pgvector 71.75 s), <strong>1,178.6 MiB</strong> (<code>-14.6%</code>; <code>sq4</code> <strong>1,103.5 MiB</strong> <code>-20.1%</code>), <strong>0.214 ms</strong> UNF (<strong>5.71×</strong> p50 / <strong>11,747</strong> 4c QPS). At <code>100k × 768D</code>, FWHT <code>sq4</code> hit <strong>9.67 s</strong> build (<strong>4.30×</strong>), <strong>401.8 MiB</strong> (<code>-49.4%</code>), <strong>0.676 ms</strong> UNF (<code>0.744</code> vs pgvector <code>0.672</code>), <strong>0.741 ms</strong> FLT10% (<strong>23.8×</strong>).</td>
              <td><a class="link-action" href="https://github.com/snissn/gomap/pull/7197" target="_blank" rel="noopener">PR #7197</a><span class="cell-sub"><code>964f9973c</code></span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="section section--tight" id="four-way-sql" data-suite="postgres">
      <div class="section-head" style="margin-bottom:1.25rem;">
        <span class="eyebrow">Suite 05C · Native Pure-Go SQL Engine &amp; <code>pgwire</code></span>
        <h3 class="section-title" style="font-size:1.35rem;">4-Way SQL Engine: PostgreSQL 17 Heap vs. PG 17 + TreeDB FDW vs. TreeDB <code>pgwire</code> vs. Native Go <code>database/sql</code></h3>
        <p class="suite-meta">Bare-Metal Linux NVMe (<code>host185</code>, i5-11400F, <code>GOMAXPROCS=4</code>, PostgreSQL 17.12 + <code>pgvector 0.8.2</code>, Go 1.26.3, <code>snissn/gomap#6813</code> / PRs #6814 &amp; #6817 @ <code>eba396b63</code>) · 64,000 × 128 B rows, median of 3 reps, TCP loopback (arms 1–3) · 100% fsync-per-commit parity (<code>ProfileCommandWALDurable</code>)</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Workload (64,000 × 128 B, 100% fsync/commit)</th>
              <th class="num">PG 17.12 Heap</th>
              <th class="num">PG 17 + TreeDB FDW</th>
              <th class="num">TreeDB <code>pgwire</code><br />(zero PG process)</th>
              <th class="num">TreeDB Native Go<br /><code>database/sql</code></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Bulk Load (2,000 rows/commit, fsync)</strong></td>
              <td class="num">186,170 rows/s</td>
              <td class="num">167,851 rows/s</td>
              <td class="num"><strong>170,248 rows/s (beats FDW)</strong></td>
              <td class="num"><strong>191,310 rows/s (1.03× PG · 16.00 MiB WAL-excl.)</strong></td>
            </tr>
            <tr>
              <td><strong>1c <code>point</code></strong> (<code>WHERE id = $1</code>)</td>
              <td class="num">27,287 QPS · 28.1 µs</td>
              <td class="num">19,324 QPS · 44.6 µs</td>
              <td class="num"><strong>29,574 QPS · 26.0 µs (1.08× PG!)</strong></td>
              <td class="num"><strong>283,309 QPS · 3.2 µs (10.38× PG)</strong></td>
            </tr>
            <tr>
              <td><strong>1c <code>hot</code></strong> (<code>WHERE id = $1</code>)</td>
              <td class="num">30,590 QPS · 26.1 µs</td>
              <td class="num">18,663 QPS · 44.8 µs</td>
              <td class="num"><strong>30,125 QPS · 25.4 µs (0.98× PG)</strong></td>
              <td class="num"><strong>343,645 QPS · 2.6 µs (11.23× PG)</strong></td>
            </tr>
            <tr>
              <td><strong>1c <code>range8</code></strong> (<code>id &gt;= $1 AND id &lt; $2</code>)</td>
              <td class="num">22,470 QPS · 37.2 µs</td>
              <td class="num">14,287 QPS · 59.5 µs</td>
              <td class="num"><strong>17,923 QPS · 50.7 µs (1.25× FDW)</strong></td>
              <td class="num"><strong>80,558 QPS · 12.2 µs (3.59× PG)</strong></td>
            </tr>
            <tr>
              <td><strong>1c <code>secondary</code></strong> (<code>WHERE bucket = $1 ...</code>)</td>
              <td class="num">22,595 QPS · 36.8 µs</td>
              <td class="num">13,630 QPS · 60.4 µs</td>
              <td class="num">13,137 QPS · 61.4 µs</td>
              <td class="num"><strong>35,887 QPS · 26.1 µs (1.59× PG)</strong></td>
            </tr>
            <tr>
              <td><strong>1c <code>secondary_keyonly</code></strong> (covering index)</td>
              <td class="num">21,947 QPS · 37.8 µs</td>
              <td class="num">16,047 QPS · 54.9 µs</td>
              <td class="num">14,759 QPS · 58.4 µs</td>
              <td class="num"><strong>37,781 QPS · 24.7 µs (1.72× PG)</strong></td>
            </tr>
            <tr>
              <td><strong>4c <code>point</code></strong> (<code>WHERE id = $1</code>)</td>
              <td class="num">89,011 QPS · 34.2 µs</td>
              <td class="num">50,030 QPS · 66.3 µs</td>
              <td class="num"><strong>81,589 QPS · 37.7 µs (92% PG · 1.63× FDW)</strong></td>
              <td class="num"><strong>547,985 QPS · 4.9 µs (6.16× PG)</strong></td>
            </tr>
            <tr>
              <td><strong>4c <code>hot</code></strong> (<code>WHERE id = $1</code>)</td>
              <td class="num">88,455 QPS · 33.6 µs</td>
              <td class="num">52,681 QPS · 63.6 µs</td>
              <td class="num"><strong>81,599 QPS · 37.1 µs (92% PG · 1.55× FDW)</strong></td>
              <td class="num"><strong>718,627 QPS · 4.0 µs (8.12× PG)</strong></td>
            </tr>
            <tr>
              <td><strong>4c <code>range8</code></strong> (<code>id &gt;= $1 AND id &lt; $2</code>)</td>
              <td class="num">64,063 QPS · 45.2 µs</td>
              <td class="num">38,217 QPS · 88.7 µs</td>
              <td class="num"><strong>54,472 QPS · 57.5 µs (1.43× FDW)</strong></td>
              <td class="num"><strong>299,348 QPS · 11.4 µs (4.67× PG)</strong></td>
            </tr>
            <tr>
              <td><strong>4c <code>range128</code></strong> (<code>id &gt;= $1 AND id &lt; $2</code>)</td>
              <td class="num">32,106 QPS · 105.5 µs</td>
              <td class="num">19,600 QPS · 184.0 µs</td>
              <td class="num"><strong>26,937 QPS · 120.6 µs (1.37× FDW)</strong></td>
              <td class="num"><strong>52,355 QPS · 74.2 µs (1.63× PG!)</strong></td>
            </tr>
            <tr>
              <td><strong>4c <code>secondary</code></strong> (<code>WHERE bucket = $1 ...</code>)</td>
              <td class="num">64,946 QPS · 46.1 µs</td>
              <td class="num">37,554 QPS · 90.0 µs</td>
              <td class="num">36,056 QPS · 86.6 µs</td>
              <td class="num"><strong>70,746 QPS · 34.9 µs (1.09× PG)</strong></td>
            </tr>
            <tr>
              <td><strong>4c <code>secondary_keyonly</code></strong> (covering index)</td>
              <td class="num">64,450 QPS · 48.2 µs</td>
              <td class="num">40,495 QPS · 83.3 µs</td>
              <td class="num">34,486 QPS · 90.7 µs</td>
              <td class="num"><strong>101,802 QPS · 31.9 µs (1.58× PG)</strong></td>
            </tr>
            <tr>
              <td><strong>4c <code>update</code></strong> (durable fsync per commit)</td>
              <td class="num">611 QPS · 6.50 ms</td>
              <td class="num">610 QPS · 6.52 ms</td>
              <td class="num"><strong>631 QPS · 6.38 ms (1.03× PG)</strong></td>
              <td class="num"><strong>696 QPS · 6.13 ms (1.14× PG)</strong></td>
            </tr>
            <tr>
              <td><strong>4c <code>mixed_rw</code></strong> (3R+1W, durable fsync)</td>
              <td class="num">1,868 R / 311 W</td>
              <td class="num">1,768 R / 295 W</td>
              <td class="num">1,741 R / 290 W</td>
              <td class="num"><strong>1,935 R / 322 W (beats PG &amp; FDW)</strong></td>
            </tr>
            <tr>
              <td><strong>Multi-Engine HTAP (64k <code>GROUP BY</code> / Point)</strong></td>
              <td class="num">8.1 ms p50 · 41.7 µs pt</td>
              <td class="num">—</td>
              <td class="num">—</td>
              <td class="num"><strong>0.7 ms p50 (11.6× PG) · 14 µs pt (2.98×)</strong></td>
            </tr>
            <tr>
              <td><strong>Multi-Engine Vector (50k × 128d Cosine ANN)</strong></td>
              <td class="num">1.3 ms p50 / 12.57 s build (<code>pgvector 0.8.2</code>)</td>
              <td class="num">—</td>
              <td class="num">—</td>
              <td class="num"><strong>0.2 ms p50 (6.50× PG!) · 10.93 s build (1.15×)</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Wave 5 Native SQL Engine &amp; <code>pgwire</code> (<a class="link-action" href="https://github.com/snissn/gomap/issues/6813" target="_blank" rel="noopener">snissn/gomap#6813</a> / PRs #6814 &amp; #6817 @ <code>eba396b63</code>):</strong> Caching state-validated collection handles on <code>Connector</code> (Wave 5A) eliminated per-query <code>hnsw_search_pack_v1</code> reloads, cutting 50k × 128d SQL cosine ANN latency <strong>79×</strong> (<code>15.8 ms</code> → <strong><code>0.2 ms</code> p50 / <code>0.2 ms</code> p95</strong> — <strong>6.50× faster p50 / 9.00× faster p95 than PostgreSQL 17.12 + <code>pgvector 0.8.2</code></strong>, with <strong>1.15× faster HNSW build</strong>). Sharing cached <code>pkSelectFastShape</code> + <code>RowSchemaFastProjection</code> + <code>rowTemplateCache</code> + 24 KiB batched <code>pgwire</code> DataRow framing (Wave 5B) lifted Native Go <code>database/sql</code> to <strong>14/15 timed wins over PostgreSQL 17.12 Heap</strong> — including <strong>283k / 344k QPS</strong> <code>1c point/hot</code> (<strong>10.4× / 11.2× PG</strong>), <strong>548k / 719k QPS</strong> <code>4c point/hot</code> (<strong>6.2× / 8.1× PG</strong>), <strong>299k QPS</strong> <code>4c range8</code> (<strong>4.67× PG</strong>), and <strong>52.4k QPS</strong> <code>4c range128</code> (<strong>1.63× PG</strong>, +196% vs. Wave 4). Standalone pure-Go <code>cmd/treedb-pgwire</code> over TCP now <strong>beats PostgreSQL 17.12 Heap</strong> on <code>1c point</code> (<strong>29.6k vs. 27.3k QPS</strong>, <code>26.0 µs</code> p50) and <code>1c/4c durable update</code>, reaches <strong>92% of PG Heap</strong> on <code>4c point/hot</code> (<strong>81.6k QPS</strong>), and beats PG + FDW across every primary-key workload (<code>1.22×–1.63×</code>). Honest caveats: PG 17.12 Heap still leads <code>1c range128</code> (<code>11.3k</code> vs. <code>8.0k</code> Native Go / <code>8.1k</code> <code>pgwire</code>) and TCP <code>pgwire</code> secondary-index lookups; synthetic uniform 128d unit vectors yield <code>0.36</code> recall@10 at default <code>M=16, ef_search=64</code> (clustered 128d vectors hit <code>1.000</code> recall@10, and <code>SET hnsw.ef_search = N</code> is supported from SQL). Raw JSONL &amp; reproduction: <a class="link-action" href="https://github.com/snissn/gomap/blob/main/examples/postgres_fdw/REPORT.md" target="_blank" rel="noopener">examples/postgres_fdw/REPORT.md</a>.</p>
    </section>

    <section class="section section--tight" id="core-engine" data-suite="engine">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 06 · Core Storage Engine</span>
        <h2 class="section-title" style="font-size:1.55rem;">TreeDB vs. MongoDB 9, SQLite, Milvus, Qdrant &amp; pgvector</h2>
        <p class="section-sub">Engine benchmarks across wire gateways, indexed document collections, and networked + in-process HNSW vector search.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Suite</th>
              <th>Configuration</th>
              <th class="num">TreeDB Result</th>
              <th class="num">Comparator Result</th>
              <th>Caveat / Scope</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Mongo API 0..32 Secondary Indexes (1M)</td>
              <td>1,000,000 BSON docs (~1.0 KB, 32 fields), batch 2,500, 8 producers, standalone COW (<code>host111</code> Ryzen 7 9700X NVMe)</td>
              <td class="num"><strong>1,447,813</strong> fg / <strong>633k</strong> settled @ 0 idx (<strong>1,515k</strong> / <strong>1,056k</strong> native BSON · <strong>1,416k</strong> / <strong>1,095k</strong> <code>template-v1</code>) · <strong>1,213k</strong> @ 2 idx (relaxed; <strong>1,804k</strong> fast raw / <strong>2,005k</strong> fg · <strong>1,406k</strong> settled native BSON @ 0 idx)</td>
              <td class="num">760,865 fg / 262,552 settled @ 0 idx · 432,289 @ 2 idx · 25,438 @ 32 idx (MongoDB 9.0.8)</td>
              <td><strong>105/105</strong> clean cells (0 <code>code 16/17/18</code>, 0 warnings); <strong>28/28</strong> fast &amp; <strong>28/28</strong> durable settled wins (<strong>100%</strong>, up to <strong>5.03×</strong> @ 1 idx &amp; <strong>4.91×</strong> @ 2 idx with Zstd v4 Command WAL + BSON retained <code>value_vlog</code>; durable <code>idx=0</code> <strong>804k</strong> / <strong>719k</strong> settled <code>template-v1</code>, <strong>27/28</strong> fg wins); <strong>27/28</strong> relaxed wins (up to <strong>5.15×</strong> settled @ 2 idx)</td>
            </tr>
            <tr>
              <td>Mongo API 1M Reads, Updates &amp; Scaling</td>
              <td>1,000,000 docs (~1.0 KB, idx=0..2) + 250k producer &amp; RW scaling (<code>relaxed</code> / <code>fast</code> / <code>durable</code>, <strong>105/105</strong> clean)</td>
              <td class="num"><strong>239k–249k</strong> _id r32 (<strong>697.2k</strong> native <code>template-v1</code>) · <strong>27.8k–33.0k</strong> native <code>findAndModify</code> · <strong>471k–612k</strong> durable <code>p=8</code> (<strong>16–17 ms</strong> p95)</td>
              <td class="num">72.0k–74.0k _id · 26.2k–27.0k <code>findAndModify</code> · 446k durable <code>p=8</code> (MongoDB 9.0.8)</td>
              <td>Hybrid <code>fixed → stream → fixed</code> durable WAL eliminates 400–528 ms lock-convoy stalls (durable <code>idx=2/4</code> beat MongoDB at every producer count <code>p=1..16</code>); native <code>tier1_find_and_modify</code> jumped <strong>226×–360×</strong> (beating MongoDB <strong>1.03×–1.26×</strong>); ping c=32/64 <strong>2.00M–2.35M</strong> native-wire (<strong>8.55×–9.87×</strong> MongoDB) across all 3 tiers</td>
            </tr>
            <tr>
              <td>Mongo Tier 1 &amp; Tier 2 Deep Bench (Bare-Metal <code>host111</code>)</td>
              <td><code>snissn/gomap@22a61a380</code>, 39 runs (3×-median), AMD Ryzen 7 9700X NVMe ext4, <code>durable</code> / <code>relaxed</code> / <code>fast</code>, Gateway BSON + Native (<code>bson</code>, <code>json</code>, <code>template-v1</code>) vs. ephemeral Docker <code>mongo:latest</code> (NVMe ext4)</td>
              <td class="num"><strong>154k</strong> _id · <strong>119k</strong> count · <strong>81.9k</strong> zstd · <strong>48.4k</strong> <code>$regex</code> · <strong>2,806</strong> <code>$all/$type/$size</code></td>
              <td class="num">33.8k _id · 13.7k count · 9.9k zstd · 15.0k <code>$regex</code> · 1,427 <code>$all/$type/$size</code> (MongoDB 9.0.8)</td>
              <td><code>relaxed</code>/<code>fast</code> Native: 3.86×–4.56× _id, 6.24×–8.68× filtered count, 6.88×–8.31× compressed wire (Gateway 1.38×–1.41×), 2.40×–3.24× anchored <code>$regex</code> (all 4 modes &gt;1×), 1.88×–1.97× JSON <code>tier2_type_size_all</code> (all 3 Native &gt;1×), 1.23×–1.41× <code>tier2_or_negation</code> (all 3 Native &gt;1×), 1.00×–1.44× <code>tier2_elem_match</code> (all 4 modes &ge;1×), 2.25×–3.38× <code>findAndModify(remove+sort)</code>, 44×–50× <code>drop_recreate</code>; single-client <code>durable</code> per-op <code>fdatasync</code> writes run 326–933 ops/s vs. MongoDB default <code>w:1</code></td>
            </tr>
            <tr>
              <td>YCSB Loopback Mongo BSON API</td>
              <td>100k records, 16 workers, 95% read / 5% update</td>
              <td class="num"><strong>74,649 relaxed / 35,471 durable ops/s</strong></td>
              <td class="num">27,333 relaxed / 21,382 durable ops/s (MongoDB 8.2.7)</td>
              <td>Paired ratio: 2.74× relaxed (<code>w:1</code>) and 1.78× durable (<code>command_wal_durable</code> vs. <code>w:1,j:true</code>)</td>
            </tr>
            <tr>
              <td>Indexed Collection Insert &amp; Density (1M)</td>
              <td>1,000,000 docs, batch 16k, 2 secondary indexes (relaxed WAL, <code>host111</code>)</td>
              <td class="num"><strong>1,759,324 docs/s</strong> (<code>template-v1</code>) · <strong>1,736,111 docs/s</strong> (BSON) · <strong>11.9 B/doc</strong> exhaustive / <strong>22.0 B/doc</strong> online</td>
              <td class="num">653,168 docs/s · 156.4 B/doc (SQLite WAL)</td>
              <td>2.69× insert, <strong>13.1× smaller</strong> exhaustive compact (<strong>19.4×</strong> vs. SQLite JSON 231.4 B/doc; <code>fast</code> @ 0 idx hits <strong>7,818,608/s</strong> JSON / <strong>7,112,376/s</strong> <code>template-v1</code> / <strong>6,706,908/s</strong> BSON &amp; 1,801,477/s BSON @ 2 idx; <code>durable</code> <strong>1,114,703/s</strong> BSON @ 2 idx, <strong>4.18×</strong> SQLite WAL FULL)</td>
            </tr>
            <tr>
              <td>Collection Reads &amp; Concurrency</td>
              <td>2 secondary indexes, <code>GOMAXPROCS=12</code></td>
              <td class="num"><strong>4.94M ops/s</strong> concurrent primary (0 B/op)</td>
              <td class="num">242,014 single-driver ops/s (SQLite native)</td>
              <td>Single-driver primary: 1,098,780 vs. 242,014 ops/s; non-unique secondary: 214,961 vs. 45,455 ops/s</td>
            </tr>
            <tr>
              <td>Vector Server Matched-Recall (Networked)</td>
              <td>100k × 128d cosine, topK=10, c=32</td>
              <td class="num"><strong>10,853 QPS</strong> · 4.87 ms p95 (.9525 recall)</td>
              <td class="num">2,257 QPS · 25.41 ms p95 (Milvus, .9210) · 3,746 QPS (pgvector)</td>
              <td>Networked single TreeDB daemon vs. Milvus Standalone + etcd + MinIO; in-process hits 42,183 QPS / 0.37 ms</td>
            </tr>
            <tr>
              <td>Same-Machine 500K × 768d Vectors</td>
              <td>Shared 6-CPU budget, SQ8 + FP32 rerank, topK=10</td>
              <td class="num"><strong>1,041 (1c) / 2,522 (6c) QPS</strong> @ 97.50%</td>
              <td class="num">874 (1c) / 2,197 (6c) QPS @ 95.55% (Qdrant 1.19 gRPC)</td>
              <td>End-to-end Python clients across 36 counterbalanced warm windows; Cohere 1M c6i.8xlarge hits 16,532 QPS @ .9809</td>
            </tr>
            <tr>
              <td>Persisted Vector Search vs. In-Memory USearch</td>
              <td>10k × 64d exact FP32, M=16, efSearch=128, topK=10 (8 CPUs)</td>
              <td class="num"><strong>98,357 ops/s</strong> (8c) · 15,296 (1c) · <strong>0 B/op</strong></td>
              <td class="num">84,610 ops/s (8c) · 12,503 (1c) · 136 B/op (USearch v2.25.2)</td>
              <td>Warmed persisted <code>column_graph</code> vs. pure in-memory USearch; Hybrid <code>text-v2</code> + scalar filter reaches 17,673 ops/s (0 docs fetched)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Scale note:</strong> Mongo API and Indexed Collection benchmarks above measure <strong>1,000,000 entries (<code>1M</code>)</strong> under <code>--tier large</code> on bare-metal <code>host111</code> (<code>snissn/gomap@e20103db2</code>). <a class="link-action" href="https://github.com/snissn/gomap/blob/main/docs/benchmarks/s35_deep_bench_refresh_2026-12-09.md" target="_blank" rel="noopener">Full 1M benchmark report</a>.</p>

      <div class="tactile-card" id="vector-quantized-codecs" style="margin-top:1.75rem;">
        <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>Quantized Vector Codecs · Real Cohere 768D · Zen 5 AVX-512 &amp; Apple M3 SDOT</div>
        <h3 class="tactile-card-title">Quantized HNSW Codecs &amp; Zero-Heap Filtered ANN (<code>Cohere 500k×768D</code> &amp; <code>1M×768D</code>)</h3>
        <p class="tactile-card-sub">Persisted <code>column_graph</code> quantized score planes (<code>snissn/gomap</code> post-Wave 6: <code>#6890</code> direct-binary <code>BulkInsertFloat32Vectors</code>, <code>#6888</code> lock-free <code>PrepareVectorOrdinalFilter</code> ordinal-bitset filtered ANN, <code>#6889</code> DC-preserving exact-dimension FWHT-rotated <code>sq4</code>, plus Wave 4–5 AVX-512 16-wide FP32 FMA <code>#6685</code>, lock-free <code>q_only</code> 8T scaling <code>#6692</code>, and SIMD HNSW build <code>#6754</code>) measured on exclusive bare-metal <code>host111</code> (AMD Ryzen 7 9700X Zen 5, 8C/16T, AVX-512 VNNI, 29 GiB RAM, NVMe; real Cohere Wikipedia <code>500k×768D</code> embeddings, cosine, <code>topK=10</code>, <code>ef=128</code>, <code>rerank=40</code>, <code>M=16</code>, <code>efConst=100</code>).</p>
        <div class="stat-tray stat-tray--4 stat-tray--plain" style="margin:1rem 0 1.25rem;" aria-label="Quantized vector codec highlights">
          <div class="stat-tray-item">
            <strong>28,033 QPS</strong>
            <span>8T Cohere <code>500k×768D</code> (FWHT <code>sq4</code>; <strong>27,033 QPS</strong> @ <code>0.9700</code> reranked, <code>4.08×</code> vs. <code>fp32</code>)</span>
          </div>
          <div class="stat-tray-item">
            <strong>44,502 QPS</strong>
            <span>8T <code>1%</code> ordinal-filtered <code>500k×768D</code> (<code>scalar_u8_alpha</code>, <code>79 µs</code> p50; <strong>38,198 QPS</strong> @ <code>1.0000</code> reranked)</span>
          </div>
          <div class="stat-tray-item">
            <strong>6.67–18.9s</strong>
            <span><code>500k×768D</code> binary bulk ingest (<code>#6890</code>, CommandWAL durable, <code>18×–50×</code> vs. <code>5m36s</code> JSON)</span>
          </div>
          <div class="stat-tray-item">
            <strong>7.68×</strong>
            <span>Smaller score plane (FWHT <code>sq4</code>: <code>191 MiB</code> vs. <code>1.43 GiB</code> @ 500k; <code>0.9700</code> Recall@10 reranked)</span>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Codec / Tier (Cohere <code>500k×768D</code>)</th>
                <th class="num">Plane (vs. FP32)</th>
                <th class="num">Unfiltered 8T QPS (Recall@10)</th>
                <th class="num">10% / 1% Ordinal-Filtered 8T QPS (p50, Recall@10)</th>
                <th>When to Use (Measured Trade-Off)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong><code>fp32</code></strong> (exact)</td>
                <td class="num"><code>1,465 MiB</code> (1.00×)</td>
                <td class="num">6,632 QPS (<code>0.9720</code>)</td>
                <td class="num">860 (<code>3.10 ms</code>) / 21,536 QPS (<code>253 µs</code>, <code>1.0000</code>)</td>
                <td>Exact ground-truth baseline &amp; authoritative rerank source; doc-ID filtered hits <code>665</code> (<code>5.48 ms</code>) @ 10% and <code>12,824</code> (<code>394 µs</code>) @ 1%.</td>
              </tr>
              <tr>
                <td><strong><code>float16</code></strong> (<code>q_only</code> / rerank)</td>
                <td class="num"><code>736 MiB</code> (1.99×)</td>
                <td class="num"><strong>11,842</strong> / 11,914 QPS (<code>0.9715</code> / <code>0.9720</code>)</td>
                <td class="num">1,579 (<code>2.38 ms</code>) / 31,847 QPS (<code>151 µs</code>, <code>1.0000</code>)</td>
                <td>Near-exact precision without rerank (<code>0.0005</code> Recall@10 delta vs. <code>fp32</code> on Cohere 500k unfiltered; <code>1.0000</code> reranked) at <code>~2×</code> less RAM.</td>
              </tr>
              <tr>
                <td><strong><code>scalar_u8_alpha</code></strong> (<code>q_only</code> / rerank, default)</td>
                <td class="num"><code>370 MiB</code> (3.96×)</td>
                <td class="num">22,673 / <strong>25,783 QPS</strong> (<code>0.9400</code> / <strong><code>0.9715</code></strong>)</td>
                <td class="num"><strong>3,336</strong> (<code>1.23 ms</code>) / <strong>38,198 QPS</strong> (<code>88 µs</code>, <strong><code>1.0000</code></strong>)</td>
                <td><strong>Recommended default:</strong> <code>~4×</code> smaller plane, <code>3.89×</code> faster 8T cosine with exact <code>fp32</code> Recall@10 parity (<code>0.9715</code>); <code>44,502</code> 8T QPS (<code>79 µs</code>) on 1% ordinal-filtered <code>q_only</code>, <code>18,518</code> 8T QPS @ <code>1M×768D</code>, and <code>152,870</code> 8T QPS @ <code>100k×128D</code>.</td>
              </tr>
              <tr>
                <td><strong><code>sq4</code></strong> (FWHT-rotated asymmetric, <code>q_only</code> / rerank)</td>
                <td class="num"><strong><code>191 MiB</code> (7.68×)</strong></td>
                <td class="num"><strong>28,033</strong> / <strong>27,033 QPS</strong> (<code>0.8215</code> / <strong><code>0.9700</code></strong>)</td>
                <td class="num"><strong>3,518</strong> (<code>1.51 ms</code>) / <strong>37,444 QPS</strong> (<code>119 µs</code>, <strong><code>1.0000</code></strong>)</td>
                <td><strong>Max density &amp; 8T throughput:</strong> DC-preserving exact-dimension FWHT (<code>#6889</code>, zero padding) lifted real Cohere 500k Recall@10 by <strong><code>+23.95 pts</code></strong> (<code>q_only</code>: <code>0.5820 → 0.8215</code>) and <strong><code>+11.80 pts</code></strong> (<code>rerank40</code>: <code>0.8520 → 0.9700</code>, within <code>0.0020</code> of <code>fp32</code>) at <code>7.68×</code> compression.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="note-line"><strong>Hardware SIMD, bulk ingest &amp; filtered ANN:</strong> Zen 5 runtime-dispatched AVX-512 VNNI (<code>#6628</code>) speeds up <code>DotSQ4Int8QueryBatch4</code> by <strong>5.61×</strong> @ <code>1536D</code> (<code>136.1 → 24.25 ns</code>); AVX-512 16-wide FP32 FMA (<code>#6685</code>) speeds up <code>DotFloat16Fast</code> (<strong>1.84×</strong>, <code>19.82 ns</code>), <code>DotBFloat16Fast/batch4</code> (<strong>1.88×</strong>, <code>65.77 ns</code>), and asymmetric <code>L2SQ4AsymFast/batch4</code> (<strong>1.88×</strong>, <code>174.2 ns</code>); Apple M3 ARM64 <code>SDOT</code> (<code>#6600</code>) delivers <strong>1.83×–2.63×</strong>. Wave 6 replaced JSON ASCII vector parsing with direct-binary <code>BulkInsertFloat32Vectors</code> (<code>#6890</code>; <code>500k×768D</code> CommandWAL-durable ingest dropped from <code>5m36s → 6.67–18.93s</code>, HNSW + 3 quantized planes rebuild in <code>1m40s</code>), added lock-free reusable <code>PrepareVectorOrdinalFilter</code> (<code>#6888</code>; <code>10%</code> filtered p50 dropped <code>3.34 → 1.23 ms</code> and <code>1%</code> filtered hit <code>79–88 µs</code> / <code>38k–44.5k</code> 8T QPS @ <code>1.0000</code> recall), and added exact-dimension FWHT rotation for <code>sq4</code> (<code>#6889</code>; <code>~2.8 µs</code> / <code>0 allocs</code> query rotation, lifting <code>sq4 (rerank40)</code> to <code>0.9700</code> Recall@10 on real Cohere <code>500k×768D</code> while preserving <code>7.68×</code> compression). Wave 7 wired both into SQL multi-row <code>INSERT</code> and <code>query.VectorOrdinalFilterCache</code> (<code>#6952</code>) and bumped <code>snissn/treedb-repo-mcp#388</code>.</p>
        <h4 style="margin:1.25rem 0 0.5rem;font-size:0.95rem;">Loopback HTTP Head-to-Head: TreeDB (<code>gomap@f119384</code>, Wave 8) vs. Qdrant <code>1.20.3</code> (Real Cohere <code>500k×768D</code>, <code>host111</code> Zen 5, <code>M=16</code>, <code>efConst=100</code>, <code>efSearch=128</code>)</h4>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Workload (Loopback HTTP, 8T Go Client)</th>
                <th class="num">TreeDB <code>scalar_u8</code> / FWHT <code>sq4</code> (rerank40)</th>
                <th class="num">Qdrant <code>1.20.3</code> <code>scalar_int8</code> (rescore)</th>
                <th class="num">TreeDB <code>fp32</code> vs. Qdrant <code>fp32</code></th>
                <th>Head-to-Head Outcome</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Unfiltered (<code>200</code> queries)</strong></td>
                <td class="num"><strong>8,977</strong> (<code>0.245 ms</code>, <code>0.9720</code>) / <strong>9,527 QPS</strong> (<code>0.298 ms</code>, <code>0.9690</code>)</td>
                <td class="num">2,366 QPS (<code>0.706 ms</code>, <code>0.9860</code>)</td>
                <td class="num"><strong>4,989</strong> (<code>0.472 ms</code>) vs. 589 QPS (<code>2.026 ms</code>)</td>
                <td><strong>3.79×–4.03× higher 8T QPS</strong> (<code>2.37×–2.88×</code> lower p50) vs. Qdrant <code>scalar_int8</code>; <strong>8.47× higher 8T QPS</strong> on <code>fp32</code>.</td>
              </tr>
              <tr>
                <td><strong>10% Filtered (<code>50,000</code> matches, ACORN-1 <code>#6954</code>)</strong></td>
                <td class="num"><strong>9,307</strong> (<code>0.519 ms</code>, <code>0.9920</code>) / <strong>9,454 QPS</strong> (<code>0.595 ms</code>, <code>0.9920</code>)</td>
                <td class="num">4,634 QPS (<code>0.565 ms</code>, <code>0.9960</code>)</td>
                <td class="num"><strong>4,092</strong> (<code>0.914 ms</code>) vs. 1,410 QPS (<code>1.368 ms</code>)</td>
                <td><strong>2.01×–2.04× higher 8T QPS</strong> vs. Qdrant <code>scalar_int8</code> (<code>3.01×</code> speedup vs. Wave 7 via ACORN-1 2-hop expansion); <strong>2.90× higher 8T QPS</strong> on <code>fp32</code>.</td>
              </tr>
              <tr>
                <td><strong>1% Filtered (<code>5,000</code> matches)</strong></td>
                <td class="num"><strong>46,246</strong> (<code>0.125 ms</code>, <code>1.0000</code>) / <strong>37,595 QPS</strong> (<code>0.159 ms</code>, <code>1.0000</code>)</td>
                <td class="num">17,160 QPS (<code>0.211 ms</code>, <code>1.0000</code>)</td>
                <td class="num"><strong>19,148</strong> (<code>0.272 ms</code>) vs. 8,739 QPS (<code>0.346 ms</code>)</td>
                <td><strong>2.19×–2.69× higher 8T QPS</strong> (<code>1.69×</code> lower p50) at identical <code>1.0000</code> Recall@10.</td>
              </tr>
              <tr>
                <td><strong>Bulk Ingest + HNSW Build (<code>500k×768D</code>)</strong></td>
                <td class="num"><code>9.87–19.5s</code> ingest · <code>1m28.7s</code> rebuild (<code>#6955</code>, HNSW + <code>u8</code> + <code>sq4</code>)</td>
                <td class="num"><code>17.38 s</code> upsert · <strong><code>56.6 s</code></strong> total (<code>scalar_int8</code>)</td>
                <td class="num"><code>1m48.3s</code> total vs. <strong><code>1m24.2s</code></strong> (<code>fp32</code>)</td>
                <td>Wave 8 parallel HNSW build (<code>#6955</code>) cut rebuild <code>1.41×</code> (<code>2m04.7s → 1m28.7s</code> building HNSW + 2 quantized planes); honest remaining edge for Qdrant on single-plane indexing time.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="tactile-card" id="treedb-inside-gortex" style="margin-top:1.75rem;">
        <div class="agents-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>TreeDB Inside · Embedded SQLite Replacement</div>
        <h3 class="tactile-card-title">Replacing <code>modernc.org/sqlite</code> in Gortex (<code>store_treedb</code>)</h3>
        <p class="tactile-card-sub">Drop-in pure-Go <code>store.Store</code> backend (<a class="link-action" href="https://github.com/snissn/gortex/tree/203233beb" target="_blank" rel="noopener"><code>snissn/gortex@203233beb</code></a> + <code>snissn/gomap@2ac34f512</code>: key-elided v2 edge codec, pointer-only <code>prefEdgeKind</code>/<code>prefEdgeUnres</code>, <code>OptionsForEmbedded</code> + ZSTD block compression) passing <strong>100% of <code>storetest.RunConformance</code></strong>, delivering <strong>2–11.5× core-store speedups</strong> with zero <code>SQLITE_BUSY</code> stalls, and compacting to a <strong>3.46×–5.30× smaller post-compacted DB</strong> than post-<code>VACUUM</code> SQLite (<code>13.8</code> vs. <code>47.8 MB</code> on <code>gin</code>; <code>56.0</code> vs. <code>297.0 MB</code> on <code>nestjs</code>). Measured on bare-metal <code>host185</code> (12-core Linux x86_64, 31 GiB RAM, NVMe) via <code>bench/perf --backend sqlite|treedb</code> comparing SQLite WAL (<code>synchronous=NORMAL</code>) against TreeDB (<code>RelaxedSync</code>).</p>
        <div class="stat-tray stat-tray--4 stat-tray--plain" style="margin:1rem 0 1.25rem;" aria-label="Gortex store_treedb highlights">
          <div class="stat-tray-item">
            <strong>3.46×–5.30×</strong>
            <span>Smaller post-compacted DB (<code>gin</code> &amp; <code>nestjs</code>)</span>
          </div>
          <div class="stat-tray-item">
            <strong>11.5×</strong>
            <span>Point <code>GetNode</code></span>
          </div>
          <div class="stat-tray-item">
            <strong>7.79×</strong>
            <span>Unresolved edge scan</span>
          </div>
          <div class="stat-tray-item">
            <strong>3.21×</strong>
            <span>8R+1W concurrent writes</span>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Core Store Operation</th>
                <th class="num"><code>store_treedb</code> vs. <code>modernc.org/sqlite</code></th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Conformance Suite</strong> (<code>storetest.RunConformance</code>)</td>
                <td class="num"><strong>100% PASS</strong></td>
                <td>Full drop-in behavioral parity on Gortex's core <code>store.Store</code> contract</td>
              </tr>
              <tr>
                <td><strong>Bulk Ingest</strong></td>
                <td class="num"><strong>2.19× faster</strong></td>
                <td>Batched COW B+Tree writes without SQLite WAL single-writer stalls</td>
              </tr>
              <tr>
                <td><strong>Single Point Lookup</strong> (<code>GetNode</code>)</td>
                <td class="num"><strong>11.5× faster</strong></td>
                <td>Direct ordered B+Tree lookup</td>
              </tr>
              <tr>
                <td><strong>Batched Point Lookup</strong> (<code>GetNodesByIDs</code>, 64)</td>
                <td class="num"><strong>4.48× faster</strong></td>
                <td>Multi-key batch retrieval</td>
              </tr>
              <tr>
                <td><strong>Unresolved Edge Scan</strong> (<code>EdgesWithUnresolvedTarget</code>)</td>
                <td class="num"><strong>7.79× faster</strong></td>
                <td>Secondary index scan over unresolved graph edges</td>
              </tr>
              <tr>
                <td><strong>3-Hop Graph Traversal</strong> (BFS)</td>
                <td class="num"><strong>3.15× faster</strong></td>
                <td>Adjacency traversal without SQLite statement overhead</td>
              </tr>
              <tr>
                <td><strong>8R + 1W Concurrent Contention</strong></td>
                <td class="num"><strong>3.21× writes · 3.06× smaller disk</strong></td>
                <td>Zero <code>SQLITE_BUSY</code> stalls; <code>27.1 MB</code> vs. <code>83.2 MB</code> on disk</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h4 style="margin:1.25rem 0 0.5rem; font-size:0.98rem;">End-to-End <code>bench/perf</code> Pre- vs. Post-Compacted Storage (<code>host185</code> exclusive bare-metal, <code>snissn/gortex@203233beb</code> + <code>gomap@2ac34f512</code>)</h4>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Corpus (Files · Nodes/Edges)</th>
                <th class="num"><code>store_sqlite</code> Pre → Post (<code>VACUUM</code> + WAL truncate)</th>
                <th class="num"><code>store_treedb</code> v2 Pre → Post (<code>CompactStorage</code>)</th>
                <th class="num">Post-Compacted Delta</th>
                <th><code>bench/perf</code> Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong><code>di/nestjs</code></strong> (32f · 251n/587e)</td>
                <td class="num"><code>3.0 → 1.6 MB</code> (<code>41.8 ms</code>)</td>
                <td class="num"><code>5.1 → 4.4 MB</code> (<code>462.8 ms</code>)</td>
                <td class="num"><code>1.00 MB</code> <code>index.db</code> + 1 WAL seg</td>
                <td>TreeDB sweeps latency: <code>2.0</code> vs <code>2.6 ms</code> search p95, <strong><code>0.19</code> vs <code>0.90 ms</code> impact p95 (<code>4.7×</code> faster)</strong>, <code>106.7</code> vs <code>123.2 ms</code> incremental</td>
              </tr>
              <tr>
                <td><strong><code>gin</code></strong> (124f · 9,313n/55,840e)</td>
                <td class="num"><code>269.8 → 47.8 MB</code> (<code>394.8 ms</code>)</td>
                <td class="num"><code>163.0 → 13.8 MB</code> (<code>1.65 s</code>)</td>
                <td class="num"><strong>3.46× smaller (-71.1%)</strong></td>
                <td>Cold-index <strong><code>3.49 s</code></strong> vs. <code>3.73 s</code> SQLite; compact <strong><code>8.31×</code> faster</strong> than prior <code>13.71 s</code>; impact p95 <strong><code>5.9</code> vs. <code>7.0 ms</code></strong></td>
              </tr>
              <tr>
                <td><strong><code>nestjs</code></strong> (2,803f · 44,147n/211,499e)</td>
                <td class="num"><code>449.3 → 297.0 MB</code> (<code>1.86 s</code>)</td>
                <td class="num"><strong><code>62.8 → 56.0 MB</code></strong> (<code>3.55 s</code>)</td>
                <td class="num"><strong>5.30× smaller (-81.1%)</strong></td>
                <td>Pre-compacted is <strong><code>7.15×</code> smaller</strong> than SQLite; post-compacted saves <strong><code>241 MB</code></strong>; compact <strong><code>15.68×</code> faster</strong> than prior <code>55.65 s</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="note-line" style="margin-top:0.85rem;"><strong>Honest caveats:</strong> <code>CompactStorage</code> is <code>8.3×–15.7×</code> faster than our prior run, but still slower than SQLite <code>VACUUM</code> (<code>462.8 ms</code> vs. <code>41.8 ms</code> on <code>di/nestjs</code>, <code>1.65 s</code> vs. <code>394.8 ms</code> on <code>gin</code>, and <code>3.55 s</code> vs. <code>1.86 s</code> on <code>nestjs</code>). Tiny DBs like <code>di/nestjs</code> (<code>&lt;0.7 MB</code> live) now keep <code>index.db</code> at <code>1.00 MB</code> (<code>gomap#6416</code>), with the remaining <code>~3.4 MB</code> in a single preallocated CommandWAL segment (shrinking the embedded WAL segment floor is in progress); on macOS (<code>darwin</code>), <code>leaf-generation-pack</code> skips packing until direct-in-destination creation lands (<code>snissn/gomap#6749</code>).</p>
      </div>
    </section>

    <section class="kit-section kit-section--ruled" id="compat-adapters" data-suite="compat">
      <div class="kit-section-head">
        <span class="eyebrow">07 · Drop-In Compatibility Adapters (ES-Compat, server-memory &amp; mem0)</span>
        <h2 class="kit-section-title">OpenSearch 2.19.0, <code>@modelcontextprotocol/server-memory</code> &amp; <code>mem0</code> head-to-head.</h2>
        <p class="kit-section-lead">Reproducible single-binary bake-offs on idle <code>host111</code> (<code>v0.16.0</code>: <code>snissn/treedb-repo-mcp</code> <code>52431f57</code> + <code>snissn/gomap@4baa97d4</code>; Wave 11 baselines on <code>6a62d934</code> + <code>caefd342</code>) comparing TreeDB's opt-in <code>--enable-es-compat</code> HTTP subset against single-node OpenSearch 2.19.0 across <strong>10k, 100k, and 1,000,000 docs</strong> (100% hit parity at every scale), <code>memory-serve --compat=server-memory</code> against the official JSON-file reference server from <strong>1k to 1,000,000 entities + relations</strong> (100% TreeDB-native with zero sidecar indexes, WAL crash-durable <code>ProfileCommandWALDurable</code> writes, native <code>TextAnalyzerTrigram</code> + <code>text_v2</code> AND block-skip indexing, and optional <code>--auto-compact-interval</code>), and <strong>"TreeDB Inside" <code>mem0</code> Unified Vector + Graph</strong> (<code>--enable-mem0-api</code>, lazy-HNSW + <code>scalar_u8</code> <code>quantized_rerank</code> + <code>DeclaredScalarFilter</code>) against a 2-store SQLite+JSON baseline across <strong>1k, 10k, and 50k</strong> memories.</p>
      </div>

      <h3 style="margin:0 0 0.75rem; font-size:1.05rem;">7a. ES-Compatible HTTP (<code>--enable-es-compat</code>) vs. Single-Node OpenSearch 2.19.0 (10k / 100k / 1,000,000 docs, 100% hit parity, <code>track_total_hits: true</code>, identical <code>PUT /&lt;index&gt;</code> mappings)</h3>
      <div class="tactile-table-wrap">
        <table class="tactile-table table--sticky-col">
          <thead>
            <tr>
              <th>Metric</th>
              <th class="num">TreeDB (<code>--enable-es-compat</code>)</th>
              <th class="num">OpenSearch 2.19.0 (Docker)</th>
              <th>Delta &amp; Honest Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr class="table-group-row"><th colspan="4" scope="colgroup">10,000 docs (1×)</th></tr>
            <tr>
              <td><code>/_bulk</code> Ingest</td>
              <td class="num">32,561 docs/s (0.31 s)</td>
              <td class="num"><strong>40,149 docs/s (0.25 s)</strong></td>
              <td>OpenSearch 1.23× faster bulk ingest at 10k</td>
            </tr>
            <tr class="is-highlight">
              <td><code>match_filter</code> (p50 / p95)</td>
              <td class="num"><strong>0.49 / 0.63 ms</strong></td>
              <td class="num">1.43 / 3.23 ms</td>
              <td><strong>2.9× faster p50</strong> (<strong>5.1× p95</strong>), 100% hit parity</td>
            </tr>
            <tr class="is-highlight">
              <td><code>bigint_range</code> (p50 / p95)</td>
              <td class="num"><strong>0.17 / 0.31 ms</strong></td>
              <td class="num">0.98 / 1.48 ms</td>
              <td><strong>5.8× faster p50</strong> via secondary index + <code>exactCovered</code></td>
            </tr>
            <tr class="is-highlight">
              <td><code>array_range</code> (<code>3,950</code> hits)</td>
              <td class="num"><strong>0.26 / 0.45 ms</strong></td>
              <td class="num">0.89 / 1.20 ms</td>
              <td><strong>3.4× faster p50</strong>, exact deduplicated hit parity</td>
            </tr>
            <tr class="is-highlight">
              <td>Memory (RSS / Container)</td>
              <td class="num"><strong>255.6 MiB</strong></td>
              <td class="num">2,735.1 MiB</td>
              <td><strong>10.7× lower RAM</strong> (1 binary vs. 2g-heap JVM)</td>
            </tr>
            <tr>
              <td>Disk (Uncomp / WAL-Excl / Compact)</td>
              <td class="num num--stack">3.43 / 3.43 / 3.43 MiB<span class="cell-sub">(0.06 s)</span></td>
              <td class="num"><strong>0.86 MiB</strong></td>
              <td>OpenSearch 4.0× smaller on disk at 10k</td>
            </tr>

            <tr class="table-group-row"><th colspan="4" scope="colgroup">100,000 docs (10×)</th></tr>
            <tr>
              <td><code>/_bulk</code> Ingest</td>
              <td class="num">38,246 docs/s (2.62 s)</td>
              <td class="num"><strong>73,998 docs/s (1.35 s)</strong></td>
              <td>OpenSearch 1.94× faster bulk ingest at 100k</td>
            </tr>
            <tr class="is-highlight">
              <td><code>match_filter</code> (p50 / p95)</td>
              <td class="num"><strong>1.48 / 1.84 ms</strong></td>
              <td class="num">1.79 / 4.41 ms</td>
              <td><strong>1.21× faster p50 / 2.4× p95</strong>, 100% hit parity</td>
            </tr>
            <tr class="is-highlight">
              <td><code>bigint_range</code> (p50 / p95)</td>
              <td class="num"><strong>0.13 / 0.17 ms</strong></td>
              <td class="num">0.97 / 1.45 ms</td>
              <td><strong>7.5× faster p50</strong> — sub-ms O(log N) range lookup</td>
            </tr>
            <tr>
              <td><code>array_range</code> (<code>39,500</code> hits)</td>
              <td class="num">1.23 / <strong>1.44 ms</strong></td>
              <td class="num"><strong>1.03</strong> / 1.78 ms</td>
              <td>OpenSearch 1.19× faster p50; TreeDB faster p95; exact parity</td>
            </tr>
            <tr class="is-highlight">
              <td>Memory (RSS / Container)</td>
              <td class="num"><strong>642.2 MiB</strong></td>
              <td class="num">2,727.9 MiB</td>
              <td><strong>4.25× lower RAM</strong></td>
            </tr>
            <tr>
              <td>Disk (Uncomp / WAL-Excl / Compact)</td>
              <td class="num num--stack">28.32 / 28.32 / 27.82 MiB<span class="cell-sub">(0.28 s)</span></td>
              <td class="num"><strong>8.46 MiB</strong></td>
              <td>OpenSearch 3.3× smaller on disk at 100k</td>
            </tr>

            <tr class="table-group-row"><th colspan="4" scope="colgroup">1,000,000 docs (100×)</th></tr>
            <tr>
              <td><code>/_bulk</code> Ingest</td>
              <td class="num">38,403 docs/s (26.04 s)</td>
              <td class="num"><strong>96,389 docs/s (10.38 s)</strong></td>
              <td>OpenSearch 2.5× faster bulk ingest at 1M</td>
            </tr>
            <tr>
              <td><code>match_filter</code> (p50 / p95)</td>
              <td class="num">13.57 / 14.78 ms</td>
              <td class="num"><strong>5.84 / 8.57 ms</strong></td>
              <td>OpenSearch 2.3× faster p50; 100% parity</td>
            </tr>
            <tr class="is-highlight">
              <td><code>bigint_range</code> (p50 / p95)</td>
              <td class="num"><strong>0.13 / 0.21 ms</strong></td>
              <td class="num">1.04 / 1.39 ms</td>
              <td><strong>8.0× faster p50 / 6.6× p95</strong> — O(log N) stays 0.13 ms</td>
            </tr>
            <tr>
              <td><code>array_range</code> (<code>395,000</code> hits)</td>
              <td class="num"><strong>11.23 / 12.00 ms</strong></td>
              <td class="num"><strong>2.36 / 7.72 ms</strong></td>
              <td><strong>1.81× faster p50 / 3.97× p95</strong> vs. Wave 11 (<code>#6445</code> bitset); OpenSearch leads on 395k hits</td>
            </tr>
            <tr class="is-highlight">
              <td>Memory (RSS / Container)</td>
              <td class="num"><strong>1,123.3 MiB</strong></td>
              <td class="num">4,855.8 MiB</td>
              <td><strong>4.32× lower RAM</strong> (<strong>3.65 GiB saved</strong>) at 1M</td>
            </tr>
            <tr>
              <td>Disk (Uncomp / WAL-Excl / Compact)</td>
              <td class="num num--stack">279.29 / 279.29 / 279.73 MiB<span class="cell-sub">(0.59 s)</span></td>
              <td class="num"><strong>84.31 MiB</strong></td>
              <td>OpenSearch 3.3× smaller on disk at 1M</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Honest trade-off:</strong> Measured on exclusive <code>host111</code> (<code>linux/amd64</code>, AMD Ryzen 7 9700X, Go <code>1.26</code>, <code>snissn/treedb-repo-mcp@f0f5a32</code> + <code>snissn/gomap@8926faf7</code>, including <code>snissn/gomap#6445</code> L2-resident 512 KiB dense-ID bitset dedup — <strong>2.94× faster</strong> <code>BenchmarkWave10SeenIDSet400k</code>: <code>6.733 ms → 2.294 ms/op</code>, <code>0 allocs/op</code> — cutting 1M <code>array_range</code> from <code>20.35 / 47.59 ms</code> to <strong>11.23 / 12.00 ms</strong>) across 10k (<code>--iters 200 --es-heap 2g</code>), 100k (<code>--iters 200 --es-heap 2g</code>), and 1,000,000 docs (<code>--iters 100 --es-heap 4g</code>) with <code>track_total_hits: true</code> and identical <code>PUT /&lt;index&gt;</code> numeric/keyword mappings against ephemeral <code>opensearchproject/opensearch:2.19.0</code> Docker (100% hit parity at all three scales). TreeDB delivers <strong>4.25×–10.7× lower RAM</strong> (<code>1,123.3</code> vs. <code>4,855.8 MiB</code> at 1M, <strong>3.65 GiB saved</strong>), <strong>5.8×–8.0× faster</strong> <code>bigint_range</code> (<code>0.13–0.17 ms</code> p50), and sweeps all 3 queries at 10k (plus <code>match_filter</code>, <code>bigint_range</code> &amp; <code>array_range</code> p95 at 100k), while OpenSearch leads <code>/_bulk</code> throughput, 1M <code>array_range</code> (<code>2.36</code> vs. <code>11.23 ms</code> on 395k hits), 1M <code>match_filter</code> (<code>5.84</code> vs. <code>13.57 ms</code>), and on-disk footprint (<code>84.31</code> vs. <code>279.29 / 279.73 MiB</code> at 1M).</p>

      <h3 style="margin:1.75rem 0 0.75rem; font-size:1.05rem;">7b. Drop-In <code>memory-serve --compat=server-memory</code> vs. <code>@modelcontextprotocol/server-memory</code> v2.2.2 (1k → 1,000,000 Entities + Relations, <code>--compact-mode auto</code>)</h3>
      <div class="tactile-table-wrap">
        <table class="tactile-table table--sticky-col">
          <thead>
            <tr>
              <th>Scale · Server</th>
              <th class="num">Bulk</th>
              <th class="num"><code>add_obs</code> p50/p95</th>
              <th class="num"><code>search</code> p50/p95</th>
              <th class="num"><code>open</code> p50/p95</th>
              <th class="num">RSS · Disk (Uncomp / WAL-Excl / Compact)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1k · TreeDB</strong><span class="cell-sub"><code>--compat=server-memory</code></span></td>
              <td class="num">0.16 s</td>
              <td class="num">8.24 / 12.97 ms</td>
              <td class="num"><strong>0.53 / 0.84 ms</strong></td>
              <td class="num"><strong>0.11 / 0.13 ms</strong></td>
              <td class="num num--stack"><strong>199.6 MiB</strong> RSS<span class="cell-sub">32.06 / 28.05 / <strong>4.80 MiB</strong> (1.18 s)</span></td>
              <td><strong>PASS (50/50, 50/50)</strong></td>
            </tr>
            <tr>
              <td>1k · <code>server-memory</code><span class="cell-sub">v2.2.2 JSONL</span></td>
              <td class="num"><strong>0.14 s</strong></td>
              <td class="num"><strong>2.74 / 3.91 ms</strong></td>
              <td class="num">1.80 / 2.20 ms</td>
              <td class="num">1.66 / 1.87 ms</td>
              <td class="num num--stack">216.8 MiB RSS<span class="cell-sub"><strong>0.30 MiB</strong></span></td>
              <td>FAIL (0/50, 0/50)</td>
            </tr>
            <tr class="is-highlight">
              <td><strong>10k · TreeDB</strong><span class="cell-sub"><code>--compat=server-memory</code></span></td>
              <td class="num"><strong>1.29 s</strong></td>
              <td class="num"><strong>8.16 / 16.05 ms</strong></td>
              <td class="num"><strong>0.42 / 0.86 ms</strong></td>
              <td class="num"><strong>0.10 / 0.12 ms</strong></td>
              <td class="num num--stack"><strong>222.2 MiB</strong> RSS<span class="cell-sub">37.29 / 33.29 / <strong>6.04 MiB</strong> (1.45 s)</span></td>
              <td><strong>PASS (50/50, 50/50)</strong></td>
            </tr>
            <tr>
              <td>10k · <code>server-memory</code><span class="cell-sub">v2.2.2 JSONL</span></td>
              <td class="num">2.03 s</td>
              <td class="num">26.52 / 30.18 ms</td>
              <td class="num">17.65 / 27.17 ms</td>
              <td class="num">16.68 / 22.99 ms</td>
              <td class="num num--stack">300.1 MiB RSS<span class="cell-sub"><strong>3.03 MiB</strong></span></td>
              <td>FAIL (0/50, 0/50)</td>
            </tr>
            <tr class="is-highlight">
              <td><strong>25k · TreeDB</strong><span class="cell-sub"><code>--compat=server-memory</code></span></td>
              <td class="num"><strong>3.26 s</strong></td>
              <td class="num"><strong>5.35 / 12.90 ms</strong></td>
              <td class="num"><strong>0.82 / 1.11 ms</strong></td>
              <td class="num"><strong>0.11 / 0.18 ms</strong></td>
              <td class="num num--stack"><strong>264.7 MiB</strong> RSS<span class="cell-sub">80.28 / 68.27 / <strong>8.33 MiB</strong> (2.47 s)</span></td>
              <td><strong>PASS (50/50, 50/50)</strong></td>
            </tr>
            <tr>
              <td>25k · <code>server-memory</code><span class="cell-sub">v2.2.2 JSONL</span></td>
              <td class="num">9.28 s</td>
              <td class="num">71.05 / 122.42 ms</td>
              <td class="num">44.93 / 47.08 ms</td>
              <td class="num">42.50 / 44.51 ms</td>
              <td class="num num--stack">332.7 MiB RSS<span class="cell-sub"><strong>7.58 MiB</strong></span></td>
              <td>FAIL (0/50, 0/50)</td>
            </tr>
            <tr class="is-highlight">
              <td><strong>100k · TreeDB</strong><span class="cell-sub"><code>--compat=server-memory</code></span></td>
              <td class="num"><strong>12.86 s</strong></td>
              <td class="num"><strong>5.91 / 20.97 ms</strong></td>
              <td class="num"><strong>2.20 / 3.12 ms</strong></td>
              <td class="num"><strong>0.12 / 0.21 ms</strong></td>
              <td class="num num--stack"><strong>337.4 MiB</strong> RSS<span class="cell-sub">221.83 / 193.80 / <strong>19.43 MiB</strong> (8.96 s)</span></td>
              <td><strong>PASS (50/50, 50/50)</strong></td>
            </tr>
            <tr>
              <td>100k · <code>server-memory</code><span class="cell-sub">v2.2.2 JSONL</span></td>
              <td class="num">123.01 s</td>
              <td class="num">275.60 / 324.19 ms</td>
              <td class="num">173.44 / 208.10 ms</td>
              <td class="num">163.28 / 195.58 ms</td>
              <td class="num num--stack">607.9 MiB RSS<span class="cell-sub">30.34 MiB</span></td>
              <td>FAIL (0/50, 0/50)</td>
            </tr>
            <tr class="is-highlight">
              <td><strong>250k · TreeDB</strong><span class="cell-sub"><code>--compat=server-memory</code></span></td>
              <td class="num"><strong>37.13 s</strong></td>
              <td class="num"><strong>6.47 / 30.16 ms</strong></td>
              <td class="num"><strong>4.29 / 5.25 ms</strong></td>
              <td class="num"><strong>0.11 / 0.12 ms</strong></td>
              <td class="num num--stack"><strong>424.7 MiB</strong> RSS<span class="cell-sub">444.08 / 384.01 / <strong>40.83 MiB</strong> (24.77 s)</span></td>
              <td><strong>PASS (50/50, 50/50)</strong></td>
            </tr>
            <tr>
              <td>250k · <code>server-memory</code><span class="cell-sub">v2.2.2 JSONL</span></td>
              <td class="num" colspan="6"><em>TIMEOUT (&gt;240s)</em></td>
            </tr>
            <tr class="is-highlight">
              <td><strong>1M · TreeDB</strong><span class="cell-sub">1M + 1M rel</span></td>
              <td class="num"><strong>146.57 s</strong></td>
              <td class="num"><strong>7.97 / 81.44 ms</strong></td>
              <td class="num"><strong>20.58 / 38.50 ms</strong></td>
              <td class="num"><strong>0.12 / 0.22 ms</strong></td>
              <td class="num num--stack"><strong>532.0 MiB</strong> RSS<span class="cell-sub">1,278.03 / 1,089.96 / <strong>238.62 MiB</strong> (24.34 s)</span></td>
              <td><strong>PASS (50/50, 50/50)</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Honest trade-off:</strong> Measured on idle <code>host111</code> (<code>linux/amd64</code>, AMD Ryzen 7 9700X, Go <code>1.26.3</code>, Node <code>v22.22.1</code>, <code>@modelcontextprotocol/server-memory</code> <code>v2.2.2</code>, <code>snissn/treedb-repo-mcp@6a62d934</code> + <code>snissn/gomap@caefd342</code>, <code>--compact-mode auto</code>: <code>maintain</code> for ≤250k, <code>storage</code> for 1M; 1M run uses <code>--batch-size 1000 --skip-official</code>). TreeDB runs 100% natively on persistent B+Tree + secondary edge (<code>src_entity</code>) + native <code>TextAnalyzerTrigram</code> + <code>text_v2</code> AND posting-block candidate pruning indexes with WAL crash-durable <code>ProfileCommandWALDurable</code> writes and zero Go-heap sidecar indexes — delivering <strong>1,361× faster</strong> <code>open_nodes</code>, <strong>78.8× faster</strong> <code>search_nodes</code>, <strong>46.6× faster</strong> durable <code>add_observations</code>, and <strong>9.6× faster</strong> bulk populate at 100k, while compacting to <strong>19.43 MiB</strong> in <code>8.96 s</code> (<strong>11.4× smaller</strong> than uncompacted &amp; <strong>1.56× smaller than the official server's unindexed <code>30.34 MiB</code> JSONL file</strong>). At <strong>1,000,000 entities + 1,000,000 relations</strong>, TreeDB sustains O(1) <code>open_nodes</code> (<strong>0.12 / 0.22 ms</strong>), cuts 1M <code>add_observations</code> p95 tail by <strong>3.5×</strong> (<code>81.44 ms</code> vs. Wave 10's <code>284.97 ms</code>), maintains <strong>PASS (50/50, 50/50)</strong> correctness, uses lower RSS (<strong>532.0 MiB</strong>) than the official server uses at 100k (<code>607.9 MiB</code>; times out &gt;240s at 250k), and compacts to <strong>238.62 MiB</strong> in <code>24.34 s</code> (<strong>5.4× smaller</strong> than uncompacted; periodic background compaction available via <code>memory-serve --auto-compact-interval</code>). Trade-offs: uncompacted on-disk footprint during bulk ingest reaches <code>221.83 MiB</code> (100k) / <code>1,278.03 MiB</code> (1M) before compaction, 1k–25k compacted stores remain larger than flat JSON (<code>4.80–8.33</code> vs. <code>0.30–7.58 MiB</code>), and 1k bulk/<code>add_observations</code> is slightly slower than official (<code>0.16</code> vs. <code>0.14 s</code>; <code>8.24 / 12.97</code> vs. <code>2.74 / 3.91 ms</code>). Harness: <code>examples/server-memory-bench/run_server_memory_bench.sh</code>.</p>

      <h3 style="margin:1.75rem 0 0.75rem; font-size:1.05rem;">7c. "TreeDB Inside" <code>mem0</code> Unified Vector + Graph (<code>--enable-mem0-api</code>) vs. 2-Store Baseline (1k / 10k / 50k, 100% Hit Parity)</h3>
      <div class="tactile-table-wrap">
        <table class="tactile-table table--sticky-col">
          <thead>
            <tr>
              <th>Scale · Stack</th>
              <th class="num">Ingest</th>
              <th class="num">Vector p50 / p95</th>
              <th class="num">Graph p50 / p95</th>
              <th class="num">RSS · Disk (Uncomp / WAL-Excl / Compact)</th>
              <th>Delta &amp; Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr class="is-highlight">
              <td><strong>1k · TreeDB Unified</strong><span class="cell-sub">1 binary, HTTP, <code>f0f5a32</code></span></td>
              <td class="num">0.494 s</td>
              <td class="num">0.28 / 0.43 ms</td>
              <td class="num"><strong>0.14 / 0.19 ms</strong></td>
              <td class="num num--stack"><strong>136.5 MiB</strong> RSS<span class="cell-sub">9.88 / 5.88 / <strong>2.60 MiB</strong> (0.43 s)</span></td>
              <td><strong>2.6× faster graph</strong> · <strong>249.5× smaller</strong> disk vs. Qdrant · 100% parity</td>
            </tr>
            <tr>
              <td>1k · Qdrant + JSON Graph<span class="cell-sub">Docker <code>qdrant:latest</code></span></td>
              <td class="num">0.057 s</td>
              <td class="num"><strong>0.16 / 0.21 ms</strong></td>
              <td class="num">0.36 / 0.37 ms</td>
              <td class="num num--stack">175.3 MiB RSS<span class="cell-sub">648.63 MiB</span></td>
              <td>Dedicated vector engine + JSON graph file (100% parity)</td>
            </tr>
            <tr>
              <td>1k · 2-Store Baseline<span class="cell-sub">in-process SQLite+JSON</span></td>
              <td class="num"><strong>0.015 s</strong></td>
              <td class="num"><strong>0.10 / 0.11 ms</strong></td>
              <td class="num">0.35 / 0.36 ms</td>
              <td class="num num--stack"><strong>34.1 MiB</strong> RSS<span class="cell-sub"><strong>0.82 MiB</strong></span></td>
              <td>In-process brute-force (no HTTP/HNSW/WAL)</td>
            </tr>
            <tr class="is-highlight">
              <td><strong>10k · TreeDB Unified</strong><span class="cell-sub">1 binary, HTTP, <code>f0f5a32</code></span></td>
              <td class="num"><strong>1.759 s</strong></td>
              <td class="num"><strong>0.74 / 1.10 ms</strong></td>
              <td class="num"><strong>0.50 / 0.61 ms</strong></td>
              <td class="num num--stack">262.4 MiB RSS<span class="cell-sub">50.18 / 46.17 / <strong>21.12 MiB</strong> (1.17 s)</span></td>
              <td><strong>5.6× faster graph</strong> · <strong>30.8× smaller</strong> disk vs. Qdrant · 100% parity</td>
            </tr>
            <tr>
              <td>10k · Qdrant + JSON Graph<span class="cell-sub">Docker <code>qdrant:latest</code></span></td>
              <td class="num">0.476 s</td>
              <td class="num"><strong>0.12 / 0.26 ms</strong></td>
              <td class="num">2.80 / 3.09 ms</td>
              <td class="num num--stack">220.9 MiB RSS<span class="cell-sub">649.71 MiB</span></td>
              <td>Dedicated vector engine + JSON graph file (100% parity)</td>
            </tr>
            <tr>
              <td>10k · 2-Store Baseline<span class="cell-sub">in-process SQLite+JSON</span></td>
              <td class="num"><strong>0.084 s</strong></td>
              <td class="num">0.42 / 0.43 ms</td>
              <td class="num">3.04 / 4.02 ms</td>
              <td class="num num--stack"><strong>106.8 MiB</strong> RSS<span class="cell-sub"><strong>8.07 MiB</strong></span></td>
              <td>In-process brute-force (no HTTP/HNSW/WAL)</td>
            </tr>
            <tr class="is-highlight">
              <td><strong>50k · TreeDB Unified</strong><span class="cell-sub">1 binary, HTTP, <code>f0f5a32</code></span></td>
              <td class="num"><strong>7.778 s</strong></td>
              <td class="num"><strong>3.96 / 4.63 ms</strong></td>
              <td class="num"><strong>4.12 / 5.32 ms</strong></td>
              <td class="num num--stack"><strong>416.9 MiB</strong> RSS<span class="cell-sub">202.38 / 198.37 / <strong>106.11 MiB</strong> (4.01 s)</span></td>
              <td><strong>4.5× faster graph</strong> · <strong>6.47× smaller</strong> disk &amp; <strong>1.42× lower</strong> RSS vs. Qdrant · <strong>16.4× faster</strong> ingest vs. Wave 11</td>
            </tr>
            <tr>
              <td>50k · Qdrant + JSON Graph<span class="cell-sub">Docker <code>qdrant:latest</code></span></td>
              <td class="num">2.372 s</td>
              <td class="num"><strong>0.13 / 0.22 ms</strong></td>
              <td class="num">18.59 / 22.80 ms</td>
              <td class="num num--stack">593.6 MiB RSS<span class="cell-sub">686.63 MiB</span></td>
              <td>Dedicated vector engine + JSON graph file (100% parity)</td>
            </tr>
            <tr>
              <td>50k · 2-Store Baseline<span class="cell-sub">in-process SQLite+JSON</span></td>
              <td class="num"><strong>0.358 s</strong></td>
              <td class="num">2.15 / 2.20 ms</td>
              <td class="num">18.47 / 22.43 ms</td>
              <td class="num num--stack">418.8 MiB RSS<span class="cell-sub"><strong>40.39 MiB</strong></span></td>
              <td>In-process brute-force (no HTTP/HNSW/WAL)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Honest caveat:</strong> Measured on exclusive <code>host111</code> (<code>linux/amd64</code>, AMD Ryzen 7 9700X) via <a href="https://github.com/snissn/treedb-repo-mcp/tree/main/adapters/mem0" target="_blank" rel="noopener"><code>adapters/mem0/bench_mem0.py</code></a> (<code>--with-qdrant --scales 1000,10000,50000 --ops 50</code>, <code>snissn/treedb-repo-mcp@f0f5a32</code> + <code>snissn/gomap@8926faf7</code>) with 100% hit parity across all three scales. Post-<code>W12-2</code> lazy-HNSW + <code>scalar_u8</code> <code>quantized_rerank</code> + <code>DeclaredScalarFilter</code> cut 50k TreeDB Unified ingest <strong>16.4×</strong> vs. Wave 11 (<code>127.545 → 7.778 s</code>), 50k vector search <strong>5.2×</strong> (<code>20.61 → 3.96 ms</code>), and 50k peak RSS <strong>5.2×</strong> (<code>2,179.3 → 416.9 MiB</code>, <strong>1.42× lower</strong> than Qdrant Docker's <code>593.6 MiB</code>). TreeDB beats Qdrant+JSON Graph <strong>2.6×–5.6×</strong> on scoped graph traversal (<code>0.50</code> vs. <code>2.80 ms</code> at 10k; <code>4.12</code> vs. <code>18.59 ms</code> at 50k) and uses <strong>6.47×–249.5× less disk</strong> after offline <code>db compact</code> (<code>2.60 / 21.12 / 106.11 MiB</code> vs. Qdrant's <code>648.63 / 649.71 / 686.63 MiB</code> incl. WAL). Trade-off: Qdrant Docker leads on raw vector ingest (<code>2.372</code> vs. <code>7.778 s</code> at 50k) and pure vector search latency (<code>0.12–0.16 ms</code> vs. <code>0.28–3.96 ms</code>), and the in-process Python SQLite+JSON baseline skips HTTP/HNSW/WAL overhead.</p>
    </section>

    <section class="kit-section kit-section--ruled" id="llm-observability" data-suite="observability">
      <div class="kit-section-head">
        <span class="eyebrow">08 · LLM Traces &amp; Agent Observability (4-Axis Scorecard)</span>
        <h2 class="kit-section-title">Columnar rollups, BM25 prompt/error search &amp; OTLP ingest in 1 binary.</h2>
        <p class="kit-section-lead">Verified 4-axis measurements (speed, memory, WAL-excluded disk, allocations) from <code>BenchmarkTracesWedge</code> in <code>snissn/treedb-repo-mcp</code> (epic <code>#275</code>–<code>#280</code>, built on <code>gomap@9077b2e5fb13</code>) on Apple M3 (<code>darwin/arm64</code>, 8 cores): <strong>50,000 synthetic spans</strong> × ~2.5 KiB payloads (~125 MiB raw JSON) spanning 30 days, warm median of 3 runs.</p>
      </div>

      <h3 style="margin:0 0 0.75rem; font-size:1.05rem;">8a. Columnar Rollups (<code>ComputeRollups</code>: <code>row_scan</code> vs. <code>typed_column_part</code>, 18 non-nullable sidecar columns)</h3>
      <div class="tactile-table-wrap">
        <table class="tactile-table">
          <thead>
            <tr>
              <th>Window (Spans)</th>
              <th class="num"><code>row_scan</code> Latency</th>
              <th class="num"><code>typed_column_part</code> Latency</th>
              <th class="num">Doc Fetches</th>
              <th class="num">Allocs / Op</th>
              <th>Speedup &amp; Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr class="is-highlight">
              <td><strong>30d</strong> (50,000 spans)</td>
              <td class="num">346.3 ms</td>
              <td class="num"><strong>23.81 ms</strong></td>
              <td class="num">50,000 → <strong>4</strong></td>
              <td class="num">785,787 → <strong>74,472</strong></td>
              <td><strong>14.5× faster</strong> · <strong>10.6× fewer allocs</strong></td>
            </tr>
            <tr class="is-highlight">
              <td><strong>7d</strong> (11,667 spans)</td>
              <td class="num">93.26 ms</td>
              <td class="num"><strong>21.52 ms</strong></td>
              <td class="num">11,667 → <strong>4</strong></td>
              <td class="num">—</td>
              <td><strong>4.33× faster</strong> · <code>4</code> doc fetches</td>
            </tr>
            <tr>
              <td>24h (tiny window)</td>
              <td class="num"><strong>12.10 ms</strong></td>
              <td class="num">19.32 ms</td>
              <td class="num">—</td>
              <td class="num">—</td>
              <td>Honest caveat: <code>start_ns_desc</code> B+Tree scan wins below ~19 ms fixed part-header cost</td>
            </tr>
            <tr>
              <td>1h (tiny window)</td>
              <td class="num"><strong>0.47 ms</strong></td>
              <td class="num">20.01 ms</td>
              <td class="num">—</td>
              <td class="num">—</td>
              <td>Honest caveat: ~19 ms fixed part-header overhead across 100 uncompacted parts</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 style="margin:1.75rem 0 0.75rem; font-size:1.05rem;">8b. BM25 Full-Text Prompt &amp; Error Search (<code>text_v2</code> <code>spans_text</code>, 50,000 spans, 25 matches)</h3>
      <div class="tactile-table-wrap">
        <table class="tactile-table">
          <thead>
            <tr>
              <th>Query</th>
              <th class="num"><code>row_scan</code> Latency</th>
              <th class="num"><code>text_v2</code> BM25 Latency</th>
              <th class="num">Bytes / Op</th>
              <th class="num">Allocs / Op</th>
              <th>Measured Advantage</th>
            </tr>
          </thead>
          <tbody>
            <tr class="is-highlight">
              <td><strong>Prompt needle</strong> (25 matches)</td>
              <td class="num">510.7 ms</td>
              <td class="num"><strong>0.589 ms</strong></td>
              <td class="num">276.3 MB → <strong>7.87 MB</strong></td>
              <td class="num">1,085,682 → <strong>954</strong></td>
              <td><strong>867× faster</strong> · <strong>35.1× less B/op</strong> · <strong>1,138× fewer allocs</strong></td>
            </tr>
            <tr class="is-highlight">
              <td><strong>Error needle</strong> (25 matches)</td>
              <td class="num">572.8 ms</td>
              <td class="num"><strong>0.565 ms</strong></td>
              <td class="num">—</td>
              <td class="num">1,085,582 → <strong>903</strong></td>
              <td><strong>1,013× faster</strong> · <strong>1,202× fewer allocs</strong></td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 style="margin:1.75rem 0 0.75rem; font-size:1.05rem;">8c. Ingest Throughput, WAL-Excluded Disk &amp; Memory (50,000 spans, ~125 MiB raw JSON)</h3>
      <div class="tactile-table-wrap">
        <table class="tactile-table">
          <thead>
            <tr>
              <th><code>traces-db</code> Profile</th>
              <th class="num">Ingest Throughput</th>
              <th class="num">WAL-Excluded Disk</th>
              <th class="num">Bytes / Span</th>
              <th>Memory &amp; Storage Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>row_only</code></td>
              <td class="num"><strong>43,751 spans/s</strong></td>
              <td class="num"><strong>11.85 MiB</strong></td>
              <td class="num"><strong>248.5 B/span</strong></td>
              <td><code>452.6 MiB</code> heap / <code>730.8 MiB</code> RSS during 50k bulk ingest</td>
            </tr>
            <tr>
              <td><code>columnar_only</code></td>
              <td class="num">20,215 spans/s</td>
              <td class="num">51.42 MiB</td>
              <td class="num">1,078.4 B/span</td>
              <td>18 columnar sidecars; <code>18.43 MiB</code> reclaimed post-prune via <code>ValueLogGC</code></td>
            </tr>
            <tr class="is-highlight">
              <td><strong><code>columnar_bm25</code></strong></td>
              <td class="num">7,309 spans/s</td>
              <td class="num"><strong>19.12 MiB</strong></td>
              <td class="num"><strong>401.1 B/span</strong></td>
              <td><strong>&gt;6.5× compression</strong> vs. ~125 MiB raw JSON with 18 sidecars + <code>text_v2</code> BM25</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 style="margin:1.75rem 0 0.75rem; font-size:1.05rem;">8d. Live Same-Host Head-to-Head vs. ClickHouse 24.8 (100,000 30d LLM Spans, Intel i5-11400F NVMe)</h3>
      <div class="tactile-table-wrap">
        <table class="tactile-table">
          <thead>
            <tr>
              <th>Workload (100k spans, 10 tenants, 2k traces × 50 spans)</th>
              <th class="num">TreeDB Default</th>
              <th class="num">TreeDB + BM25</th>
              <th class="num">ClickHouse 24.8-alpine</th>
              <th>Measured Comparison &amp; Caveats</th>
            </tr>
          </thead>
          <tbody>
            <tr class="is-highlight">
              <td><strong>Point Trace Waterfall</strong> (50 spans, p50 / p95)</td>
              <td class="num"><strong>0.577 ms</strong> / 1.029 ms</td>
              <td class="num">0.705 ms</td>
              <td class="num">6.742 ms / 14.055 ms</td>
              <td><strong>TreeDB 11.7× faster</strong> (single-binary B+Tree lookup)</td>
            </tr>
            <tr class="is-highlight">
              <td><strong>1h Rollup</strong> (150 spans, warm p50 / cold)</td>
              <td class="num"><strong>2.861 ms</strong> / <strong>2.457 ms</strong></td>
              <td class="num">—</td>
              <td class="num">4.783 ms / 14.134 ms</td>
              <td><strong>TreeDB 1.7× warm / 5.7× cold faster</strong></td>
            </tr>
            <tr class="is-highlight">
              <td><strong>Full-Text Search</strong> (<code>deadlock</code> / <code>rate_limit_exceeded</code>, p50)</td>
              <td class="num">—</td>
              <td class="num"><strong>41.17 ms</strong> / <strong>52.38 ms</strong></td>
              <td class="num">73.25 ms / 96.66 ms</td>
              <td><strong>TreeDB BM25 1.78×–1.85× faster</strong> vs. <code>positionCaseInsensitive</code></td>
            </tr>
            <tr>
              <td>7d Rollup (23,350 spans, p50 / cold)</td>
              <td class="num">16.719 ms / 11.637 ms</td>
              <td class="num">64.629 ms</td>
              <td class="num"><strong>6.086 ms</strong></td>
              <td>ClickHouse <code>2.7×</code> faster (dedicated OLAP server)</td>
            </tr>
            <tr>
              <td>30d Rollup (100,000 spans, p50 / cold)</td>
              <td class="num">31.886 ms / 33.542 ms</td>
              <td class="num">68.095 ms</td>
              <td class="num"><strong>6.806 ms</strong></td>
              <td>ClickHouse <code>4.7×</code> faster; TreeDB stays <code>&lt;35 ms</code> interactive</td>
            </tr>
            <tr>
              <td>Bulk Ingest (500-span batches)</td>
              <td class="num">16,392 spans/s (6.1 s)</td>
              <td class="num">6,990 spans/s (14.3 s)</td>
              <td class="num"><strong>57,191 spans/s</strong> (1.75 s)</td>
              <td>ClickHouse async MergeTree vs. TreeDB durable WAL</td>
            </tr>
            <tr>
              <td>Peak RSS &amp; Disk (WAL-excl. / Total)</td>
              <td class="num">327.1 MiB · 28.55 / 40.56 MiB</td>
              <td class="num"><strong>477.2 MiB</strong> (<code>#362</code>; was 3,933.8 MiB) · 21.82 / 37.84 MiB</td>
              <td class="num">299.1 MiB · 2.30 MiB parts (38 MiB dir)</td>
              <td><code>#362</code> bounded <code>8 MiB</code> auto-flush cuts 100k BM25 Peak RSS <strong>8.24×</strong> (<code>3.93 GiB → 477.2 MiB</code>)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 style="margin:1.75rem 0 0.75rem; font-size:1.05rem;">8e. 3-Tier Encryption at Rest &amp; Engine-Level RLS Overhead + Adversarial Validation</h3>
      <div class="tactile-table-wrap">
        <table class="tactile-table">
          <thead>
            <tr>
              <th>Security Layer</th>
              <th class="num">Throughput / Latency</th>
              <th class="num">Memory / Allocs</th>
              <th class="num">Disk Overhead</th>
              <th>Verification Scope</th>
            </tr>
          </thead>
          <tbody>
            <tr class="is-highlight">
              <td><strong>Tier-3 Engine AEAD Frame Cipher</strong> (<code>gomap#6338</code>)</td>
              <td class="num">Disabled <code>326.8 → 328.6 ns</code> · Enabled <strong>725–764 ns</strong></td>
              <td class="num"><strong>0 B/op · 0 allocs/op</strong></td>
              <td class="num"><strong>+32 B/frame</strong></td>
              <td>Compress-then-encrypt AES-256-GCM / XChaCha20-Poly1305 across vlog, commitlog, column assets</td>
            </tr>
            <tr class="is-highlight">
              <td><strong>Tier-2 Envelope Encryption + Crypto-Shredding</strong> (<code>#324</code>)</td>
              <td class="num"><strong>1,166–7,078 MB/s</strong> · 30d Rollup <strong>3.927 → 3.926 ms</strong></td>
              <td class="num"><strong>2 allocs/op</strong> · <code>0</code> decrypts on rollups</td>
              <td class="num">7.21 → 11.77 MiB (10k spans)</td>
              <td>Per-tenant DEK + instant <code>RevokeTenantDEK</code>; 10k ingest <code>17,996 → 13,450 spans/s</code> (<code>0.75×</code>)</td>
            </tr>
            <tr>
              <td><strong>Tier-1 TLS 1.3/mTLS + KMS + <code>key</code> CLI</strong> (<code>#331</code>)</td>
              <td class="num">Vault Transit / GCP KMS / AWS KMS</td>
              <td class="num">Cached DEKs</td>
              <td class="num">0 B</td>
              <td><code>key rotate</code>, <code>rewrap</code>, <code>revoke-tenant</code>, <code>status</code></td>
            </tr>
            <tr class="is-highlight">
              <td><strong>Engine-Level RLS + Adversarial Suite</strong> (<code>gomap#6346</code>, <code>#331</code>)</td>
              <td class="num"><code>Get</code> 214 → <strong>321 ns</strong> · <code>Insert</code> 2,009 → <strong>1,949 ns</strong></td>
              <td class="num">48 → 56 B/op (1 → 2 allocs)</td>
              <td class="num">0 B</td>
              <td><strong>0 cross-tenant leaks</strong> across plaintext+BM25+columnar &amp; encrypted+envelope+columnar; selectivity crossover: <code>row_scan</code> <strong>19.2×</strong> faster at 0.1%, <code>columnar</code> <strong>15.1×</strong> faster at 50%</td>
            </tr>
            <tr class="is-highlight">
              <td><strong>Bare-Metal <code>host111</code> <code>traces-db</code> A/B</strong> (<code>v0.18.0</code>, 10k spans, 5 tenants)</td>
              <td class="num">Tier-3 Enc: <strong>19,386 spans/s</strong> · 30d <strong>2.65 ms</strong> · BM25 <strong>8.73 ms</strong></td>
              <td class="num">vs. Plain: <code>31,740/s</code> · <code>2.31 ms</code> · <code>8.66 ms</code></td>
              <td class="num"><strong>2.44 vs. 2.43 MiB</strong> (<code>+0.4%</code>)</td>
              <td><code>Ryzen 7 9700X</code> (<code>go1.26.3</code>): Tier-3 compress-then-encrypt adds <strong>+2 B/span</strong> (<code>256</code> vs. <code>254 B/span</code>) and <strong>+0.8%</strong> BM25 latency; Tier-2 envelope 30d rollup <strong>3.05 vs. 3.19 ms</strong> (<code>0</code> decrypts). <em>Caveat:</em> enabling <code>--traces-engine-rls</code> currently falls back to row-verified scan on 30d rollups (<code>39.81 ms</code>, <code>6,695 spans/s</code>) — tracked for native columnar RLS pushdown.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Component microbenchmarks &amp; ingest pipeline:</strong> Opt-in OTLP/HTTP receiver (<code>--otlp-http</code>, zero-dep wire protobuf + pooled <code>snissn/compress/gzip</code>) sustains <strong>516k–562k spans/sec</strong> (<code>p50=15.4 µs</code>, <code>19.4 allocs/span</code>, <code>0%</code> disk amplification); filtered trace listing (<code>ListTraces_Filtered</code>) runs in <strong>5.29 ms/op</strong> on 10k spans via native descending <code>start_ns_desc</code> index; incremental <code>trace-tail</code> reads a <code>217 B</code> delta in <strong>1.29 ms</strong> on a <code>4.18 MiB</code> <code>transcript.jsonl</code> (<code>162 B/session</code> cursor); <code>search_traces</code> + <code>get_trace</code> add <code>+1,127 B</code> to <code>tools/list</code> (within the <code>&lt;25 KB</code> wire budget).</p>
      <p class="note-line"><strong>Honest caveats &amp; follow-up optimizations (<code>#362</code>):</strong> In the 100k same-host H2H on <code>host185</code>, ClickHouse <code>24.8-alpine</code> leads 7d/30d full-scan OLAP rollups (<code>6.09 / 6.81 ms</code> vs. TreeDB uncompacted <code>16.72 / 31.89 ms</code>; <code>#362</code> <code>CompactColumnParts(16k)</code> cuts 100k <code>30d</code> to <strong>15.21 ms</strong> and <code>7d</code> to <strong>10.11 ms</strong> on <code>host171</code>, and selectivity-aware routing runs <code>0.1%</code> 30d rollups in <strong>0.691 ms</strong>) and async MergeTree bulk ingest (<code>57.2k</code> vs. <code>16.4k spans/s</code> durable); ClickHouse RSS (<code>299 MiB</code>) reflects the ClickHouse container alone and excludes Postgres/Redis/Worker in a full 5-service stack. Bounded <code>8 MiB</code> BM25 auto-flush (<code>#362</code>) reduces 100k BM25 bulk-ingest Peak RSS <strong>8.24×</strong> (<code>3,933.75 MiB → 477.2 MiB</code>, <code>5,072 spans/s</code>). On tiny rollup windows (<code>1h</code>/<code>24h</code>), the adaptive router selects <code>start_ns_desc</code> B+Tree scan (<code>0.47 ms</code> / <code>12.10 ms</code>) automatically.</p>
    </section>

    <section class="kit-section kit-section--ruled" id="searchbench-1b-s3" data-suite="searchbench">
      <div class="kit-section-head kit-section-head--center">
        <span class="eyebrow">09 · 1B OpenTelemetry Logs Cold Search on Live AWS S3 Standard (<code>SearchBench</code> / <code>hippo-20261105</code>)</span>
        <h2 class="kit-section-title">1-Billion-Log Cold Search on Live AWS S3 Standard</h2>
        <p class="kit-section-lead">5-way cold search head-to-head on AWS EC2 <code>m8gd.4xlarge</code> (16 Graviton4 ARM64 vCPUs, 64 GiB RAM, <code>us-east-1</code>) over <code>otel_logs_1b</code> (<code>1,000,000,000</code> logs, <code>41.0 GB</code> Parquet / <code>285 GB</code> uncompressed, 64 immutable splits) with server stop + OS <code>drop_caches</code> + restart before every query and <code>DisableDataCache=true</code>.</p>
      </div>
      ${renderSearchBench1BScorecard()}
    </section>
  `;

  return renderShell({
    title: "Benchmarks — TreeDB & TreeDB for Agents",
    description:
      "Bare-metal and cloud benchmarks for TreeDB and treedb-repo-mcp against CodeGraph, CodeDB, XERJ, ClickHouse 26.12, PostgreSQL 17.5, MongoDB 9, SQLite, Milvus, Qdrant, and pgvector.",
    canonicalPath: "/benchmarks",
    markdownPath: "/benchmarks.md",
    currentNav: "benchmarks",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: "TreeDB & TreeDB for Agents Benchmarks",
      url: "https://treedb.dev/benchmarks",
      description:
        "Reproducible bare-metal benchmark tables and caveats across coding agent workloads, JSON analytics, document stores, and vector search.",
    },
    bodyHtml,
  });
}

const CLICKBENCH_HOT_COLUMNS = [
  "WatchID",
  "Title",
  "EventTime",
  "EventDate",
  "CounterID",
  "ClientIP",
  "RegionID",
  "UserID",
  "URL",
  "Referer",
  "IsRefresh",
  "ResolutionWidth",
  "MobilePhone",
  "MobilePhoneModel",
  "TraficSourceID",
  "SearchEngineID",
  "SearchPhrase",
  "AdvEngineID",
  "WindowClientWidth",
  "WindowClientHeight",
  "IsLink",
  "IsDownload",
  "DontCountHits",
  "RefererHash",
  "URLHash",
];

// [id, best100mSec, med100mSec, cold100mSec, route100m, rows100m, med1mMs, best1mMs, med100kMs, best100kMs]
const CLICKBENCH_ROWS = [
  ["Q00", 0.130178362, 0.134195863, 1.164916991, "columnar_scan", 1, 0.03, 0.0, 0.0, 0.0],
  ["Q01", 1.487770884, 1.489260775, 1.489260775, "columnar_scan", 1, 234.93, 228.34, 18.75, 17.56],
  ["Q02", 0.127129739, 0.127430369, 0.130428477, "columnar_scan", 1, 235.02, 234.34, 18.42, 17.55],
  ["Q03", 1.66219567, 1.673530383, 1.673530383, "columnar_scan", 1, 233.88, 233.54, 17.35, 17.26],
  ["Q04", 2.003710573, 2.024994564, 2.024994564, "columnar_scan", 1, 252.33, 250.83, 19.58, 18.74],
  ["Q05", 7.184641727, 7.791295589, 8.709570127, "columnar_scan", 1, 238.73, 237.93, 19.16, 18.75],
  ["Q06", 1.7952639, 1.797419266, 2.462569974, "columnar_scan", 1, 232.58, 232.07, 17.72, 17.52],
  ["Q07", 1.460708508, 1.462575354, 1.462575354, "columnar_scan", 18, 236.91, 236.04, 18.04, 17.6],
  ["Q08", 2.422630983, 2.428606875, 2.76003251, "columnar_scan", 10, 258.25, 255.94, 21.0, 20.92],
  ["Q09", 16.789697611, 17.962333202, 19.285914491, "columnar_scan", 10, 263.23, 261.25, 20.57, 20.52],
  ["Q10", 2.554907344, 2.786104196, 2.786104196, "columnar_scan", 10, 240.09, 239.6, 18.3, 18.08],
  ["Q11", 2.439685491, 2.599491399, 2.439685491, "columnar_scan", 10, 241.27, 241.17, 18.34, 18.2],
  ["Q12", 5.321042933, 6.307683927, 5.321042933, "column_sidecar", 10, 239.11, 237.99, 18.95, 18.79],
  ["Q13", 14.010632991, 15.780653968, 14.010632991, "columnar_scan", 10, 248.87, 248.49, 20.06, 19.94],
  ["Q14", 6.962202851, 7.2192155, 6.962202851, "columnar_scan", 10, 244.38, 241.7, 18.62, 18.39],
  ["Q15", 19.724460903, 19.804803835, 21.818391611, "columnar_scan", 10, 248.23, 246.38, 19.67, 19.09],
  ["Q16", 23.529566603, 24.179090889, 26.516258433, "columnar_scan", 10, 260.63, 257.3, 19.85, 19.67],
  ["Q17", 20.678244156, 20.705053123, 20.678244156, "columnar_scan", 10, 254.33, 253.24, 19.38, 19.04],
  ["Q18", 48.893041406, 49.511456852, 53.77681527, "columnar_scan", 10, 339.2, 330.27, 23.62, 23.52],
  ["Q19", 1.471188586, 1.482443336, 1.482443336, "columnar_scan", 4, 340.35, 237.23, 17.83, 17.72],
  ["Q20", 2.824578522, 2.943382404, 2.824578522, "columnar_scan", 1, 235.19, 233.69, 17.83, 17.48],
  ["Q21", 3.131558212, 3.21748172, 3.131558212, "columnar_scan", 10, 239.09, 238.28, 18.14, 17.67],
  ["Q22", 3.242839488, 3.248302828, 3.242839488, "columnar_scan", 10, 243.62, 242.54, 19.41, 18.97],
  ["Q23", 4.039504764, 4.049451331, 4.27258593, "late_materialized_topn", 10, 240.56, 237.45, 17.67, 17.41],
  ["Q24", 2.178089798, 3.300936889, 3.509279342, "columnar_scan", 10, 239.19, 236.66, 18.24, 18.12],
  ["Q25", 1.823959369, 1.831868261, 1.842778837, "columnar_scan", 10, 236.79, 235.37, 17.92, 17.63],
  ["Q26", 2.364097226, 2.778982331, 3.395154468, "columnar_scan", 10, 238.21, 234.78, 18.82, 17.95],
  ["Q27", 3.385743059, 3.40986978, 3.40986978, "columnar_scan", 25, 251.06, 250.77, 19.3, 19.14],
  ["Q28", 13.959924949, 14.376668642, 14.60964977, "columnar_scan", 25, 338.16, 336.22, 27.56, 27.15],
  ["Q29", 0.141647505, 0.143064902, 0.146067288, "columnar_scan", 1, 274.68, 271.9, 21.76, 21.67],
  ["Q30", 7.5286957, 7.539163183, 7.539163183, "columnar_scan", 10, 249.93, 248.7, 19.57, 19.16],
  ["Q31", 10.214997754, 10.618606786, 10.214997754, "columnar_scan", 10, 258.29, 255.14, 22.08, 21.74],
  ["Q32", 67.409022259, 73.223791593, 73.223791593, "columnar_scan", 10, 506.74, 506.08, 38.74, 37.56],
  ["Q33", 17.1841573, 17.568569171, 17.1841573, "column_sidecar", 10, 292.56, 286.13, 20.83, 20.28],
  ["Q34", 20.500346141, 20.55888104, 20.500346141, "columnar_scan", 10, 310.43, 309.22, 21.47, 21.28],
  ["Q35", 16.961075868, 17.158746035, 17.158746035, "columnar_scan", 10, 271.74, 271.68, 21.22, 21.13],
  ["Q36", 2.203422552, 2.217095305, 2.226297068, "columnar_scan", 10, 287.95, 287.22, 20.03, 20.01],
  ["Q37", 1.88087927, 1.885109904, 1.885109904, "columnar_scan", 10, 268.65, 267.61, 19.25, 19.2],
  ["Q38", 1.724047517, 1.726881768, 1.726881768, "columnar_scan", 10, 264.34, 263.02, 20.63, 19.34],
  ["Q39", 2.178579284, 2.20479433, 2.178579284, "columnar_scan", 10, 345.65, 340.41, 20.69, 19.15],
  ["Q40", 1.520647733, 1.527161218, 1.569427547, "columnar_scan", 10, 271.28, 270.99, 20.16, 19.84],
  ["Q41", 1.515664785, 1.516729022, 1.528805138, "columnar_scan", 10, 270.11, 270.01, 19.82, 19.64],
  ["Q42", 1.709520352, 1.713316147, 1.722512994, "columnar_scan", 10, 266.79, 264.55, 19.07, 18.87],
];

function buildClickBenchPage() {
  const all43RowsHtml = CLICKBENCH_ROWS
    .map(
      ([id, b100m, m100m, c100m, route100m, rows100m, m1m, _b1m, m100k]) => `            <tr>
              <td><strong><code>${id}</code></strong></td>
              <td class="num"><strong>${b100m.toFixed(3)} s</strong></td>
              <td class="num">${m100m.toFixed(3)} s</td>
              <td class="num">${c100m.toFixed(3)} s</td>
              <td><code>${route100m}</code></td>
              <td class="num">${rows100m}</td>
              <td class="num">${m1m.toFixed(2)} ms</td>
              <td class="num">${m100k.toFixed(2)} ms</td>
              <td><strong>PASS</strong></td>
            </tr>`,
    )
    .join("\n");

  const hotColumnsHtml = CLICKBENCH_HOT_COLUMNS.map((col) => `<code>${col}</code>`).join(", ");

  const bodyHtml = `
    <section class="page-hero">
      <div class="page-hero-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>100M Hybrid Columnar SQL Milestone · Pure Go <code>CGO_ENABLED=0</code></div>
      <h1 class="page-hero-title">ClickBench 43 / 43 (100%) SQL</h1>
      <p class="page-hero-lead">All 43 official ClickBench analytical SQL queries pass end-to-end on the full <strong>100M (<code>99,997,497</code> rows, 105 columns)</strong> <code>hits</code> dataset through TreeDB's embedded pure-Go <code>database/sql</code> driver (<code>TreeDB/sql</code> → <code>TreeDB/query</code>) in durable hybrid columnar mode — <strong>370.27 s</strong> best-of-3 sum (<strong>3.672 s</strong> geomean, <strong>14/43 under 2 s</strong>, <strong>27/43 under 5 s</strong>), zero CGO, zero external query daemon.</p>
      <div class="page-hero-actions">
        <a class="tactile-btn tactile-btn--primary" href="/benchmarks#json-analytics">JSONBench 1B (EC2) →</a>
        <a class="tactile-btn tactile-btn--secondary" href="/analytics">Three Storage Layouts</a>
        <a class="tactile-btn tactile-btn--secondary" href="/benchmarks">All Benchmarks</a>
      </div>
    </section>

    <section class="kit-section" style="padding-top:0; padding-bottom:1.25rem;">
      <div class="tactile-card" style="padding:1.15rem 1.25rem;">
        <div class="stat-tray stat-tray--4 stat-tray--plain" aria-label="ClickBench 100M 43/43 headline metrics">
          <div class="stat-tray-item">
            <strong>43 / 43 (100%)</strong>
            <span>Official ClickBench SQL PASS (<code>99,997,497</code> rows)</span>
          </div>
          <div class="stat-tray-item">
            <strong>370.27 s</strong>
            <span>100M best-of-3 sum (<code>386.03 s</code> med · <code>396.00 s</code> cold)</span>
          </div>
          <div class="stat-tray-item">
            <strong>3.672 s</strong>
            <span>100M geomean (<code>2.555 s</code> median · <code>27/43 &lt; 5 s</code>)</span>
          </div>
          <div class="stat-tray-item">
            <strong>51.98 GiB</strong>
            <span>Post-load WAL-excl. disk (<code>13.57 s</code> reopen · <code>4.74×</code> smaller)</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight" id="clickbench-summary">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">100k → 1M → 100M Scale Progression · EC2 <code>m6i.8xlarge</code> (Hybrid Columnar) &amp; Bare-Metal <code>host111</code> (Row Store)</span>
        <h2 class="section-title" style="font-size:1.55rem;">100M Hybrid Columnar Milestone &amp; 100k / 1M Baselines</h2>
        <p class="suite-meta"><strong>100M Hybrid:</strong> <code>snissn/gomap@4d037d86b</code> (PRs <code>#7075</code>, <code>#7077</code>, <code>#7114</code>) · Go 1.26 · <code>CGO_ENABLED=0</code> · AWS EC2 <code>m6i.8xlarge</code> (32 vCPU Intel Xeon Ice Lake, 128 GiB RAM, <code>350 GiB gp3</code> EBS <code>6000 IOPS / 750 MB/s</code>, <code>us-east-1</code>) · <code>-engine hybrid -hybrid-columns auto -profile durable -compression minlz</code> · <code>ORDER BY (CounterID, EventDate, UserID)</code> · <code>-tries 3</code></p>
        <p class="section-sub">The <strong>100M (<code>99,997,497</code> rows)</strong> milestone runs the full official 105-column ClickBench <code>hits</code> dataset in TreeDB's durable <code>hybrid</code> HTAP engine — storing all 105 columns in the durable row store (<code>value_vlog</code> + <code>leaf_vlog</code> + <code>index.db</code>) for full <code>SELECT *</code>, point lookups, and OLTP mutations alongside 25 auto-selected hot columnar sidecars (<code>TypedStorageOwnerColumnPart</code>). Bare-metal <code>host111</code> (AMD Ryzen 7 9700X, 8C/16T, 29 GiB RAM, <code>snissn/gomap@e2d6fe66b</code>, <code>ProfileFast</code>) <code>100k</code> and <code>1M</code> <code>DocumentFormatTemplateV1</code> row-store baselines are retained alongside for end-to-end scale progression.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Metric (Official <code>hits</code>, 105 Columns)</th>
              <th class="num">100M Hybrid (<code>99,997,497</code> rows · EC2 <code>m6i.8xlarge</code>)</th>
              <th class="num">1M Row Store (<code>host111</code>)</th>
              <th class="num">100k Row Store (<code>host111</code>)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Storage Layout &amp; Durability</strong></td>
              <td class="num"><strong>Hybrid</strong> (<code>25</code> hot cols + 105-col row store · <code>durable</code> · <code>minlz</code>)</td>
              <td class="num"><code>DocumentFormatTemplateV1</code> (105-col row store · <code>ProfileFast</code>)</td>
              <td class="num"><code>DocumentFormatTemplateV1</code> (105-col row store · <code>ProfileFast</code>)</td>
            </tr>
            <tr>
              <td><strong>Official ClickBench SQL Pass Rate</strong></td>
              <td class="num"><strong>43 / 43 (100%)</strong> (0 errors, 0 timeouts)</td>
              <td class="num"><strong>43 / 43 (100%)</strong></td>
              <td class="num"><strong>43 / 43 (100%)</strong></td>
            </tr>
            <tr>
              <td><strong>Bulk Load + Checkpoint</strong></td>
              <td class="num"><strong>~45 min</strong> (~37,000 rows/s, 16 parallel shards, durable, 7–20 GiB RSS)</td>
              <td class="num"><strong>16.41 s</strong> (60,940 rows/s)</td>
              <td class="num"><strong>1.74 s</strong> (57,463 rows/s)</td>
            </tr>
            <tr>
              <td><strong>Clean Database Reopen (<code>Open()</code>)</strong></td>
              <td class="num"><strong>13.57 s</strong> (<strong>74.4× faster</strong> than pre-<code>#7077</code> 1,008.76 s via parallel CRC32)</td>
              <td class="num">—</td>
              <td class="num">—</td>
            </tr>
            <tr>
              <td><strong>WAL-Excluded Disk Footprint</strong></td>
              <td class="num"><strong>51.98 GiB</strong> post-load (<code>16 GiB</code> cols + <code>35 GiB</code> <code>value_vlog</code> + <code>899 MiB</code> <code>leaf_vlog</code> + <code>49 MiB</code> <code>index.db</code>; <strong>4.74× smaller</strong> than pre-<code>#7075</code> <code>246 GiB</code>)<br /><strong>63.95 GiB</strong> WAL-excl. (<code>63.96 GiB</code> total) post-compaction</td>
              <td class="num"><strong>423.18 MiB</strong> (443.7 B/row)</td>
              <td class="num"><strong>48.71 MiB</strong> (510.8 B/row)</td>
            </tr>
            <tr>
              <td><strong>Total 43-Query Runtime (Sum of Best-of-3 / Hot)</strong></td>
              <td class="num"><strong>370.27 s</strong></td>
              <td class="num"><strong>11,062.06 ms</strong> (11.06 s)</td>
              <td class="num"><strong>829.27 ms</strong> (0.83 s)</td>
            </tr>
            <tr>
              <td><strong>Total 43-Query Runtime (Sum of Medians)</strong></td>
              <td class="num"><strong>386.03 s</strong></td>
              <td class="num"><strong>11,243.36 ms</strong> (11.24 s)</td>
              <td class="num"><strong>845.41 ms</strong> (0.85 s)</td>
            </tr>
            <tr>
              <td><strong>Total 43-Query Runtime (Sum of Attempt 1 / Cold)</strong></td>
              <td class="num"><strong>396.00 s</strong></td>
              <td class="num">—</td>
              <td class="num">—</td>
            </tr>
            <tr>
              <td><strong>Geomean Query Latency (Best / Median)</strong></td>
              <td class="num"><strong>3.672 s</strong> / <strong>3.813 s</strong></td>
              <td class="num">—</td>
              <td class="num">—</td>
            </tr>
            <tr>
              <td><strong>Median Query Latency (Best / Median)</strong></td>
              <td class="num"><strong>2.555 s</strong> / <strong>2.943 s</strong></td>
              <td class="num"><strong>251.06 ms</strong> (med)</td>
              <td class="num"><strong>19.38 ms</strong> (med)</td>
            </tr>
            <tr>
              <td><strong>p90 Query Latency (Best / Median)</strong></td>
              <td class="num"><strong>19.724 s</strong> / <strong>19.805 s</strong><br /><span style="font-size:0.85em; color:var(--text-muted);">rank 38/43 · <code>20.345 s</code> / <code>20.408 s</code> interpolated</span></td>
              <td class="num"><strong>332.62 ms</strong> (med, interp.)</td>
              <td class="num"><strong>21.70 ms</strong> (med, interp.)</td>
            </tr>
            <tr>
              <td><strong>Fastest &amp; Sub-5s Distribution (Best)</strong></td>
              <td class="num"><code>Q02</code> <strong>0.127 s</strong> · <code>Q00</code> <strong>0.130 s</strong> · <code>Q29</code> <strong>0.142 s</strong><br /><strong>14 / 43</strong> under <code>2 s</code> · <strong>27 / 43</strong> under <code>5 s</code></td>
              <td class="num"><code>Q00</code> 0.00 ms</td>
              <td class="num"><code>Q00</code> 0.00 ms</td>
            </tr>
          </tbody>
        </table>
      </div>
      <details class="workload-details" style="margin-top:1.15rem;">
        <summary>25 Auto-Selected Hot Analytical Columns (<code>TypedStorageOwnerColumnPart</code>) + Full 105-Column HTAP Row Store</summary>
        <p style="margin:0.65rem 0 0; color:var(--text-body); line-height:1.6;">With <code>-engine hybrid -hybrid-columns auto</code>, TreeDB automatically projects 25 hot analytical columns into compressed columnar sidecars (${hotColumnsHtml}) while retaining all 105 columns in the durable row store (<code>value_vlog</code> + <code>leaf_vlog</code> + <code>index.db</code>) so full-row <code>SELECT *</code>, primary-key point lookups, and transactional mutations run in the same embedded database.</p>
      </details>
      <p class="note-line"><strong>Honest disclosure &amp; hardware/architecture caveats:</strong> (1) Measured on AWS EC2 <code>m6i.8xlarge</code> (32 vCPU / 128 GiB RAM), which differs from ClickBench's reference <code>c6a.4xlarge</code> (16 vCPU / 32 GiB RAM); this is an internal verified TreeDB milestone run, not an official ClickBench leaderboard submission yet. (2) TreeDB runs in <code>-engine hybrid -hybrid-columns auto</code> HTAP mode storing all 105 columns in the durable row store (<code>35 GiB</code> <code>value_vlog</code>) alongside 25 hot columnar sidecars (<code>16 GiB</code> <code>column_assets</code>; <code>51.98 GiB</code> post-load / <code>63.95 GiB</code> post-compaction WAL-excluded), rather than a pure-columnar-only engine. (3) High-cardinality full-table group-by queries like <code>Q32</code> (<code>67.41 s</code> best, <code>~91.7 GiB</code> peak RSS for 100M unique <code>(WatchID, ClientIP)</code> groups) and <code>Q18</code> (<code>48.89 s</code> best) remain the main optimization targets for pure-columnar parity; a reference <code>c6a.4xlarge</code> 32 GiB RAM submission will require disk-spilling hash aggregation and full-columnar mode. (4) <code>Q23</code> and <code>Q32</code> were verified in the final <code>v5</code> pass on the exact same 100M database after adding sorted <code>RowLocators</code> late-materialization and parallel merge <code>releaseMemory()</code> (all optimizations merged in <a class="link-action" href="https://github.com/snissn/gomap/pull/7114" target="_blank" rel="noopener"><code>snissn/gomap#7114</code></a> alongside <a class="link-action" href="https://github.com/snissn/gomap/pull/7075" target="_blank" rel="noopener"><code>#7075</code></a> and <a class="link-action" href="https://github.com/snissn/gomap/pull/7077" target="_blank" rel="noopener"><code>#7077</code></a>).</p>
    </section>

    <section class="section section--tight" id="clickbench-highlights">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Key Query Highlights</span>
        <h2 class="section-title" style="font-size:1.55rem;">Representative 100M Queries Across Fast Paths &amp; Complex SQL</h2>
        <p class="section-sub">From sub-150 ms columnar metadata aggregates and 90-expression scalar projections to 17.6M-unique sharded distinct counts, late-materialized <code>SELECT *</code> Top-N, regex extraction, and 100M-group stress tests.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Query</th>
              <th>SQL Shape &amp; Engine Fast Path (100M Hybrid)</th>
              <th class="num">100M Best / Med</th>
              <th class="num">1M Med / Best</th>
              <th class="num">100k Med / Best</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong><code>Q00</code></strong></td>
              <td><code>SELECT COUNT(*) FROM hits</code> — columnar aggregate metadata fast path</td>
              <td class="num"><strong>0.130 s</strong> / 0.134 s</td>
              <td class="num">0.03 ms / 0.00 ms</td>
              <td class="num">0.00 ms / 0.00 ms</td>
            </tr>
            <tr>
              <td><strong><code>Q02</code></strong></td>
              <td><code>SUM(AdvEngineID), COUNT(*), AVG(ResolutionWidth)</code> — metadata scalar aggregate</td>
              <td class="num"><strong>0.127 s</strong> / 0.127 s</td>
              <td class="num">235.02 ms / 234.34 ms</td>
              <td class="num">18.42 ms / 17.55 ms</td>
            </tr>
            <tr>
              <td><strong><code>Q04</code></strong></td>
              <td><code>COUNT(DISTINCT UserID)</code> — 17.6M uniques, 64-shard pointer-free hash</td>
              <td class="num"><strong>2.004 s</strong> / 2.025 s</td>
              <td class="num">252.33 ms / 250.83 ms</td>
              <td class="num">19.58 ms / 18.74 ms</td>
            </tr>
            <tr>
              <td><strong><code>Q18</code></strong></td>
              <td><code>GROUP BY UserID, extract(minute FROM EventTime), SearchPhrase</code> + Top-10</td>
              <td class="num"><strong>48.893 s</strong> / 49.511 s</td>
              <td class="num">339.20 ms / 330.27 ms</td>
              <td class="num">23.62 ms / 23.52 ms</td>
            </tr>
            <tr>
              <td><strong><code>Q19</code></strong></td>
              <td><code>SELECT UserID FROM hits WHERE UserID = 435090932899640449</code> — point lookup</td>
              <td class="num"><strong>1.471 s</strong> / 1.482 s</td>
              <td class="num">340.35 ms / 237.23 ms</td>
              <td class="num">17.83 ms / 17.72 ms</td>
            </tr>
            <tr>
              <td><strong><code>Q20</code></strong></td>
              <td><code>SELECT COUNT(*) FROM hits WHERE URL LIKE '%google%'</code> — substring columnar scan</td>
              <td class="num"><strong>2.825 s</strong> / 2.943 s</td>
              <td class="num">235.19 ms / 233.69 ms</td>
              <td class="num">17.83 ms / 17.48 ms</td>
            </tr>
            <tr>
              <td><strong><code>Q23</code></strong></td>
              <td><code>SELECT * ... WHERE URL LIKE '%google%' ORDER BY EventTime LIMIT 10</code> — late-materialized Top-N via sorted <code>RowLocators</code></td>
              <td class="num"><strong>4.040 s</strong> / 4.049 s</td>
              <td class="num">240.56 ms / 237.45 ms</td>
              <td class="num">17.67 ms / 17.41 ms</td>
            </tr>
            <tr>
              <td><strong><code>Q28</code></strong></td>
              <td><code>REGEXP_REPLACE(Referer, ...)</code> + <code>AVG(length(Referer))</code> + <code>HAVING COUNT(*) &gt; 100000</code></td>
              <td class="num"><strong>13.960 s</strong> / 14.377 s</td>
              <td class="num">338.16 ms / 336.22 ms</td>
              <td class="num">27.56 ms / 27.15 ms</td>
            </tr>
            <tr>
              <td><strong><code>Q29</code></strong></td>
              <td>90 simultaneous <code>SUM(ResolutionWidth + k)</code> expressions via aggregate metadata</td>
              <td class="num"><strong>0.142 s</strong> / 0.143 s</td>
              <td class="num">274.68 ms / 271.90 ms</td>
              <td class="num">21.76 ms / 21.67 ms</td>
            </tr>
            <tr>
              <td><strong><code>Q32</code></strong></td>
              <td>Full-table high-cardinality <code>GROUP BY WatchID, ClientIP</code> (100M unique groups) + Top-10</td>
              <td class="num"><strong>67.409 s</strong> / 73.224 s</td>
              <td class="num">506.74 ms / 506.08 ms</td>
              <td class="num">38.74 ms / 37.56 ms</td>
            </tr>
            <tr>
              <td><strong><code>Q36–Q42</code></strong></td>
              <td>Filtered <code>CounterID = 62</code> + <code>EventDate</code> range + <code>DATE_TRUNC</code> + <code>OFFSET</code> (7 queries; <code>Q42</code> <code>1.710 s</code> / <code>1.713 s</code>)</td>
              <td class="num"><strong>1.516 s – 2.203 s</strong> best</td>
              <td class="num">264.34 – 345.65 ms</td>
              <td class="num">19.07 – 20.69 ms</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="section section--tight" id="clickbench-all-43">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Full 43-Query Scorecard</span>
        <h2 class="section-title" style="font-size:1.55rem;">All 43 Official ClickBench Queries (<code>Q00–Q42</code>)</h2>
        <p class="section-sub">Every query executed unmodified from the official ClickBench SQL suite (<code>Q00</code> through <code>Q42</code>), <code>-tries 3</code>, with 100M <code>EXPLAIN</code> route and exact result row count alongside the <code>1M</code> and <code>100k</code> bare-metal row-store medians.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Query</th>
              <th class="num">100M Best</th>
              <th class="num">100M Med</th>
              <th class="num">100M Cold (Try 1)</th>
              <th>100M <code>EXPLAIN</code> Route</th>
              <th class="num">100M Rows</th>
              <th class="num">1M Med (Row)</th>
              <th class="num">100k Med (Row)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
${all43RowsHtml}
          </tbody>
        </table>
      </div>
    </section>
  `;

  return renderShell({
    title: "ClickBench 100M (43/43 SQL) Hybrid Columnar Milestone — TreeDB",
    description:
      "TreeDB passes 43/43 (100%) official ClickBench SQL queries on the full 100M (99,997,497-row) hits dataset in pure Go (CGO_ENABLED=0) on AWS EC2 m6i.8xlarge in 370.27 s best-of-3 sum (3.672 s geomean, 51.98 GiB post-load WAL-excl. disk), alongside 100k and 1M bare-metal baselines.",
    canonicalPath: "/clickbench",
    markdownPath: "/clickbench.md",
    currentNav: "benchmarks",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: "TreeDB ClickBench 100M (43/43) Pure-Go Hybrid Columnar SQL Milestone",
      url: "https://treedb.dev/clickbench",
      description:
        "Verified 100M (99,997,497 rows) AWS EC2 m6i.8xlarge ClickBench 43/43 hybrid columnar SQL benchmark results for TreeDB's embedded pure-Go SQL engine, alongside bare-metal 100k and 1M row-store baselines.",
    },
    bodyHtml,
  });
}

function buildDocsPage() {
  const bodyHtml = `
    <section class="page-hero">
      <div class="page-hero-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>Developer Reference</div>
      <h1 class="page-hero-title">Documentation</h1>
      <p class="page-hero-lead">Setup and operational guide for local coding-agent search, multi-repo daemons, code-linked memory, and the Go TreeDB storage engine.</p>
    </section>

    <div class="docs-shell">
      <aside class="docs-toc" aria-label="Documentation sections">
        <div class="docs-toc-title">On This Page</div>
        <nav class="docs-toc-list">
          <a href="#install">1. Install &amp; Setup</a>
          <a href="#multirepo">2. Multi-Repo Daemon</a>
          <a href="#commit-pinning">3. Branch-Exact Queries</a>
          <a href="#agent-memory">4. Agent Memory</a>
          <a href="#dashboard">5. Web Dashboard</a>
          <a href="#pi-extension">6. Pi Extension</a>
          <a href="#engine-quickstart">7. Go Engine</a>
          <a href="#okf-bundles">8. OKF v0.3 Bundles</a>
          <a href="#parquet-ingest">9. Parquet Ingest</a>
        </nav>
      </aside>

      <div class="docs-stack">
        <section class="tactile-card" id="install">
          <div class="agents-kicker">01 · Quickstart</div>
          <h2 class="tactile-card-title">Install &amp; Binary Verification</h2>
          <p class="tactile-card-sub">Prebuilt static binaries (<code>v0.16.0</code>) are published for macOS and Linux (arm64 and amd64). The installer verifies SHA-256 checksums before placing the binary in <code>~/.local/bin</code>, <code>treedb-repo-mcp setup</code> wires MCP config and skills for Claude Code, Codex, Cursor, and Antigravity, and <code>treedb-repo-mcp setup --emit-templates &lt;dir&gt;</code> emits project-local <code>.cursor/rules/treedb.mdc</code>, <code>CLAUDE.md</code>, and <code>AGENTS.md</code> templates.</p>
          <div class="tactile-panel" style="margin-top:1.1rem;">
            <div class="tactile-panel-head">
              <span class="tactile-panel-label">Install &amp; Index Current Repo</span>
              <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-target="doc-install-cmd">Copy</button>
            </div>
            <div class="tactile-codebox" id="doc-install-cmd">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync</code></pre>
            </div>
          </div>
        </section>

        <section class="tactile-card" id="multirepo">
          <div class="agents-kicker">02 · Control Plane</div>
          <h2 class="tactile-card-title">Multi-Repo Daemon</h2>
          <p class="tactile-card-sub">Run one multiplexed daemon across all your local repositories with unified health checks, file watchers, and safe fast-forward git polling (dirty or detached worktrees are skipped automatically).</p>
          <div class="tactile-panel" style="margin-top:1.1rem;">
            <div class="tactile-panel-head">
              <span class="tactile-panel-label">Manage Multiple Repositories</span>
              <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-target="doc-multirepo-cmd">Copy</button>
            </div>
            <div class="tactile-codebox" id="doc-multirepo-cmd">
<pre><code>treedb-repo-mcp repo add ~/dev/project-a
treedb-repo-mcp repo add ~/dev/project-b --no-github
treedb-repo-mcp repos status
treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml
treedb-repo-mcp daemon --config ~/.config/treedb-mcp/repos.toml --http 127.0.0.1:7337</code></pre>
            </div>
          </div>
        </section>

        <section class="tactile-card" id="commit-pinning">
          <div class="agents-kicker">03 · Git-Exact Overlay</div>
          <h2 class="tactile-card-title">Commit-Pinned Queries</h2>
          <p class="tactile-card-sub">Pass <code>ref="HEAD"</code> (or any commit SHA, branch, or tag) to search, symbol, and call-graph tools so results always match your exact branch:</p>
          <ul class="tactile-list">
            <li><strong>Zero-cost fast path:</strong> When the clean indexed base matches <code>ref</code>, queries hit TreeDB directly with zero overlay overhead.</li>
            <li><strong>Exact delta overlay:</strong> When your branch is ahead, TreeDB diffs against the base commit and overlays only modified files in memory.</li>
            <li><strong>Fail-closed safety:</strong> Invalid refs or huge diffs (&gt;500 files / 32 MiB) return an explicit error instead of silently returning stale code.</li>
          </ul>
        </section>

        <section class="tactile-card" id="agent-memory">
          <div class="agents-kicker">04 · Persistent Memory</div>
          <h2 class="tactile-card-title">Code-Linked Memory &amp; Multi-Agent Coordination</h2>
          <p class="tactile-card-sub">Store architectural invariants, issue-scoped session handoffs, and multi-agent messages or leases directly inside TreeDB:</p>
          <ul class="tactile-list">
            <li><strong>Automatic drift detection:</strong> Memories linked to file paths are checked against git on recall and surface a stale-code warning whenever those files change.</li>
            <li><strong>Scoped handoffs:</strong> Keep global memory for timeless repo facts and scope active debugging handoffs to the current branch or incident namespace.</li>
            <li><strong>Multi-agent messaging &amp; leases:</strong> Coordinate parallel agents with <code>agent_activity</code>, direct/broadcast <code>agent_message</code>, and cooperative heartbeat leases via <code>agent_lease</code>.</li>
            <li><strong>Drop-in compatibility:</strong> Run <code>treedb-repo-mcp memory-serve --compat=server-memory</code> (all 9 <code>@modelcontextprotocol/server-memory</code> tools) or pure-stdlib <code>integrations/mem0-treedb/</code>.</li>
            <li><strong>Built-in secret scanner:</strong> Blocks API keys, GitHub tokens, JWTs, and PEM private keys before writing.</li>
          </ul>
        </section>

        <section class="tactile-card" id="dashboard">
          <div class="agents-kicker">05 · Embedded Web UI</div>
          <h2 class="tactile-card-title">Web Dashboard &amp; Memory Explorer</h2>
          <p class="tactile-card-sub">Compiled directly into the single binary — inspect repo health, memories, drift warnings, active leases, and agent messages at <code>/dashboard</code>. Opt in anytime via <code>--http</code> (stdio MCP stays on a private Unix socket by default).</p>
          <div class="tactile-panel" style="margin-top:1.1rem;">
            <div class="tactile-panel-head">
              <span class="tactile-panel-label">Enable Local Web Dashboard</span>
              <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-target="doc-dash-cmd">Copy</button>
            </div>
            <div class="tactile-codebox" id="doc-dash-cmd">
<pre><code># Persist local web UI on http://127.0.0.1:7337/dashboard:
treedb-repo-mcp repo add "$(pwd)" --http 127.0.0.1:7337

# Or run standalone memory + coordination server:
treedb-repo-mcp memory-serve --http 127.0.0.1:7338</code></pre>
            </div>
          </div>
        </section>

        <section class="tactile-card" id="pi-extension">
          <div class="agents-kicker">06 · Pi Integration</div>
          <h2 class="tactile-card-title">Pi Extension</h2>
          <p class="tactile-card-sub">Install the native Pi package from npm for automatic <code>HEAD</code> pinning, first-turn memory recall, stale-code badges, and <code>/treedb-stats</code>.</p>
          <div class="tactile-panel" style="margin-top:1.1rem;">
            <div class="tactile-panel-head">
              <span class="tactile-panel-label">Install Pi Package</span>
              <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-target="doc-pi-cmd">Copy</button>
            </div>
            <div class="tactile-codebox" id="doc-pi-cmd">
<pre><code>pi install npm:@snissn/pi-treedb</code></pre>
            </div>
          </div>
        </section>

        <section class="tactile-card" id="engine-quickstart">
          <div class="agents-kicker">07 · Embedded Storage Engine</div>
          <h2 class="tactile-card-title">Go Storage Engine &amp; Durability Profiles</h2>
          <p class="tactile-card-sub">Import <code>github.com/snissn/gomap/TreeDB</code> (standalone <code>treedb.dev</code> root-module cutover tracked in <a class="link-action" href="https://github.com/snissn/gomap/issues/5972" target="_blank" rel="noopener">snissn/gomap#5972</a>). Profiles: <code>ProfileCommandWALDurable</code> (recommended default), <code>ProfileCommandWALRelaxed</code>, and <code>ProfileNoWALFast</code>.</p>
          <div class="tactile-panel" style="margin-top:1.1rem;">
            <div class="tactile-panel-head">
              <span class="tactile-panel-label">Open a Durable TreeDB Instance</span>
              <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-target="doc-go-cmd">Copy</button>
            </div>
            <div class="tactile-codebox" id="doc-go-cmd">
<pre><code>opts := treedb.OptionsFor(treedb.ProfileCommandWALDurable, "./data")
db, err := treedb.Open(opts)
if err != nil {
	log.Fatal(err)
}
defer db.Close()</code></pre>
            </div>
          </div>
        </section>

        <section class="tactile-card" id="okf-bundles">
          <div class="agents-kicker">08 · Open Knowledge Format (OKF v0.3) · Landed on <code>main</code></div>
          <h2 class="tactile-card-title">OKF v0.3 Knowledge Bundles, Qualifiers &amp; <code>doc_graph(mode="okf")</code></h2>
          <p class="tactile-card-sub">Index any Open Knowledge Format (OKF v0.3) Markdown bundle on <code>snissn/treedb-repo-mcp</code> <code>main</code> (<code>#397</code>) with zero new top-level MCP tools and full commit-overlay parity:</p>
          <ul class="tactile-list">
            <li><strong>Automatic bundle ingestion:</strong> Detects ancestor <code>index.md</code> roots, strips YAML frontmatter with line-exact chunk offsets, indexes OKF §6.4 links into <code>doc_edges</code>, and computes trust tiers (<code>attested</code> / <code>verified</code> / <code>unverified</code>) plus presence-aware freshness (<code>stale_after</code>).</li>
            <li><strong>Collision-free inline qualifiers on <code>search</code> &amp; <code>search_code</code>:</strong> Filter by <code>okf:type=</code>, <code>okf:tag=</code>, <code>okf:trust=</code>, <code>okf:status=</code> (default excludes deprecated; pass <code>okf:status=any</code> to include), <code>okf:fresh</code>, and <code>okf:bundle=</code> (use <code>okf:bundle=.</code> for a root-level bundle).</li>
            <li><strong>Zero-FS bundle health &amp; lineage:</strong> Call <code>doc_graph(mode="okf")</code> (optional <code>path="."</code> or nested bundle root) to inspect conformance, findings, trust breakdown, stale counts, and superseded concept maps in <code>0.39 ms</code> p50 directly from TreeDB.</li>
          </ul>
          <div class="tactile-panel" style="margin-top:1.1rem;">
            <div class="tactile-panel-head">
              <span class="tactile-panel-label">Index &amp; Query an OKF v0.3 Bundle</span>
              <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-target="doc-okf-cmd">Copy</button>
            </div>
            <div class="tactile-codebox" id="doc-okf-cmd">
<pre><code># Index a local OKF v0.3 bundle folder (built from snissn/treedb-repo-mcp main):
treedb-repo-mcp sync --dir /path/to/okf-bundle --data-dir ~/.local/share/treedb-okf
treedb-repo-mcp mcp --dir /path/to/okf-bundle --data-dir ~/.local/share/treedb-okf --profile=docs

# Example MCP search queries (zero extra schema params):
#   search(query="okf:type=Metric okf:fresh revenue")
#   search(query="okf:trust=attested okf:bundle=.")
#   doc_graph(mode="okf", path=".")</code></pre>
            </div>
          </div>
        </section>

        <section class="tactile-card" id="parquet-ingest">
          <div class="agents-kicker">09 · First-Class Parquet Ingest &amp; ColumnSplit · Landed on <code>snissn/gomap</code> <code>main</code></div>
          <h2 class="tactile-card-title">Parallel Parquet Ingest, SQL <code>COPY FROM '*.parquet'</code> &amp; <code>ColumnSplit</code> (<code>T3CS</code>)</h2>
          <p class="tactile-card-sub">Pure-Go (<code>CGO_ENABLED=0</code>) parallel Parquet ingestion for local embedded collections, SQL tables, and immutable object-store split sets — backed by TreeDB's shared <code>AutoCodec</code> (<code>#7049</code> + <code>#7230</code> deep optimization wave <code>cdebb31af967</code>: PRs <code>#7248</code>, <code>#7245</code>, <code>#7243</code>, <code>#7247</code>, <code>#7265</code>, <code>#7282</code>):</p>
          <ul class="tactile-list">
            <li><strong>Parallel local Parquet ingest (<code>Collection.IngestFiles</code> &amp; SQL <code>COPY</code>):</strong> Row-group-parallel pure-Go ingestion with direct columnar page reads, leaf-level column projection (<code>ParquetColumns</code>), automatic <code>.parquet</code> glob detection, explicit SQL column lists, and <code>ON_ERROR ignore</code>. Arena-backed parallel <code>TD1D</code> pre-encoding on durable <code>ENGINE = row</code> delivers <strong>1.33M rows/s</strong> median (<strong>1.40M rows/s</strong> peak, <code>-95.3%</code> allocs, <code>6.43 MB</code> WAL-excluded vs. <code>10.99 MB</code> Parquet = <strong>42% smaller</strong>); direct declared-column prebuild on <code>ENGINE = column</code> cuts heap allocations <strong>-96.2% to -98.9%</strong>; mixed 11-col OTel runs <strong>266k–322k rows/s</strong> at <strong>14.71 MB</strong> WAL-excluded vs. <strong>24.07 MB</strong> Parquet (<strong>39% smaller than Parquet</strong>, <code>host111</code>).</li>
            <li><strong>Shared <code>AutoCodec</code> &amp; zero-map primitives:</strong> <code>collections.EncodeAutoBlock</code> / <code>DecodeAutoBlock</code> chooses <code>AutoBlockCodecRaw</code>, <code>AutoBlockCodecMinLZ</code>, or <code>AutoBlockCodecZSTD</code> across <code>AutoCodecSpeed</code> (<strong>5.14M rows/s</strong>, <code>6.11×</code>, <code>-99.8%</code> allocs), <code>AutoCodecBalanced</code> (<strong>3.24M rows/s</strong>, <code>6.53×</code>), and <code>AutoCodecDensity</code> (<strong>2.72M rows/s</strong>, <code>6.58×</code>) on <code>host111</code> (Ryzen 7 9700X); <code>AppendStringMapPairs</code> hits <strong>9.59M rows/s</strong> (<code>-99.9%</code> allocs) and <code>TextV3Writer.AddDocument</code> hits <strong>1.67M docs/s</strong> (<code>2.48×</code> faster, <code>-96.9%</code> allocs).</li>
            <li><strong>O(R) Streaming <code>objstore.BuildSplitSetFromParquet</code> (<code>ColumnSplit</code> <code>T3CS</code>):</strong> Single-pass bounded-RAM builder with flat arenas and parallel straddling-unit split finishing producing <code>cols.tcs</code>, optional cold <code>extra.tcs</code>, and optional <code>text_v3.tca</code> with per-block Castagnoli CRC32C integrity, delta+zigzag zone maps &amp; bucketed RLE, lower-hex nibble packing, and atomic <code>splitset.json</code> publish at <strong>864k rows/s</strong> median (<strong>894k rows/s</strong> peak, <code>1.64×</code> faster, <code>-93.8%</code> allocs on 100k streaming 16-col OTel + <code>TextV3</code>) and <strong>3.20–3.26 s</strong> on real 1M OTel Parquet (<code>1.39×</code> faster, <code>host111</code>).</li>
          </ul>
          <div class="tactile-panel" style="margin-top:1.1rem;" data-workbench>
            <div class="tactile-panel-head">
              <span class="tactile-panel-label">Parquet Ingest Quickstart</span>
              <button class="tactile-btn tactile-btn--secondary tactile-btn--sm" type="button" data-copy-active>Copy</button>
            </div>
            <div class="tactile-tabs" role="tablist" aria-label="Parquet ingest APIs">
              <button class="tactile-tab" role="tab" aria-selected="true" aria-controls="doc-pq-go" id="tab-doc-pq-go">Go <code>IngestFiles</code></button>
              <button class="tactile-tab" role="tab" aria-selected="false" aria-controls="doc-pq-sql" id="tab-doc-pq-sql">SQL <code>COPY</code></button>
              <button class="tactile-tab" role="tab" aria-selected="false" aria-controls="doc-pq-split" id="tab-doc-pq-split">S3 <code>BuildSplitSetFromParquet</code></button>
            </div>
            <div class="tactile-codebox">
              <div class="tab-panel is-active" id="doc-pq-go" role="tabpanel" aria-labelledby="tab-doc-pq-go">
<pre><code>// Pure-Go (CGO_ENABLED=0) parallel row-group Parquet ingest with leaf-level column projection
res, err := col.IngestFiles(ctx, []string{"data/*.parquet"}, collections.IngestFilesOptions{
	Format:         collections.IngestFilesFormatParquet, // optional: auto-detected for *.parquet
	ParquetColumns: []string{"_id", "ts", "service", "body"},
})
// Measured (host111): 1.33M rows/s durable ENGINE=row (1.40M peak, -95.3% allocs, -42% vs Parquet); 266k-322k rows/s mixed OTel (-39% vs Parquet)</code></pre>
              </div>
              <div class="tab-panel" id="doc-pq-sql" role="tabpanel" aria-labelledby="tab-doc-pq-sql">
<pre><code>-- Direct Parquet glob ingest via TreeDB/sql (auto-detects .parquet or explicit FORMAT parquet)
COPY logs FROM '/data/otel/*.parquet' WITH (FORMAT parquet);

-- Explicit column projection + resilient ingest
COPY logs (_id, ts, service, body) FROM '/data/otel/*.parquet' WITH (FORMAT parquet, ON_ERROR ignore);</code></pre>
              </div>
              <div class="tab-panel" id="doc-pq-split" role="tabpanel" aria-labelledby="tab-doc-pq-split">
<pre><code>// Single-pass O(R) bounded-RAM streaming builder (peak producer FDs = 1) -> cols.tcs + extra.tcs + text_v3.tca
manifest, err := objstore.BuildSplitSetFromParquet(ctx, backend, "otel_logs", []string{"data/*.parquet"}, objstore.ParquetSplitBuildOptions{
	NumSplits: 64,
	WithinSplitSortKeys: []objstore.ParquetSplitSortKey{
		{Column: "Timestamp", BucketDiv: 60e9},
		{Column: "ServiceName"},
		{Column: "Timestamp"},
	},
	TimestampColumn:    "Timestamp",
	TimestampBucketDiv: 60e9,
	PartitionColumn:    "ServiceName",
	TextIndexColumn:    "Body",
	ColdColumns:        []string{"LogAttributes", "ResourceAttributes"},
})
// Measured (host111, 16-col OTel Parquet -> 4 sorted splits + TextV3 + splitset.json): 361,330 rows/s</code></pre>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;

  return renderShell({
    title: "Documentation — TreeDB & TreeDB for Agents",
    description:
      "Setup and operational documentation for treedb-repo-mcp, @snissn/pi-treedb, commit-pinned git overlays, code-linked agent memory, and the Go TreeDB storage engine.",
    canonicalPath: "/docs",
    markdownPath: "/docs.md",
    currentNav: "docs",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: "TreeDB & TreeDB for Agents Documentation",
      url: "https://treedb.dev/docs",
      description: "Setup, CLI, MCP, and Go storage engine reference for TreeDB.",
    },
    bodyHtml,
  });
}

function buildPalettePage() {
  const bluePresets = [
    {
      id: "sky-cerulean",
      name: "Sky Cerulean",
      badge: "Recommended",
      pressed: "true",
      lightMain: "#0b75b8",
      lightHover: "#008ee0",
      lightSoft: "#c8eaff",
      lightTint: "#edf7fd",
      darkMain: "#3cb4ff",
      darkHover: "#6ec9ff",
      darkSoft: "#152b3a",
      darkTint: "#142029",
      meta: "OKLCH H=245° · 4.57:1 on ivory · 4.94:1 on white · #00aaff hue family",
    },
    {
      id: "deep-azure",
      name: "Deep Azure",
      badge: "AA 5.2:1",
      pressed: "false",
      lightMain: "#0c6ca8",
      lightHover: "#1282c8",
      lightSoft: "#c3ebff",
      lightTint: "#ebf6fc",
      darkMain: "#38aef5",
      darkHover: "#6bc5fa",
      darkSoft: "#142936",
      darkTint: "#131f27",
      meta: "OKLCH H=245° · 5.22:1 on ivory · exact #c3ebff soft surface",
    },
    {
      id: "electric-sky",
      name: "Electric Sky",
      badge: "#00aaff Hover",
      pressed: "false",
      lightMain: "#007ec7",
      lightHover: "#00aaff",
      lightSoft: "#c3ebff",
      lightTint: "#eaf7ff",
      darkMain: "#29b6ff",
      darkHover: "#66ccff",
      darkSoft: "#122c3d",
      darkTint: "#111f2a",
      meta: "OKLCH H=245° · 4.04:1 on ivory · vivid #00aaff hover + #c3ebff soft",
    },
    {
      id: "pacific-teal",
      name: "Pacific Teal-Blue",
      badge: "Near Green",
      pressed: "false",
      lightMain: "#0e789c",
      lightHover: "#1492bc",
      lightSoft: "#c5eef7",
      lightTint: "#ebf7fa",
      darkMain: "#36b9e0",
      darkHover: "#68cdeb",
      darkSoft: "#142a33",
      darkTint: "#121f25",
      meta: "OKLCH H=229° · 4.65:1 on ivory · analogous bridge to #2d9e2c green",
    },
    {
      id: "crisp-cobalt",
      name: "Crisp Cobalt",
      badge: "Editorial",
      pressed: "false",
      lightMain: "#1568b5",
      lightHover: "#1f80db",
      lightSoft: "#cce8ff",
      lightTint: "#edf5fd",
      darkMain: "#52a8ff",
      darkHover: "#7fc0ff",
      darkSoft: "#17273b",
      darkTint: "#141d29",
      meta: "OKLCH H=252° · 5.29:1 on ivory · cooler ink without purple cast",
    },
    {
      id: "legacy-indigo",
      name: "Legacy Indigo",
      badge: "Before",
      pressed: "false",
      lightMain: "#3435b4",
      lightHover: "#4748cc",
      lightSoft: "#dcdcfa",
      lightTint: "#f2f2fc",
      darkMain: "#7b7df2",
      darkHover: "#9a9cf7",
      darkSoft: "#23233d",
      darkTint: "#1c1c2e",
      meta: "OKLCH H=274° · old default — compare directly against warm ivory",
    },
  ];

  const bluePresetsHtml = bluePresets
    .map(
      (p) => `
          <button
            class="blue-preset-btn"
            type="button"
            data-blue-preset="${p.id}"
            data-preset-label="${p.name}"
            data-light-main="${p.lightMain}"
            data-light-hover="${p.lightHover}"
            data-light-soft="${p.lightSoft}"
            data-light-tint="${p.lightTint}"
            data-dark-main="${p.darkMain}"
            data-dark-hover="${p.darkHover}"
            data-dark-soft="${p.darkSoft}"
            data-dark-tint="${p.darkTint}"
            aria-pressed="${p.pressed}"
          >
            <span class="blue-preset-head">
              <span class="blue-preset-name">${p.name}</span>
              <span class="blue-preset-badge">${p.badge}</span>
            </span>
            <span class="blue-preset-swatches" aria-hidden="true">
              <span style="background:${p.lightMain};" title="Light main ${p.lightMain}"></span>
              <span style="background:${p.lightHover};" title="Light hover ${p.lightHover}"></span>
              <span style="background:${p.lightSoft};" title="Light soft ${p.lightSoft}"></span>
              <span style="background:${p.darkMain};" title="Dark main ${p.darkMain}"></span>
            </span>
            <span class="blue-preset-meta">${p.meta}</span>
          </button>`,
    )
    .join("");

  const bodyHtml = `
    <div class="palette-page">
      <section class="page-hero">
        <div class="page-hero-kicker"><span class="agents-kicker-dot" aria-hidden="true"></span>Design System · Color Theory Specimen</div>
        <h1 class="page-hero-title">TreeDB Color Palette &amp; Site Components</h1>
        <p class="page-hero-lead">OKLCH-calibrated expansion of the TreeDB visual system: warm ivory canvas (<code>107°</code>), botanical green primary (<code>143°</code>), sky-cerulean blue secondary (<code>245°</code>), and warm crimson red (<code>27°</code>). Toggle Light/Dark in the header and click any Blue preset below to live-test every component on the page.</p>
        <div class="palette-row-flex" style="margin-top:1.1rem; justify-content:center;">
          <a class="tactile-btn tactile-btn--primary" href="#blue-explorer">Iterate Secondary Blue</a>
          <a class="tactile-btn tactile-btn--secondary" href="/benchmarks#clickhouse">View Red Warm Row on /benchmarks</a>
          <a class="link-action" href="#component-kit">Jump to Component Kit →</a>
        </div>
      </section>

      <section class="section section--tight" id="blue-explorer">
        <div class="section-head">
          <span class="eyebrow">01 · Color Theory &amp; Secondary Blue Iteration</span>
          <h2 class="section-title" style="font-size:1.5rem;">Perceptual OKLCH Triad + Live Secondary Blue Switcher</h2>
          <p class="section-sub">Old <code>--accent-secondary</code> (<code>#3435b4</code>, OKLCH <code>274°</code>) sat in cold indigo-violet and clashed with warm yellow-ivory <code>#f7f7ea</code>. Shifting to the <code>#00aaff</code> cerulean family (<code>242°–245°</code>) gives a crisp <code>+102°</code> sky counterpart to TreeDB green (<code>143°</code>), while soft blue <code>#c8eaff</code> / <code>#c3ebff</code> matches <code>--bg-secondary</code> (<code>#e8e8c2</code>) at identical OKLCH lightness (<code>0.92</code>) and chroma (<code>0.05</code>). Completing the triad at <code>27°</code> produces Warm Crimson (<code>#c32f2c</code> / <code>#fcebe8</code>) for warm rows and semantic alerts.</p>
        </div>

        <div class="palette-theory-grid">
          <div class="tactile-card">
            <div class="agents-kicker">Interactive Preview · Active Secondary Blue</div>
            <p class="tactile-card-sub" style="margin-bottom:0.85rem;">Active preset: <strong data-blue-active-summary>Sky Cerulean (Light: #0b75b8 · hover #008ee0 · soft #c8eaff)</strong>. Click any option to update every eyebrow, link, focus ring, CLI prompt, button, and callout on this page live:</p>
            <div class="palette-blue-bar" role="group" aria-label="Secondary blue presets">
              ${bluePresetsHtml}
            </div>
          </div>

          <div class="palette-wheel-card">
            <svg class="palette-wheel-svg" viewBox="0 0 240 240" role="img" aria-label="OKLCH perceptual hue triad showing Ivory 107°, Green 143°, Cerulean Blue 245°, and Warm Crimson Red 27°">
              <circle cx="120" cy="120" r="88" fill="none" stroke="var(--rule-strong)" stroke-width="1.5" stroke-dasharray="4 4" />
              <circle cx="120" cy="120" r="56" fill="none" stroke="var(--rule)" stroke-width="1" />
              <polygon points="198,160 50,173 83,40" fill="none" stroke="var(--border-hard)" stroke-width="1.75" stroke-linejoin="round" />
              <line x1="120" y1="120" x2="94" y2="204" stroke="var(--rule-strong)" stroke-width="1.5" stroke-dasharray="3 3" />
              <circle cx="94" cy="204" r="10" fill="#e8e8c2" stroke="var(--border-hard)" stroke-width="2" />
              <circle cx="50" cy="173" r="14" fill="var(--accent)" stroke="var(--border-hard)" stroke-width="2" />
              <circle cx="83" cy="40" r="14" fill="var(--accent-secondary)" stroke="var(--border-hard)" stroke-width="2" />
              <circle cx="198" cy="160" r="14" fill="var(--accent-red)" stroke="var(--border-hard)" stroke-width="2" />
              <circle cx="126" cy="32" r="7" fill="#3435b4" stroke="var(--border-hard)" stroke-width="1.5" opacity="0.55" />
              <text x="50" y="199" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">Green 143°</text>
              <text x="72" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-secondary)">Blue 245°</text>
              <text x="195" y="187" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent-red)">Red 27°</text>
              <text x="115" y="226" text-anchor="middle" font-size="10" font-weight="600" fill="var(--text-muted)">Ivory 107°</text>
              <text x="166" y="34" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--text-dim)">Old 274°</text>
              <text x="120" y="116" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">OKLCH</text>
              <text x="120" y="131" text-anchor="middle" font-size="10" font-weight="600" fill="var(--text-muted)">Triad</text>
            </svg>
            <p class="palette-wheel-caption">Perceptual triangle across <strong>Green (143°)</strong>, <strong>Blue (245°)</strong>, and <strong>Red (27°)</strong> grounded on warm <strong>Ivory (107°)</strong> paper.</p>
          </div>
        </div>
      </section>

      <section class="section section--tight" id="tokens">
        <div class="section-head">
          <span class="eyebrow">02 · Design Tokens</span>
          <h2 class="section-title" style="font-size:1.5rem;">Complete Surface, Ink &amp; 3-Accent Token Ladder</h2>
          <p class="section-sub">Every accent family shares an identical 4-step structure: <code>base</code> (AA text / fill), <code>hover</code> (brighter interactive step), <code>soft</code> (OKLCH <code>L=0.92</code> matching <code>--bg-secondary</code>), and <code>tint</code> (subtle row &amp; callout wash).</p>
        </div>

        <h3 style="margin:0 0 0.7rem; font-size:1.02rem;">Neutrals &amp; Surfaces</h3>
        <div class="palette-swatch-grid">
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--bg); color:var(--text);"><span>Aa</span><span>Canvas</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Page Background</span>
              <span class="swatch-token">--bg</span>
              <span class="swatch-hex">Light #f7f7ea · Dark #111310</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--bg-secondary); color:var(--text);"><span>Aa</span><span>Recessed</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Secondary Surface</span>
              <span class="swatch-token">--bg-secondary</span>
              <span class="swatch-hex">Light #e8e8c2 · Dark #1b1e19</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--surface); color:var(--text);"><span>Aa</span><span>Elevated</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Card &amp; Table Surface</span>
              <span class="swatch-token">--surface</span>
              <span class="swatch-hex">Light #ffffff · Dark #171a15</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--text); color:var(--bg);"><span>Aa</span><span>18.2:1</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Primary &amp; Body Ink</span>
              <span class="swatch-token">--text / --text-body</span>
              <span class="swatch-hex">#0b0b0b · #171718 / #f3f3e6</span>
            </div>
          </div>
        </div>

        <h3 style="margin:1.45rem 0 0.7rem; font-size:1.02rem;">Primary Green (Botanical Leaf · OKLCH 143°)</h3>
        <div class="palette-swatch-grid">
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent); color:var(--accent-ink);"><span>Primary</span><span>CTA</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Green Base</span>
              <span class="swatch-token">--accent</span>
              <span class="swatch-hex">Light #2d9e2c · Dark #35b434</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent-hover); color:var(--accent-ink);"><span>Hover</span><span>Active</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Green Hover</span>
              <span class="swatch-token">--accent-hover</span>
              <span class="swatch-hex">Light #35b434 · Dark #43c942</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent-soft); color:var(--text);"><span>Soft</span><span>L=0.93</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Green Soft</span>
              <span class="swatch-token">--accent-soft</span>
              <span class="swatch-hex">Light #d6f1d4 · Dark #1a2b19</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent-tint); color:var(--accent);"><span>Tint</span><span>Wash</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Green Row / Callout</span>
              <span class="swatch-token">--accent-tint</span>
              <span class="swatch-hex">Light #eef8ed · Dark #172216</span>
            </div>
          </div>
        </div>

        <h3 style="margin:1.45rem 0 0.7rem; font-size:1.02rem;">Secondary Blue (Sky Cerulean · OKLCH 245° — Live-Synced Above)</h3>
        <div class="palette-swatch-grid">
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent-secondary); color:var(--accent-secondary-ink);"><span>Secondary</span><span>AA</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Blue Base</span>
              <span class="swatch-token">--accent-secondary</span>
              <span class="swatch-hex" data-live-blue-hex="main">#0b75b8</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent-secondary-hover); color:var(--accent-secondary-ink);"><span>Hover</span><span>Vivid</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Blue Hover</span>
              <span class="swatch-token">--accent-secondary-hover</span>
              <span class="swatch-hex" data-live-blue-hex="hover">#008ee0</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent-secondary-soft); color:var(--text);"><span>Soft</span><span>L=0.92</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Blue Soft</span>
              <span class="swatch-token">--accent-secondary-soft</span>
              <span class="swatch-hex" data-live-blue-hex="soft">#c8eaff</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent-secondary-tint); color:var(--accent-secondary);"><span>Tint</span><span>Wash</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Blue Row / Callout</span>
              <span class="swatch-token">--accent-secondary-tint</span>
              <span class="swatch-hex" data-live-blue-hex="tint">#edf7fd</span>
            </div>
          </div>
        </div>

        <h3 style="margin:1.45rem 0 0.7rem; font-size:1.02rem;">Warm / Semantic Red (Warm Crimson · OKLCH 27° — Used for Benchmark Warm Rows)</h3>
        <div class="palette-swatch-grid">
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent-red); color:var(--accent-red-ink);"><span>Warm</span><span>5.17:1</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Red Base</span>
              <span class="swatch-token">--accent-red</span>
              <span class="swatch-hex">Light #c32f2c · Dark #f36358</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent-red-hover); color:var(--accent-red-ink);"><span>Hover</span><span>Active</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Red Hover</span>
              <span class="swatch-token">--accent-red-hover</span>
              <span class="swatch-hex">Light #d94139 · Dark #f78177</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent-red-soft); color:var(--text);"><span>Soft</span><span>L=0.92</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Red Soft</span>
              <span class="swatch-token">--accent-red-soft</span>
              <span class="swatch-hex">Light #ffdcd6 · Dark #321c1a</span>
            </div>
          </div>
          <div class="swatch-card">
            <div class="swatch-chip" style="background:var(--accent-red-tint); color:var(--accent-red);"><span>Warm Row</span><span>4.83:1</span></div>
            <div class="swatch-meta">
              <span class="swatch-role">Red Row / Callout</span>
              <span class="swatch-token">--accent-red-tint</span>
              <span class="swatch-hex">Light #fcebe8 · Dark #261918</span>
            </div>
          </div>
        </div>
      </section>

      <div class="statement-band" style="margin:1.5rem 0;">
        <div class="statement-band-inner">
          <p class="statement-band-lead">Full-bleed Statement Band: TreeDB has insane performance. Check out our <a href="/benchmarks">benchmarks</a>.</p>
        </div>
      </div>

      <section class="section section--tight" id="component-kit">
        <div class="section-head">
          <span class="eyebrow">03 · Site Component Kitchen Sink</span>
          <h2 class="section-title" style="font-size:1.5rem;">Every Element Used Across <code>treedb.dev</code></h2>
          <p class="section-sub">Typography, eyebrows, inline code, links, focus outlines, tactile buttons, filter tabs, cards, stat trays, semantic callouts, CLI workbenches, and benchmark tables — all wired directly to the live tokens.</p>
        </div>

        <div class="palette-specimen-grid">
          <div class="tactile-card">
            <span class="eyebrow">Eyebrow Kicker (--accent-secondary)</span>
            <h2 style="margin:0.35rem 0 0.45rem; font-size:1.45rem; line-height:1.18;">Heading Scale &amp; Running Prose</h2>
            <p style="margin:0 0 0.75rem; color:var(--text-body);">Body copy uses <code>--text-body</code> with inline code pills like <code>auto_aggregate_metadata</code> and <code>ProfileCommandWALDurable</code>. Secondary metadata uses <span style="color:var(--text-muted);">--text-muted</span> and <span style="color:var(--text-dim);">--text-dim</span>.</p>
            <div class="palette-row-flex" style="margin-bottom:0.85rem;">
              <a class="link-action" href="#blue-explorer">Primary Action Link →</a>
              <a class="link-action" href="/benchmarks#clickhouse">Inspect ClickHouse Table →</a>
            </div>
            <p class="note-line" style="margin-top:0;"><strong>Footnote (<code>.note-line</code>):</strong> Honest caveats and methodology notes sit in muted ink below tables and cards.</p>
          </div>

          <div class="tactile-card">
            <span class="eyebrow">Buttons, Pills, Tabs &amp; Focus Ring</span>
            <div class="palette-row-flex" style="margin:0.65rem 0 0.9rem;">
              <button class="tactile-btn tactile-btn--primary" type="button">Primary Green</button>
              <button class="tactile-btn tactile-btn--blue" type="button">Secondary Blue</button>
              <button class="tactile-btn tactile-btn--red" type="button">Warm Red</button>
              <button class="tactile-btn tactile-btn--secondary" type="button">Surface</button>
              <button class="tactile-btn tactile-btn--secondary tactile-btn--sm palette-focus-demo" type="button">Focus Ring</button>
            </div>
            <div class="palette-row-flex" style="margin-bottom:0.95rem;">
              <span class="semantic-pill semantic-pill--green">Green · Pass</span>
              <span class="semantic-pill semantic-pill--blue">Blue · Info</span>
              <span class="semantic-pill semantic-pill--red">Red · Warm</span>
              <span class="semantic-pill semantic-pill--ivory">Ivory · Neutral</span>
            </div>
            <div class="suite-tabs" role="tablist" aria-label="Specimen tabs">
              <button class="suite-tab" type="button" role="tab" aria-selected="true">Active Suite Tab</button>
              <button class="suite-tab" type="button" role="tab" aria-selected="false">Inactive Tab</button>
              <button class="suite-tab" type="button" role="tab" aria-selected="false">ClickHouse 1B</button>
            </div>
          </div>
        </div>

        <div class="palette-specimen-grid--3 palette-specimen-grid" style="margin-top:1.25rem;">
          <div class="semantic-callout semantic-callout--green">
            <strong>Primary Green Callout</strong>
            Verified durability &amp; benchmark wins (<code>5/5</code> SHA-256 parity).
          </div>
          <div class="semantic-callout semantic-callout--blue">
            <strong>Secondary Blue Callout</strong>
            Links, eyebrows, CLI prompts, focus outlines, and informational guidance.
          </div>
          <div class="semantic-callout semantic-callout--red">
            <strong>Warm Red Callout</strong>
            Warm-cache benchmark rows, latency alerts, and high-attention caveats.
          </div>
        </div>

        <div class="palette-specimen-grid" style="margin-top:1.25rem;">
          <div class="tactile-card tactile-card--ivory">
            <div class="agents-kicker">Tactile Card (Ivory) + Stat Tray</div>
            <h3 class="tactile-card-title" style="font-size:1.18rem;">1B Row Summary Strip</h3>
            <p class="tactile-card-sub" style="margin-top:0.35rem;">Recessed ivory card pairing a 4-column tabular stat tray with tactile checklist bullets as used on <code>/agents</code> and <code>/use-cases</code>.</p>
            <div class="stat-tray stat-tray--4" style="margin-top:0.85rem;">
              <div class="stat-tray-item"><strong>16m 11s</strong><span>Parallel Load</span></div>
              <div class="stat-tray-item"><strong>97.94 GiB</strong><span>Disk Footprint</span></div>
              <div class="stat-tray-item"><strong>0.130 ms</strong><span>Q3 Warm</span></div>
              <div class="stat-tray-item"><strong>7,946×</strong><span>vs. ClickHouse</span></div>
            </div>
            <ul class="tactile-list" style="margin-top:1rem;">
              <li><strong>Zero motion baseline:</strong> crisp <code>2px</code> borders and hard offset shadows with no animation jitter.</li>
              <li><strong>Accessible contrast:</strong> all 3 accent bases meet WCAG AA against ivory canvas and white surfaces.</li>
              <li><strong>Theme parity:</strong> light &amp; dark palettes share matching OKLCH hue angles and contrast tiers.</li>
            </ul>
          </div>

          <div class="tactile-card">
            <div class="agents-kicker">CLI Command Strip + Tabbed Workbench</div>
            <div class="cmd-bar" style="margin-top:0.55rem; margin-bottom:0.9rem;">
              <code><span class="cmd-prompt">$</span>${INSTALL_CMD}</code>
              <button class="copy-btn" type="button" data-copy-text="${INSTALL_CMD}">Copy</button>
            </div>
            ${renderClientWorkbench("palette")}
          </div>
        </div>

        <div class="palette-specimen-grid" style="margin-top:1.25rem;">
          <div class="surface-card surface-card--green" style="padding:1.15rem 1.25rem;">
            <span class="eyebrow">Legacy / Optional Sheet</span>
            <h3 style="margin:0.3rem 0 0.35rem; font-size:1.08rem;"><code>.surface-card--green</code></h3>
            <p style="margin:0; font-size:0.92rem; color:var(--text-muted);">2px primary green border card used on focal sheets.</p>
          </div>
          <div class="surface-card surface-card--subtle" style="padding:1.15rem 1.25rem;">
            <span class="eyebrow">Legacy / Optional Sheet</span>
            <h3 style="margin:0.3rem 0 0.35rem; font-size:1.08rem;"><code>.surface-card--subtle</code></h3>
            <p style="margin:0; font-size:0.92rem; color:var(--text-muted);">Quiet neutral hairline sheet for secondary context blocks.</p>
          </div>
        </div>
      </section>

      <section class="section section--tight" id="table-specimens">
        <div class="section-head">
          <span class="eyebrow">04 · Benchmark Table Specimen (Warm Red + Cold Blue Rows)</span>
          <h2 class="section-title" style="font-size:1.5rem;">ClickHouse 1B Table with Paired Columns, Warm Crimson &amp; Cold Cerulean Rows</h2>
          <p class="section-sub">Warm rows use pale <code>--row-warm</code> (<code>#fdf3f1</code> light / <code>#201918</code> dark) and Cold rows use pale <code>--row-cold</code> (<code>#f3f9fe</code> light / <code>#151d22</code> dark), keeping <code>WARM</code> and <code>COLD</code> labels in the same neutral text ink.</p>
        </div>

        <div class="table-wrap">
          <table class="data-table ch-bench-table table--no-sticky-col">
            <colgroup>
              <col class="ch-col-query" />
              <col class="ch-col-cache" />
              <col class="ch-col-ch" />
              <col class="ch-col-tdb-auto" />
              <col class="ch-col-tdb-pure" />
              <col class="ch-col-ratio-auto" />
              <col class="ch-col-ratio-pure" />
            </colgroup>
            <thead>
              <tr class="ch-thead-group">
                <th rowspan="2"><span class="ch-query-th-inner"><span>Query</span><button class="ch-sql-toggle-all" type="button" data-sql-toggle-all aria-expanded="false">Expand SQL</button></span></th>
                <th class="ch-cache-col" rowspan="2">Cache</th>
                <th class="num" rowspan="2">ClickHouse</th>
                <th class="ch-group-th" colspan="2">TreeDB</th>
                <th class="ch-group-th" colspan="2">Ratio</th>
              </tr>
              <tr class="ch-thead-sub">
                <th class="num ch-sub-th ch-sub-th--first">Auto</th>
                <th class="num ch-sub-th">JSONBench*</th>
                <th class="num ch-sub-th ch-sub-th--first">Auto</th>
                <th class="num ch-sub-th">JSONBench*</th>
              </tr>
            </thead>
            <tbody class="ch-query-group">
              <tr class="ch-row--warm">
                <td class="ch-query-cell" rowspan="2">
                  <div class="ch-query-head">
                    <span class="ch-query-tag">Q1</span>
                    <span class="ch-query-title">Event Volume Breakdown</span>
                  </div>
                  <pre class="ch-sql ch-sql--compact"><code><span class="ch-sql-kw">SELECT</span> data.commit.collection <span class="ch-sql-kw">AS</span> event, COUNT(*) <span class="ch-sql-kw">AS</span> count
<span class="ch-sql-kw">FROM</span> bluesky
<span class="ch-sql-kw">GROUP BY</span> event <span class="ch-sql-kw">ORDER BY</span> count <span class="ch-sql-kw">DESC</span>;</code></pre>
                </td>
                <td class="ch-cache-col"><span class="ch-mode-label">Warm</span></td>
                <td class="num"><strong>173 ms</strong></td>
                <td class="num ch-sub-cell--first"><strong>0.079 ms</strong></td>
                <td class="num ch-sub-cell--pure"><strong>44.0 ms</strong></td>
                <td class="num ch-outcome-col ch-sub-cell--first"><strong>2,190×</strong></td>
                <td class="num ch-outcome-col ch-sub-cell--pure"><strong>3.93×</strong></td>
              </tr>
              <tr class="ch-row--cold">
                <td class="ch-cache-col"><span class="ch-mode-label">Cold</span></td>
                <td class="num"><strong>225 ms</strong></td>
                <td class="num ch-sub-cell--first"><strong>28.3 ms</strong></td>
                <td class="num ch-sub-cell--pure"><strong>82.8 ms</strong></td>
                <td class="num ch-outcome-col ch-sub-cell--first"><strong>7.94×</strong></td>
                <td class="num ch-outcome-col ch-sub-cell--pure"><strong>2.72×</strong></td>
              </tr>
            </tbody>
            <tbody class="ch-query-group">
              <tr class="ch-row--warm">
                <td class="ch-query-cell" rowspan="2" data-sql-expandable data-sql-expanded="false">
                  <div class="ch-query-head">
                    <span class="ch-query-tag">Q3</span>
                    <span class="ch-query-title">Hourly Feed Engagement Histogram</span>
                    <button class="ch-sql-collapse" type="button" data-sql-toggle aria-expanded="false" hidden>Collapse</button>
                  </div>
                  <pre class="ch-sql ch-sql--compact"><code><span class="ch-sql-kw">SELECT</span> data.commit.collection <span class="ch-sql-kw">AS</span> event, <button class="ch-sql-ellipsis" type="button" data-sql-toggle aria-expanded="false" title="Expand full SQL">…</button>, COUNT(*)
<span class="ch-sql-kw">FROM</span> bluesky <span class="ch-sql-kw">WHERE</span> data.kind = 'commit' <span class="ch-sql-kw">AND</span> <button class="ch-sql-ellipsis" type="button" data-sql-toggle aria-expanded="false" title="Expand full SQL">…</button>
<span class="ch-sql-kw">GROUP BY</span> event, hour_of_day <span class="ch-sql-kw">ORDER BY</span> hour_of_day, event;</code></pre>
                  <pre class="ch-sql ch-sql--full" hidden><code><span class="ch-sql-kw">SELECT</span> data.commit.collection <span class="ch-sql-kw">AS</span> event,
       toHour(fromUnixTimestamp64Micro(data.time_us)) <span class="ch-sql-kw">AS</span> hour_of_day,
       COUNT(*) <span class="ch-sql-kw">AS</span> count
<span class="ch-sql-kw">FROM</span> bluesky
<span class="ch-sql-kw">WHERE</span> data.kind = 'commit' <span class="ch-sql-kw">AND</span> data.commit.operation = 'create'
  <span class="ch-sql-kw">AND</span> data.commit.collection <span class="ch-sql-kw">IN</span> ('app.bsky.feed.post', 'app.bsky.feed.repost', 'app.bsky.feed.like')
<span class="ch-sql-kw">GROUP BY</span> event, hour_of_day <span class="ch-sql-kw">ORDER BY</span> hour_of_day, event;</code></pre>
                </td>
                <td class="ch-cache-col"><span class="ch-mode-label">Warm</span></td>
                <td class="num"><strong>1,033 ms</strong></td>
                <td class="num ch-sub-cell--first"><strong>0.130 ms</strong></td>
                <td class="num ch-sub-cell--pure"><strong>513.1 ms</strong></td>
                <td class="num ch-outcome-col ch-sub-cell--first"><strong>7,946×</strong></td>
                <td class="num ch-outcome-col ch-sub-cell--pure"><strong>2.01×</strong></td>
              </tr>
              <tr class="ch-row--cold">
                <td class="ch-cache-col"><span class="ch-mode-label">Cold</span></td>
                <td class="num"><strong>6,992 ms</strong></td>
                <td class="num ch-sub-cell--first"><strong>25.9 ms</strong></td>
                <td class="num ch-sub-cell--pure"><strong>555.6 ms</strong></td>
                <td class="num ch-outcome-col ch-sub-cell--first"><strong>270×</strong></td>
                <td class="num ch-outcome-col ch-sub-cell--pure"><strong>12.6×</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="table-wrap" style="margin-top:1.35rem;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Standard Data Table</th>
                <th>Role</th>
                <th class="num">Light Hex</th>
                <th class="num">Dark Hex</th>
                <th>Contrast (Light / Dark)</th>
              </tr>
            </thead>
            <tbody>
              <tr class="row-highlight">
                <td><strong>Primary Green</strong></td>
                <td>CTAs, brand mark, active underlines</td>
                <td class="num"><code>#2d9e2c</code></td>
                <td class="num"><code>#35b434</code></td>
                <td>3.48:1 white · 6.87:1 dark</td>
              </tr>
              <tr>
                <td><strong>Secondary Blue</strong></td>
                <td>Eyebrows, links, CLI <code>$</code>, focus rings</td>
                <td class="num"><code data-live-blue-light="main">#0b75b8</code></td>
                <td class="num"><code data-live-blue-dark="main">#3cb4ff</code></td>
                <td>4.57:1 ivory · 8.15:1 dark</td>
              </tr>
              <tr>
                <td><strong>Warm Red</strong></td>
                <td>Warm benchmark rows, alerts, caveats</td>
                <td class="num"><code>#c32f2c</code></td>
                <td class="num"><code>#f36358</code></td>
                <td>5.17:1 ivory · 5.99:1 dark</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  return renderShell({
    title: "Color Palette & Component Kit — TreeDB",
    description:
      "Expanded OKLCH color palette (warm ivory, botanical green, sky-cerulean secondary blue, warm crimson red) and live site component specimen for treedb.dev.",
    canonicalPath: "/pallette",
    markdownPath: "/pallette.md",
    currentNav: "",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "TreeDB Color Palette & Component Kit",
      url: "https://treedb.dev/pallette",
      description: "Expanded OKLCH color palette and UI component specimen for treedb.dev.",
    },
    bodyHtml,
  });
}

function buildNotFoundPage() {
  const bodyHtml = `
    <section class="section">
      <div class="eyebrow">HTTP 404</div>
      <h1 class="section-title" style="margin-top:0.5rem;">Page not found.</h1>
      <p class="section-sub" style="margin-top:0.75rem;">The requested path does not exist on <code>treedb.dev</code>.</p>
      <div style="margin-top:1.75rem; display:flex; gap:1.25rem; flex-wrap:wrap;">
        <a class="btn-primary" href="/agents">TreeDB for Agents →</a>
        <a class="link-action" href="/">Home</a>
        <a class="link-action" href="/engine">Engine</a>
        <a class="link-action" href="/object-storage">Object Storage</a>
        <a class="link-action" href="/docs">Docs</a>
      </div>
    </section>
  `;

  return renderShell({
    title: "404 — TreeDB",
    description: "Page not found on treedb.dev.",
    canonicalPath: "/404",
    currentNav: "",
    bodyHtml,
  });
}

function buildMarkdownPages() {
  const indexMd = `# TreeDB

> TreeDB is a new B+Tree database engine built for speed, durability, and RAM/disk efficiency.

> **Pre-Alpha Developer Preview:** TreeDB is in Pre-Alpha Developer Preview — APIs & on-disk formats may evolve. Test it out & share feedback on GitHub: https://github.com/snissn/gomap

TreeDB has insane performance. Check out our [benchmarks](https://treedb.dev/benchmarks).

## Start with TreeDB-Powered Code Search and Memory for Your Agents

On SWE-bench Verified, TreeDB lifts pass rate from **10/20 to 15/20** with **-27.3% fewer tokens per solved issue** (78.2k vs. 107.5k). On ORCA-Bench SRE incidents, root-cause accuracy jumps from **52% to 87%** with **0 hallucinations**.

Install the TreeDB Skill and MCP Server to index your repos locally and keep persistent, git-checked memory across tasks — for Claude Code, Codex, Cursor, Pi, and Antigravity, without sending code to the cloud:

\`\`\`sh
curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync
\`\`\`

- Full agent guide: https://treedb.dev/agents (Markdown: https://treedb.dev/agents.md)
- Machine setup spec: https://treedb.dev/llms.txt · Full spec: https://treedb.dev/llms-full.txt

## Site Pages

- [TreeDB for Agents](https://treedb.dev/agents) (\`/agents.md\`): Commit-exact code search, AST call graphs, GitHub PR search, and drift-checked memory.
- [Use Cases](https://treedb.dev/use-cases) (\`/use-cases.md\`): All 6 TreeDB workloads — 1B-row Column Store / HTAP, MongoDB-compatible Document DB, Embedded KV, Multi-Repo Code & Docs MCP, Scoped Agentic Memory, and Enterprise RAG & PR Review Bot.
- [Storage Engine](https://treedb.dev/engine) (\`/engine.md\`): Command WAL + arena Memtable + dictionary-ZSTD compressed COW B+Tree; Embedded Go, MongoDB gateway, Native Wire, Raft.
- [Zero-Server Object-Storage Mode](https://treedb.dev/object-storage) (\`/object-storage.md\`): Index-local, log-remote HTTP \`Range\` serving over S3, Cloudflare R2, Latitude.sh, or GitHub Releases (\`1.53 MiB\` bootstrap, \`$0\` compute, \`$0\` TreeDB query fees).
- [Real-Time JSON Analytics](https://treedb.dev/analytics) (\`/analytics.md\`): Row Store, Hybrid Row + Column Sidecars, and Lossless Column Store in one embedded engine (microsecond \`_id\` point reads + 6/6 wins vs. ClickHouse 26.12 on 1B Bluesky events).
- [Benchmarks](https://treedb.dev/benchmarks) (\`/benchmarks.md\`): Full bare-metal numbers and honest caveats across all suites (coding agents, 5-way & 4 GiB survival, ClickHouse, PostgreSQL 17, MongoDB 9, SQLite, vectors, OpenSearch, \`server-memory\`, and \`mem0\` unified vector + graph).
- [ClickBench 100M (43/43 SQL) Milestone](https://treedb.dev/clickbench) (\`/clickbench.md\`): 43/43 (100%) official ClickBench SQL queries passing in pure Go (\`TreeDB/sql\` -> \`TreeDB/query\`, \`CGO_ENABLED=0\`) on full 100M (\`99,997,497\` rows) \`hits\` in durable hybrid columnar mode on AWS EC2 \`m6i.8xlarge\` (\`370.27 s\` best-of-3 / \`386.03 s\` med sum, \`3.672 s\` geomean, \`13.57 s\` reopen, \`51.98 GiB\` post-load / \`63.95 GiB\` post-compaction WAL-excl. disk), plus bare-metal \`100k\` (\`845.41 ms\`) & \`1M\` (\`11.24 s\`) row-store baselines.
- [Docs](https://treedb.dev/docs) (\`/docs.md\`): Install, \`repos.toml\`, \`ref\` overlays, \`agent_memories\`, Pi extension, and Go engine profiles.
`;

  const agentsMd = `# TreeDB for Agents (\`treedb-repo-mcp\`)

> Local code search, AST call graphs, GitHub PR history, and git-drift-checked memory in one static MIT-licensed Go binary.

## Install

\`\`\`sh
curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup          # wires MCP + bundled search & memory skills + client directives
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync
\`\`\`

Pi coding agent extension:

\`\`\`sh
treedb-repo-mcp repo add "$(pwd)" && treedb-repo-mcp sync
pi install npm:@snissn/pi-treedb
\`\`\`

## Four Core Capabilities (\`v0.16.0\`)

1. **Commit-exact code search (\`ref="HEAD"\`):** When \`ref\` matches the clean indexed base commit, queries hit TreeDB directly. When ahead on a feature branch, TreeDB computes \`git diff-tree\` and overlays \`git cat-file\` blobs in memory, proving \`drift: false\` (failing closed instead of returning stale code). Scaffold repo directives with \`treedb-repo-mcp setup --emit-templates <dir>\` (\`.cursor/rules/treedb.mdc\`, \`CLAUDE.md\`, \`AGENTS.md\`).
2. **AST call graphs, O(1) depth-3 blast radius & pure-Go HTTP API contracts (\`code_graph\`):** Persistent compressed adjacency lists across Go, C, C++, Rust, Python, TypeScript, JavaScript, and Java answer \`callers\`, \`callees\`, \`blast_radius\`, and \`call_path\` in sub-millisecond warm RPC without holding uncompressed graphs in RAM. Precomputed depth-3 reach indexes (upcoming on \`main\`) answer \`blast_radius(depth=3, summary_only=true)\` with compact impact counts in **\`9.17 us\`** (**\`19.8x\` faster** than live BFS, **\`97.6%\` smaller payload**; use full traversal without \`summary_only=true\` for caller file lists), while pure-Go (\`CGO_ENABLED=0\`) HTTP API contract detection & bridge matching links server routes and client HTTP calls across repositories — powering the vendor-neutral PR Review Bot (\`examples/pr-review-demo/\`, \`ref=<pr_sha>\` AST blast radius + \`[STALE CODE]\` drift).
3. **Local PDF & rich-document corpora, citation graphs, live Federated Pack Catalog & ES-compat HTTP (\`--dir\`, \`--profile=docs\`, \`doc_graph\`, \`--enable-es-compat\`):** Indexes local PDFs (pinned LiteParse \`lit\` + selective local GPU \`LightOnOCR-3-0.8B\`, \`~1.19 GiB\` peak VRAM auto-sleeping to \`0 MB\` after \`5m\`), pure-Go DOCX/XLSX/PPTX/HTML/EPUB with zero external deps, O(1) outline & figure/table caption anchors (\`172.8 us\` on 200-page PDFs), TreeDB-native \`doc_graph\` citation traversal (\`54.8 us/op\` \`cited_by\`), pre-built zero-clone public HTTP \`Range\` packs (\`snissn/treedb-repo-mcp@treedb-pack-ietf-rfcs\` and \`@treedb-pack-arxiv-classics\`), the live GitHub Pages Federated Pack Catalog (\`https://snissn.github.io/treedb-repo-mcp/v1/registry.json\`, \`treedb-repo-mcp hub\`, \`resolve --registry\`), pure-Go structured facts (\`--facts\` / \`query_facts\` over CSV/TSV/JSONL/XLSX/SQL dumps), opt-in zero-dependency Elasticsearch-compatible \`/_search\` & \`/_bulk\` (\`--enable-es-compat\`, \`--enable-es-write\`), and the Ontology-Grounded Sales RAG demo kit (\`examples/customer-rag-demo/\`: Postgres SQL + DOCX/XLSX/PDF/MD -> TreeDB tenant MCP, **\`14/14\` (\`p50=0.89 ms\`) vs. \`3/14\` Naive NER GraphRAG vs. \`3/14\` Raw SQLite FTS5**).
4. **Self-healing, incident-scoped agent memory (\`agent_memories\`):** Attach timeless invariants to \`linked_paths\` / \`linked_symbols\` (or PDF/doc SHA-256 anchors \`paper.pdf#p4\`) and scope task handoffs with \`namespace="incident:<id>"\` (or \`branch\`). When a linked file changes, recall emits \`stale_code_warning: true\` (\`[STALE CODE]\` / \`[STALE_DOC_DRIFT]\`) and blocks secrets before persistence. Includes drop-in \`treedb-repo-mcp memory-serve --compat=server-memory\` (all 9 \`@modelcontextprotocol/server-memory\` tools) and pure-stdlib \`integrations/mem0-treedb/\`.

## Agent Benchmarks

- **ORCA-Bench (N=23 SRE incidents):** \`20/23 (87.0%)\` vs. \`12/23 (52.2%)\` Vanilla (\`8/8 = 100%\` on Hard; \`0\` hallucinations vs. \`4\` Vanilla).
- **SWE-bench Verified (N=20 GitHub issues):** \`15/20 (75.0%)\` vs. \`10/20 (50.0%)\` Vanilla (\`0\` regressions; \`-27.3%\` tokens per solved issue: \`78,184\` vs. \`107,524\`).
- **Token-Diet v2 (N=8 multi-hop, Gemini):** \`7/8 (87.5%)\` vs. \`6/8 (75.0%)\` Vanilla (\`-15.4%\` tokens/solve; on the 6 tasks both solved: \`8.3\` vs. \`10.2\` turns, \`18.7 s\` vs. \`22.4 s\`).
- **Mixed-Format Document Retrieval (\`benchmarks/doc-retrieval/RESULTS.md\`, 22 docs across PDF/DOCX/XLSX/PPTX/HTML/EPUB/MD/TEX):** \`20/20\` Recall@1 (\`1.0000\`, \`1.06 ms\` p50), \`4/4\` PDF page ground truth, \`3/3\` caption ground truth, \`2/2\` O(1) outline captions (\`0.80 ms\`), \`4/4\` \`doc_graph\` (\`0.26 ms\`), \`0\` local \`.log\`/\`.tca\` segments and \`0\` warm Range GETs.
- **Native Open Knowledge Format (OKF v0.3) Consumer (\`snissn/treedb-repo-mcp\` \`main@745a9bcc\`, \`#397\`, 4 upstream bundles — \`acme_retail\`, \`ga4\`, \`stackoverflow\`, \`crypto_bitcoin\`, 78 \`.md\` files, 53 concepts):** \`314.89 ms\` cold sync (\`1,402,948 B\` disk), \`4,500 B\` \`--profile=docs\` \`tools/list\` (\`+11 B\` delta, zero new top-level MCP tools), \`0.39 ms\` p50 / \`0.46 ms\` p95 \`doc_graph(mode="okf")\` (4/4 conformant, \`0\` broken links), \`4/4\` 2-hop lineage (\`0.39 ms\`), and 21-query competency eval **\`Recall@1 = 0.9524\` (\`+0.4762\`), \`Recall@5 = 1.0000\` (\`+0.0952\`), \`MRR@10 = 0.9762\` (\`+0.3095\`)** vs. Raw Markdown FTS5 (TreeDB search p50 \`0.83 ms\`). Supports collision-free inline qualifiers (\`okf:type=\`, \`okf:tag=\`, \`okf:trust=\`, \`okf:status=\`, \`okf:fresh\`, \`okf:bundle=\`) and commit-overlay parity.
- **Infrastructure & laptop survival:** \`14.5x\` smaller search payloads (\`-93.1%\`), the only engine of five (vs. CodeGraph, CodeDB, XERJ, codebase-memory-mcp) to finish indexing both \`kubernetes/kubernetes\` (32k files) and \`torvalds/linux\` (97k files) inside a strict \`4 GiB\` no-swap cap, #1 smallest disk (\`331.73 MiB\`), #1 lowest peak RAM (\`1,106.8 MiB\`), and \`0.48 ms\` / \`0.40 ms\` warm symbol/callers RPC on \`snissn/gomap\`.

## Multi-Agent Coordination & Peer Overlap Handshake

Coordinate parallel coding agents with human-legible live status on \`/dashboard\` (\`Goal | Repos | Owned Paths | Non-Overlap\`):

1. Check \`agent_activity\` to inspect active peer sessions, recent turns, and path leases.
2. Confirm non-overlap and gather quick plan feedback via \`agent_message\`.
3. Acquire a scoped heartbeat \`agent_lease\` on \`owned_paths\` (with TTL staleness checks and monotonic fence tokens).
4. Broadcast structured \`register_turn\` updates (\`Goal | Repos | Owned Paths | Non-Overlap\`) visible at a glance on \`/dashboard\`.

Full benchmarks and caveats: https://treedb.dev/benchmarks.md · Complete tool spec: https://treedb.dev/llms-full.txt
`;

  const useCasesMd = `# TreeDB Use Cases — Seven Production Workloads on One Engine

> Seven production workloads powered by one single-binary Go storage engine: Column Store / HTAP Analytics, Document / MongoDB-Compatible Database, Embedded Key-Value Engine, Multi-Repo Code & Docs MCP, Scoped Agentic Memory & Multi-Agent Coordination, Ontology-Grounded Enterprise RAG & PR Review Bot, and LLM Traces & Agent Observability.

## Runnable Kits Showcase

- **Ontology-Grounded Sales RAG:** https://github.com/snissn/treedb-repo-mcp/tree/main/examples/customer-rag-demo (\`14/14\` at \`p50=0.89 ms\`)
- **Vendor-Neutral PR Review Bot:** https://github.com/snissn/treedb-repo-mcp/tree/main/examples/pr-review-demo (\`ref=<pr_sha>\` AST blast radius + \`[STALE CODE]\` drift)
- **ES-Compat vs. OpenSearch 2.19 Bench:** https://github.com/snissn/treedb-repo-mcp/tree/main/examples/es-compat-bench (\`--enable-es-compat\`, \`4.8x-9.3x\` lower RAM)
- **server-memory Drop-In Bench:** https://github.com/snissn/treedb-repo-mcp/tree/main/examples/server-memory-bench (\`memory-serve --compat=server-memory\`, \`1,361x\` faster \`open_nodes\`)
- **mem0 Unified Vector + Graph:** https://github.com/snissn/treedb-repo-mcp/tree/main/adapters/mem0 (\`--enable-mem0-api\`, \`5.6x\` faster 10k scoped graph)
- **Federated Pack Catalog:** https://snissn.github.io/treedb-repo-mcp/ (live registry: \`https://snissn.github.io/treedb-repo-mcp/v1/registry.json\`)

## 1. Column Store / HTAP Analytics

Store full lossless JSON documents alongside compressed analytical columns and a primary \`_id\` B+Tree in one durable process.

- **1B Bluesky JSONBench (AWS EC2 \`m6i.8xlarge\`, 999,999,245 rows, durable, MinLZ, \`snissn/gomap@a62c87de\`):** \`16m 11s\` parallel multi-file durable load + checkpoint (\`1,029,638 rows/s\`, \`7.03x\` faster than ClickHouse \`1h 53m 49s\` via \`COPY FROM\` / \`IngestFiles\`; \`1.36 s\` clean reopen) and \`97.94 GiB\` (\`105.2 B/row\`) WAL-excluded disk (\`1.90x\` smaller than same-box official ClickHouse \`server\` \`26.12.1.1997\` \`185.79 GiB\`); optional ZSTD compaction (\`34m 15s\`) trims disk further to \`94.80 GiB\` (\`1.96x\` smaller).
- **Strict pure column scan (\`no_aggregate_metadata\`) at 1B (MinLZ):** Sweeps all \`5/5\` official JSONBench queries warm and cold vs. ClickHouse 26.12 — Event Volume Breakdown \`44.0 ms\` warm / \`82.8 ms\` cold (\`3.93x\` / \`2.72x\`), Filtered Unique-Author Reach \`574.2 ms\` / \`604.4 ms\` (\`5.20x\` / \`5.49x\`), Hourly Feed Engagement Histogram \`513.1 ms\` / \`555.6 ms\` (\`2.01x\` / \`12.6x\`), Earliest Post per Author (Top 3) \`4.68 ms\` / \`45.7 ms\` (\`81.9x\` / \`23.3x\`), and Longest Author Activity Span \`324.0 ms\` / \`384.6 ms\` (\`1.73x\` / \`2.07x\`).
- **Default automatic aggregate metadata (\`auto_aggregate_metadata\`):** Maintains a \`1,834 B\` consolidated generation-level rollup on 1B rows — accelerating Event Volume Breakdown to \`0.079 ms\` warm / \`28.3 ms\` cold (\`2,190x\` / \`7.94x\` vs. ClickHouse; \`3.34 ms\` / \`67.4x\` cold after ZSTD compaction) and Hourly Feed Engagement Histogram to \`0.130 ms\` warm / \`25.9 ms\` cold (\`7,946x\` / \`270x\`; \`2.74 ms\` / \`2,554x\` cold after ZSTD compaction) with 5/5 bit-exact SHA-256 parity.
- **ClickBench 100M Hybrid Columnar & pure-Go FSST columnar filter:** \`43/43 (100%)\` official ClickBench SQL parity on full 100M (\`99,997,497\` rows, 105 cols) \`hits\` in pure Go (\`TreeDB/sql\` -> \`TreeDB/query\`, AWS EC2 \`m6i.8xlarge\`, \`snissn/gomap@4d037d86b\`: \`370.27 s\` best / \`386.03 s\` med sum, \`3.672 s\` geomean, \`13.57 s\` reopen, \`51.98 GiB\` post-load / \`63.95 GiB\` post-compaction WAL-excl.), plus a pure-Go FSST codec at \`3,614 MB/s\` decode and compressed-domain dict-LUT \`LIKE\`/\`IN\` columnar filtering.
- Links: https://treedb.dev/analytics · https://treedb.dev/benchmarks · https://treedb.dev/clickbench

## 2. Document / MongoDB-Compatible Database

Run BSON/MongoDB-compatible document workloads on slotted \`template-v1\` (\`TD1D\`) storage with secondary indexes, MVCC transactions, change streams, and routed Raft clusters.

- **Bare-Metal Deep Bench vs. ephemeral Docker MongoDB v9.0.8 (\`snissn/gomap@22a61a380\`, 39-run 3x-median, AMD Ryzen 7 9700X Linux NVMe, Go 1.26):**
  - \`tier2_type_size_all\`: all 3 Native formats beat MongoDB across all 3 durability profiles (Native JSON \`2,685-2,806 ops/s\` \`1.88x-1.97x\`, Native \`template-v1\` \`1,726-1,751\` \`1.21x-1.23x\`, Native BSON \`1,535-1,544\` \`1.08x\` vs. MongoDB \`1,427\`).
  - \`tier2_regex_anchored\`: all 4 modes beat MongoDB across all 3 profiles — Native JSON \`48,410 ops/s\` (\`3.24x\`), Native BSON \`47,820 ops/s\` (\`3.20x\`), Native \`template-v1\` \`38,076 ops/s\` (\`2.55x\`), Gateway BSON \`28,813 ops/s\` (\`1.93x\`).
  - \`tier2_or_negation\`: all 3 Native formats beat MongoDB across all 3 profiles (\`template-v1\` \`11,852-12,093\` \`1.39x-1.41x\`, BSON \`11,758-11,799\` \`1.37x-1.38x\`, JSON \`10,504-10,813\` \`1.23x-1.26x\`); \`tier2_elem_match\`: all 4 modes beat/match MongoDB in \`relaxed\`/\`fast\` (Native JSON \`2,538-2,549\` \`1.43x-1.44x\`, Native BSON \`2,283-2,301\` \`1.29x-1.30x\`, Gateway BSON \`1,997-2,007\` \`1.13x\`, \`template-v1\` \`1,764-1,779\` \`1.00x\`).
  - Core Tier 1 (\`relaxed\`/\`fast\` bare-metal): \`id_find_one\` \`131k-154k\` (\`3.86x-4.56x\` Native, \`1.70x\` Gateway), \`email_find_one\` \`118k-124k\` (\`3.77x-3.97x\`), \`tier1_count_filtered\` \`85k-119k\` (\`6.24x-8.68x\`), \`tier1_estimated_count\` \`80.1k\` (\`1.64x\`) Gateway / \`172k\` (\`3.54x\`) Native, \`tier1_op_compressed\` \`13.7k-13.9k\` (\`1.38x-1.41x\`) Gateway / \`67.9k-81.9k\` (\`6.88x-8.31x\`) Native, \`tier1_find_and_modify_remove_sort\` \`22.5k-28.1k\` (\`2.25x-2.81x\` \`relaxed\`) / \`32.9k-33.8k\` (\`3.30x-3.38x\` \`fast\`), \`tier1_update_many_indexed\` \`5.8k-12.8k\` (\`1.01x-2.23x\` across both \`relaxed\` and \`fast\`), \`tier1_drop_recreate\` \`2,029-2,315\` (\`44.3x-50.5x\`); all 15 \`BenchmarkDocumentFilterTier2\` cases (\`bson\`, \`json\`, \`template-v1\`) run at \`0 B/op · 0 allocs/op\`.
- **In-place patching & aggregation:** Slotted \`TD1D\` byte-splice field patching \`155.6 ns/op, 0 B/op, 0 allocs/op\` (\`218.3x\` vs. decode/re-encode); Late-Materialized Top-N + parallel \`$group\` (100k docs) \`3.26 ms/op\` (\`34.2x\` faster).
- **Transactions, streams & Raft:** MVCC multi-doc transactions \`~159 us/op\`; Command-WAL \`$changeStream\` \`0.36 ns/op · 0 B/op\` inactive overhead; Raft routed-cluster catalog validation \`149-182 ns/op · 0 B/op\`.
- Links: https://treedb.dev/engine · https://treedb.dev/benchmarks

## 3. Embedded Key-Value Engine

Single-binary copy-on-write B+Tree + Command WAL + Dictionary-ZSTD outer leaves + persistent value log; zero JVM/CGO runtime overhead (\`CGO_ENABLED=0\`); powers every workload above on one storage engine.

- Links: https://treedb.dev/engine · https://treedb.dev/docs

## 4. Multi-Repo Code, Docs & Dependency MCP (\`treedb-repo-mcp v0.16.0\`)

- **Commit-exact code & call graphs:** \`ref="HEAD"\` or PR SHA lexical + AST symbol + call-graph (\`find_symbol\`, \`code_graph\`) + semantic vector search, plus \`treedb-repo-mcp setup --emit-templates <dir>\` (\`.cursor/rules/treedb.mdc\`, \`CLAUDE.md\`, \`AGENTS.md\`).
- **PDF & pure-Go Office corpora:** PDF extraction via LiteParse + selective GPU OCR and pure-Go DOCX/XLSX ingestion, navigated via \`get_file_context(outline=true)\` -> \`doc_graph\` -> targeted pages.
- **Live Federated Pack Catalog & ES-compat HTTP:** Resolve versioned dependency packs from the live GitHub Pages Federated Pack Catalog (\`https://snissn.github.io/treedb-repo-mcp/v1/registry.json\`) over S3/R2/GitHub Releases, plus opt-in ES-compatible \`/_search\` & \`/_bulk\` subset (\`--enable-es-compat\`).
- Links: https://treedb.dev/agents · https://treedb.dev/object-storage

## 5. Scoped Agentic Memory & Multi-Agent Coordination

- **Bi-temporal memory & graph:** \`agent_memories\` + \`<1 ms\` \`memory_edges\` graph, git \`[STALE CODE]\` drift detection, token-budgeted \`memory_pack\` + \`memory_handoff\`.
- **Drop-in adapters & Sprint A ops:** \`treedb-repo-mcp memory-serve --compat=server-memory\` (all 9 \`@modelcontextprotocol/server-memory\` tools, with optional \`--auto-compact-interval\` periodic background compaction), the unified vector + graph \`adapters/mem0/\` adapter (\`https://github.com/snissn/treedb-repo-mcp/tree/main/adapters/mem0\`, \`--enable-mem0-api\`), and pure-stdlib \`integrations/mem0-treedb/\`.
- **Live fleet coordination:** Embedded \`/dashboard\` fleet view (\`Goal | Repos | Owned Paths | Non-Overlap\`), parallel daemon shutdown, live GPU embedding telemetry, heartbeat \`agent_lease\`, and the **Peer Overlap Handshake Protocol** (\`agent_activity\` -> \`agent_message\` -> \`agent_lease\` -> \`register_turn\`).
- Links: https://treedb.dev/agents#multi-agent-coordination · https://treedb.dev/docs

## 6. Ontology-Grounded Enterprise RAG & PR Review Bot

- **Ontology-Grounded Sales RAG (\`examples/customer-rag-demo/\`):** Explicit \`ontology.json\` + canonical entity alias table + Tier-1 deterministic grounding (typed edges & provenance) + optional Tier-2 constrained-JSON-schema LLM hook (\`--llm-url\`), combining Postgres/SQL facts (\`--facts\` / \`query_facts\`) with PDF/DOCX/XLSX corpora in one single-binary MCP server: **\`14/14\` (\`p50=0.89 ms\`) vs. \`3/14\` Naive NER GraphRAG vs. \`3/14\` Raw SQLite FTS5**.
- **Vendor-Neutral PR Review Bot (\`examples/pr-review-demo/\`):** Automated pull-request review using \`ref=<pr_sha>\` AST blast-radius (\`find_symbol\` + \`code_graph\`) + \`[STALE CODE]\` architectural drift alerts (\`memory_pack\`) over Streamable HTTP or CI workflows.
- Links: https://treedb.dev/agents · https://github.com/snissn/treedb-repo-mcp

## 7. LLM Traces & Agent Observability (1 Binary vs. 5 Services)

- **Single-binary OTLP + Agent Tracing (\`snissn/treedb-repo-mcp#275\`-\`#280\`, \`#324\`, \`#331\`, \`gomap#6338\`, \`gomap#6346\`):** Dedicated \`traces-db\` \`TraceStore\` with 3-tier Encryption at Rest (TLS 1.3/mTLS + Vault/GCP/AWS KMS + \`key\` CLI, per-tenant envelope encryption + crypto-shredding, and engine compress-then-encrypt AEAD frame cipher), engine-level Row-Level Security (RLS, \`0 cross-tenant leaks\`), in-place \`memory.RedactSecrets\`, two-tier TTL (\`14d\` payload strip / \`90d\` metadata delete), embedded \`/dashboard\` Trace Explorer waterfall flamegraph, \`trace-tail\` incremental AGY transcript tailer (\`217 B\` delta in \`1.29 ms\` on \`4.18 MiB\` file), \`setup --emit-otlp\` for Claude Code & Codex CLI, and \`search_traces\` / \`get_trace\` MCP tools.
- **Live same-host H2H vs. ClickHouse 24.8-alpine (\`host185\`, Intel i5-11400F NVMe, 100k 30d LLM spans, 10 tenants, 2k traces × 50 spans):**
  - Point Trace Waterfall (50 spans, p50): TreeDB default **\`0.577 ms\`** (\`p95 1.029 ms\`) vs. ClickHouse \`6.742 ms\` (\`p95 14.055 ms\`) — **\`11.7×\` faster**.
  - 1h Rollup (150 spans, warm p50 / cold): TreeDB default **\`2.861 ms\` / \`2.457 ms\`** vs. ClickHouse \`4.783 ms\` / \`14.134 ms\` — **\`1.7×\` warm / \`5.7×\` cold faster**.
  - Full-Text Search (p50): TreeDB BM25 **\`41.17 ms\`** (\`deadlock\`) / **\`52.38 ms\`** (\`rate_limit_exceeded\`) vs. ClickHouse \`positionCaseInsensitive\` \`73.25 ms\` / \`96.66 ms\` — **\`1.78×-1.85×\` faster**.
  - Honest caveats: ClickHouse leads 7d/30d full-scan OLAP (\`6.086 ms\` / \`6.806 ms\` vs. TreeDB \`16.719 ms\` / \`31.886 ms\`), async MergeTree bulk ingest (\`57,191\` vs. \`16,392 spans/s\` durable), and active MergeTree part size (\`2.30 MiB\` vs. \`28.55 MiB\` WAL-excl; \`38 MiB\` container). Opt-in TreeDB BM25 100k bulk ingest peaks at \`3,933.75 MiB\` RSS (default TreeDB \`327.13 MiB\` vs. ClickHouse container \`299.1 MiB\`).
- **3-tier Encryption at Rest & Engine-Level RLS:** Engine AEAD frame cipher (\`gomap#6338\`) adds \`0 B/op\`, \`0 allocs/op\` (\`+32 B/frame\`); per-tenant envelope encryption (\`#324\`) runs at \`1,166-7,078 MB/s\` with \`0.0%\` overhead on redacted 30d rollups (\`0\` decrypts); adversarial RLS suite (\`#331\`) verifies \`0 cross-tenant leaks\` with selectivity crossover (\`row_scan\` \`19.2x\` faster at 0.1%, \`columnar\` \`15.1x\` faster at 50%).
- **Verified 4-axis benchmark (\`BenchmarkTracesWedge\`, Apple M3, 50,000 synthetic spans / ~125 MiB raw JSON over 30d):**
  - \`30d\` columnar rollups (\`typed_column_part\`, 18 sidecar columns): \`346.3 ms\` -> **\`23.81 ms\`** (**\`14.5x\` faster**, \`50,000\` -> \`4\` doc fetches, \`10.6x\` fewer allocs); \`7d\`: \`93.26 ms\` -> **\`21.52 ms\`** (**\`4.33x\` faster**). Honest caveat: tiny windows (\`1h\` \`0.47 ms\` vs \`20.01 ms\`, \`24h\` \`12.10 ms\` vs \`19.32 ms\`) pay ~19 ms fixed part-header overhead across 100 uncompacted parts, where \`start_ns_desc\` B+Tree scan wins.
  - BM25 prompt & error search (\`text_v2\`): prompt needle \`510.7 ms\` -> **\`0.589 ms\`** (**\`867x\` faster**, \`35.1x\` less B/op, \`1,138x\` fewer allocs); error needle \`572.8 ms\` -> **\`0.565 ms\`** (**\`1,013x\` faster**, \`1,202x\` fewer allocs).
  - Compact disk & ingest: \`columnar_bm25\` **\`19.12 MiB\`** WAL-excluded (\`401.1 B/span\`, \`>6.5x\` compression); \`row_only\` \`43,751 spans/s\` & \`11.85 MiB\` (\`248.5 B/span\`); OTLP/HTTP receiver \`516k-562k spans/sec\` (\`p50=15.4 us\`, \`19.4 allocs/span\`).
- Links: https://treedb.dev/benchmarks#llm-observability · https://github.com/snissn/treedb-repo-mcp/issues/275

## Footprint & TCO Comparison

| Verified Workload | TreeDB Single-Binary Footprint | Incumbent Stack Baseline | Measured Advantage |
| --- | --- | --- | --- |
| Analytics / Column Store (1B Bluesky, EC2 \`m6i.8xlarge\`) | \`16m 11s\` parallel durable load (\`1.03M rows/s\`), \`97.94 GiB\` MinLZ WAL-excl (\`94.80 GiB\` ZSTD), \`5/5\` warm & cold wins | ClickHouse \`server\` 26.12 \`185.79 GiB\` (\`1h 53m 49s\` load) | \`7.03x\` faster load, \`1.90x\` smaller disk (\`1.96x\` ZSTD) & \`1.73x-81.9x\` pure warm (\`1.68x-7,946x\` auto) |
| High-Index Document DB (1M docs, 0-32 indexes) | \`0.27x-0.35x\` physical disk, zero-alloc \`template-v1\` filtering (\`0 B/op\`) | MongoDB v9.0.8 (\`2.8x-3.7x\` larger disk) | \`65%-73%\` less disk & 0-alloc filter path |
| Zero-Server Search / Dependency Packs | \`1.53 MiB\` bootstrap vs. \`187 MiB\` full pack, \`$0\` compute on S3/R2/GitHub Releases | Provisioned search/vector cluster (always-on compute + query fees) | \`99.2%\` smaller bootstrap & \`$0\` query compute |
| ES-Compatible HTTP Search (\`--enable-es-compat\`, 10k / 100k / 1M docs) | 10k: \`255.6 MiB\` RSS, \`3.43 / 3.43 / 3.43 MiB\` disk (uncomp/WAL-excl/compact), \`32,561 docs/s\`, \`0.17 ms\` \`bigint_range\`, \`0.49 ms\` \`match_filter\`, \`0.26 ms\` \`array_range\`; 1M: \`1,123.3 MiB\` RSS, \`279.29 / 279.29 / 279.73 MiB\` disk, \`38,403 docs/s\`, \`0.13 ms\` \`bigint_range\`, \`13.57 ms\` \`match_filter\`, \`11.23 ms\` \`array_range\` (\`snissn/gomap@8926faf7\` / \`#6445\` dense-ID bitset) | OpenSearch 2.19.0 Docker: 10k \`2,735.1 MiB\` RAM, \`0.86 MiB\` disk, \`40,149 docs/s\`, \`0.98 ms\` \`bigint_range\`, \`1.43 ms\` \`match_filter\`, \`0.89 ms\` \`array_range\`; 1M \`4,855.8 MiB\` RAM, \`84.31 MiB\` disk, \`96,389 docs/s\`, \`1.04 ms\` \`bigint_range\`, \`5.84 ms\` \`match_filter\`, \`2.36 ms\` \`array_range\` | \`4.25x-10.7x\` lower RAM (\`1,123.3\` vs. \`4,855.8 MiB\` at 1M, \`3.65 GiB\` saved), \`5.8x-8.0x\` faster \`bigint_range\`, \`1.81x\` faster 1M \`array_range\` vs. Wave 11, 100% hit parity across 10k/100k/1M, sweeps all 3 queries at 10k; OpenSearch leads \`/_bulk\`, 1M \`array_range\`/\`match_filter\` & disk (\`84.31\` vs. \`279.29 / 279.73 MiB\`) |
| Drop-In Agent Memory MCP (\`memory-serve --compat=server-memory\`, 1k -> 1M) | 100k: \`337.4 MiB\` RSS, \`19.43 MiB\` compacted disk (\`221.83\` uncomp / \`193.80\` WAL-excl, \`8.96 s\`), \`12.86 s\` bulk, \`0.12 ms\` \`open_nodes\`, \`2.20 ms\` \`search_nodes\`, \`5.91 ms\` durable \`add_observations\` (\`PASS 50/50\`); 1M: \`532.0 MiB\` RSS, \`238.62 MiB\` compacted disk (\`1,278.03\` uncomp / \`1,089.96\` WAL-excl, \`24.34 s\`), \`146.57 s\` bulk, \`0.12 ms\` \`open_nodes\`, \`20.58 ms\` \`search_nodes\`, \`7.97 / 81.44 ms\` add (\`PASS 50/50\`) | \`@modelcontextprotocol/server-memory\` v2.2.2 JSON file: 100k \`607.9 MiB\` RSS, \`30.34 MiB\` unindexed JSONL, \`123.01 s\` bulk, \`163.28 ms\` open, \`173.44 ms\` search, \`275.60 ms\` add (\`FAIL 0/50\`); 250k+ \`TIMEOUT (>240s)\` | \`1,361x\` faster \`open_nodes\`, \`78.8x\` faster \`search_nodes\`, \`46.6x\` faster durable writes, \`9.6x\` faster bulk at 100k; \`1.56x\` smaller compacted disk than official unindexed JSONL at 100k (\`19.43\` vs. \`30.34 MiB\`); scales to 1M entities + 1M relations in \`238.62 MiB\` compacted (\`3.5x\` lower 1M p95 tail: \`81.44 ms\`) with lower RSS (\`532.0 MiB\`) than official uses at 100k (\`607.9 MiB\`); higher pre-compact disk |
| "TreeDB Inside" \`mem0\` Unified Vector + Graph (\`adapters/mem0/\`, \`--enable-mem0-api\`, 1k / 10k / 50k) | 1 binary (persistent HTTP lazy-HNSW + \`scalar_u8\` \`quantized_rerank\` + graph, \`f0f5a32\`): 1k \`0.494 s\` ingest, \`0.28 / 0.43 ms\` vec, \`0.14 / 0.19 ms\` graph, \`136.5 MiB\` RSS, \`2.60 MiB\` compacted; 10k \`1.759 s\` ingest, \`0.74 / 1.10 ms\` vec, \`0.50 / 0.61 ms\` graph, \`262.4 MiB\` RSS, \`21.12 MiB\` compacted; 50k \`7.778 s\` ingest (\`16.4x\` faster vs. Wave 11), \`3.96 / 4.63 ms\` vec, \`4.12 / 5.32 ms\` graph, \`416.9 MiB\` RSS, \`106.11 MiB\` compacted (\`202.38\` uncomp) | Qdrant Docker + JSON Graph: 1k \`648.63 MiB\` disk, \`175.3 MiB\` RSS, \`0.16 ms\` vec, \`0.36 ms\` graph; 10k \`649.71 MiB\` disk, \`220.9 MiB\` RSS, \`0.12 ms\` vec, \`2.80 ms\` graph; 50k \`686.63 MiB\` disk, \`593.6 MiB\` RSS, \`0.13 ms\` vec, \`18.59 ms\` graph | \`4.5x-5.6x\` faster 10k/50k scoped graph traversal, \`6.47x-249.5x\` smaller compacted disk vs. Qdrant, \`1.42x\` lower 50k RSS (\`416.9\` vs. \`593.6 MiB\`), 100% hit parity in 1 binary; Qdrant leads raw vector ingest & pure vector search latency |
| LLM Traces & Agent Observability (\`--otlp-http\` + \`traces-db\`, 100k spans H2H + 3-tier Encryption + Engine RLS) | 1 binary (\`0\` external services), \`0.577 ms\` waterfall, \`2.86 ms\` 1h rollup, \`41.2 ms\` BM25, \`0 B/op\` engine AEAD cipher, \`0\` RLS leaks | ClickHouse 24.8-alpine (same-host NVMe, 100k spans): \`6.742 ms\` waterfall, \`4.783 ms\` (\`14.13 ms\` cold) 1h rollup, \`73.25 ms\` full-text, \`6.81 ms\` 30d OLAP | \`11.7x\` faster trace waterfall, \`1.7x-5.7x\` faster 1h rollup, \`1.8x\` faster full-text; ClickHouse leads 7d/30d OLAP (\`2.7x-4.7x\`) & async ingest |
`;

  const engineMd = `# TreeDB Storage Engine

> Compressed copy-on-write B+Tree pairing an LSM write front end (Command WAL + arena Memtable) with dictionary-ZSTD compressed outer leaves and multi-model indexes in pure Go (\`CGO_ENABLED=0\`, MIT).

## Architecture

- **Write front end:** Checksummed segmented Command WAL + arena-allocated Memtable absorb bursts sequentially and flush into the B+Tree via sorted batched splits.
- **Canonical core:** One copy-on-write B+Tree provides direct ordered lookups and lock-free snapshots without multi-level SSTable compaction merges or in-place page latches.
- **Compressed outer leaves & indexes:** Dictionary-ZSTD K=32 outer leaves, secondary indexes, Block-Max WAND BM25F text indexes, and SQ8/HNSW cosine vector graphs live compactly in a persistent value log with online reachability GC.
- **Three collection storage layouts:** Row Store (\`json\`, slotted \`template-v1\`, optional packed row micro-blocks), Hybrid Row + Column Sidecars (\`2.2-13.7 us\` \`_id\` point reads + sub-50 ms 10M analytics), and Lossless Column Store (\`1.05 GiB\` 10M WAL-excluded disk).

## Deployment Modes

1. **Embedded Go:** \`github.com/snissn/gomap/TreeDB\` (standalone \`treedb.dev\` cutover tracked in \`snissn/gomap#5972\`). Profiles: \`ProfileCommandWALDurable\`, \`ProfileCommandWALRelaxed\`, \`ProfileNoWALFast\`.
2. **MongoDB-compatible gateway:** \`./TreeDB/mongo_gateway/server.go\` for standard BSON drivers.
3. **Native TCP wire server:** \`./cmd/treedb-native-server\`.
4. **Multi-node Raft cluster:** Built-in consensus replication and snapshot streaming.

## Verified Engine Proof Points (1M Scale)

- **vs. MongoDB 9.0.8 (1M BSON docs, 0..32 indexes, \`host111\`):** 41/42 foreground & settled wins (+1 tie at durable idx=0 fg; 1.48x-4.53x relaxed/fast fg, up to 1.76M docs/s fast), 0.38x-0.47x post-load allocated disk, 119/119 fg & settled producer scaling wins (peak 2.42M docs/s fast).
- **vs. SQLite WAL (1M docs, 2 indexes, \`host111\`):** 1,904,762 docs/s (2.92x faster; 7.08M/s template-v1 / 8.08M/s JSON at 0 idx fast) and 12.7 B/doc compacted (12.3x smaller than SQLite VACUUM 156.4 B/doc); 4.94M/s concurrent primary reads.
- **vs. Milvus & Qdrant:** 10,853 QPS / 4.87 ms p95 on 100k x 128d (4.8x Milvus QPS at higher recall); 2,522 QPS @ 97.50% recall on 500k x 768d (+14.8% 6c / +19.1% 1c vs. Qdrant 1.19 gRPC).

Full tables & caveats: https://treedb.dev/benchmarks.md
`;

  const objectStorageMd = `# Zero-Server Object-Storage Mode (Index-Local, Log-Remote)

> Run the exact same TreeDB database across 3 tiers — Embedded Local (\`0 ms\`), Zero-Server HTTP \`Range\` (\`1.53 MiB\` bootstrap, \`$0\` compute, \`$0\` TreeDB query fees; storage-provider request/transfer rates may apply), and Hot Cluster — by keeping the tiny B+Tree internal index (\`index.db\`) local while faulting in immutable \`leaf_vlog/*.log\` and \`value_vlog/*.log\` segments on demand.

## Verified Live \`snissn/gomap\` Measurement (Measured TreeDB)

Corpus: \`209.5 MB\` TreeDB database, \`7,677\` files, \`53,367\` chunks, \`81,819\` AST symbols, \`743,127\` call-graph edges.

- **Bootstrap funnel:** \`1.12 GB\` repo working tree -> \`187.0 MiB\` full \`.tar.zst\` pack -> **\`1.53 MiB\`** compressed meta-archive (**\`99.2%\` / \`122x\` smaller initial download**, \`12.05 MiB\` unpacked local cache with **0 \`.log\` files**).
- **\`find_symbol\`:** cold \`7\` HTTP \`Range\` requests (\`896 KiB\`), \`9.8 ms\` (\`0 ms\` RTT) / \`211.9 ms\` (\`25 ms\` S3/CDN RTT); warm \`0\` requests, \`0.31 ms\`.
- **\`search_code\`:** cold \`51\` Range requests (\`6.38 MiB\`); warm \`11.67 ms\` (\`0\` requests).
- **\`code_graph(callers)\`:** cold \`93\` Range requests (\`11.55 MiB\`); warm \`21.66 ms\` (\`0\` requests).
- **Total across all 5 queries + warm repeats:** \`19.44 MiB\` (\`10.35%\` of \`187.78 MiB\` remote segments).

## Live AWS Cloud Measurement (EC2 \`c7i.xlarge\` -> S3 Standard \`us-east-1\`)

Measured live on AWS EC2 \`c7i.xlarge\` (\`us-east-1a\`) querying same-region AWS S3 Standard (raw 128 KiB \`Range\` RTT: \`25.14 ms\` p50 / \`38.49 ms\` p95):

- **\`snissn/gomap\` Lexical + AST + Call Graph (\`211.6 MB\` DB, \`0\` local \`.log\` files):**
  - Cold S3 bootstrap: \`274.8 ms\` (\`7.07 MiB\` local cache, \`1.59 MiB\` compressed meta-archive). Total cold S3 traffic across all 4 queries: \`71\` Range GETs / \`8.60 MiB\` (**\`4.42%\`** of \`194.7 MiB\` remote segments).
  - \`find_symbol("OpenBackend")\`: \`288.8 ms\` cold (\`4\` reqs / \`473 KiB\`) -> **\`0.91 ms\`** warm disk restart (\`0\` S3 reqs) -> **\`0.017 ms\`** warm RAM.
  - \`code_graph(callers, "OpenBackend")\`: \`317.4 ms\` cold (\`3\` reqs / \`384 KiB\`) -> **\`1.95 ms\`** warm disk restart (\`0\` S3 reqs) -> **\`0.071 ms\`** warm RAM.
  - \`search_code\` (BM25 lexical): \`1,432.2 ms\` cold (\`37\` reqs / \`4.49 MiB\`) -> **\`31.64 ms\`** warm disk restart -> **\`4.35 ms\`** warm RAM.
  - \`phrase_search\`: \`840.5 ms\` cold (\`26\` reqs / \`3.25 MiB\`) -> **\`50.57 ms\`** warm disk restart -> **\`3.19 ms\`** warm RAM.
- **\`snissn/treedb-repo-mcp\` Vector + Hybrid (384-dim \`column_assets/\` HNSW + \`quantized_rerank\`, \`0\` local \`.log\` and \`0\` local \`.tca\` files):**
  - Cold S3 bootstrap: \`471.0 ms\` (\`779 KiB\` local cache, \`85.5 KiB\` compressed meta-archive, streaming \`10\` \`.log\` + \`13\` \`.tca\` packs).
  - \`find_symbol\`: \`95.8 ms\` cold -> **\`0.92 ms\`** warm disk restart -> **\`0.022 ms\`** warm RAM.
  - \`code_graph(callers)\`: \`37.6 ms\` cold -> **\`0.70 ms\`** warm disk restart -> **\`0.018 ms\`** warm RAM.
  - \`search_code(mode="vector")\` (ANN + \`quantized_rerank\`): \`1,356.6 ms\` cold (\`117\` reqs / \`13.6 MiB\`) -> **\`45.03 ms\`** warm disk restart (\`0\` S3 reqs) -> **\`5.40 ms\`** warm RAM.
  - \`search_code(mode="hybrid")\` (BM25 + ANN): \`245.2 ms\` cold (\`8\` reqs / \`833 KiB\`) -> **\`12.05 ms\`** warm disk restart (\`0\` S3 reqs) -> **\`7.50 ms\`** warm RAM.
- **S3 Economics (\`us-east-1\`, \`$0.023/GB-mo\`, \`$0.0004\`/1k GETs, \`$0\` same-region EC2 transfer):** Storing the \`211.6 MB\` DB costs \`~$0.005/month\`; 10,000 cold symbol lookups cost \`$0.016\`; warm disk/RAM repeats cost \`$0.00\`.

## Object-Storage Landscape Control Matrix

> Note: Competitor numbers below are **published vendor claims** (not live head-to-head benchmarks executed by us). TreeDB numbers are **Measured TreeDB** runs on \`snissn/gomap\`.

- **TreeDB Object-Storage Mode (Measured TreeDB):** Multi-model B+Tree + immutable \`.log\` segments over HTTP \`Range\`; \`1.53 MiB\` bootstrap, \`9.8 ms\` (\`0 ms\` RTT) / \`211.9 ms\` (\`25 ms\` RTT) cold \`find_symbol\`, \`0.31 ms\` warm (\`0\` reqs); \`$0\` compute + \`$0\` TreeDB query fees (storage-provider request/transfer rates may apply; \`$0\` req/egress on Latitude.sh or public GitHub Releases).
- **AWS S3 Vectors (Published vendor claim):** Vectors-only; sub-second cold, \`60-100 ms\` warm; \`$0.06/GB-mo\` + \`$2.50/1M\` queries + per-TB scan.
- **turbopuffer (Published vendor claim):** Closed SaaS on S3/GCS; \`~316-874 ms\` cold / \`~13-14 ms\` warm; \`$16-$4,096+/mo\` + per-PB queried.
- **Kosha (Published vendor claim):** OSS Rust S3+NVMe search cluster; \`13.8 ms\` warm p50 BM25 on 10M MS MARCO; search cluster only.
- **Zilliz Cloud (Published vendor claim):** Managed Milvus cluster; \`2-7 ms\` warm p99; provisioned/tiered cloud compute.
- **Latitude.sh Storage / Cloudflare R2 / GitHub Releases (Published storage substrates):** Latitude.sh \`$0.0085-$0.024/GB-mo\` NVMe S3-compatible with \`$0\` request fees and \`$0\` egress; Cloudflare R2 \`$0\` egress; GitHub Releases \`$0\` for public repos — pairing directly with TreeDB HTTP \`Range\` for \`$0\` per-query fees.

## Quickstart Snippets

> Available in \`treedb-repo-mcp\` \`v0.16.0+\`:
> \`curl -fsSL https://treedb.dev/install.sh | sh\`

Direct S3 / Cloudflare R2 / Latitude.sh / HTTP bucket (code or PDF/rich-doc corpora):

\`\`\`sh
treedb-repo-mcp mcp --pack https://my-bucket.s3.amazonaws.com/gomap/ --remote-range
treedb-repo-mcp mcp --pack https://my-bucket.s3.amazonaws.com/docs-pack/ --remote-range --profile=docs
\`\`\`

GitHub Releases (requires a release published with \`publish-remote-range: "true"\`):

\`\`\`sh
treedb-repo-mcp mcp --pack snissn/gomap@treedb-index-latest --remote-range
\`\`\`

GitHub Actions CI (\`publish-remote-range: "true"\`):

\`\`\`yaml
- name: Publish TreeDB remote-range pack
  uses: snissn/treedb-repo-mcp@v0.16.0
  with:
    release-tag: treedb-index-latest
    publish-remote-range: "true"
\`\`\`

## Shipped Engine Capabilities: Reusable \`TreeDB/objstore\` & Single-Binary Streaming Lakehouse (\`snissn/gomap#6582\` + Follow-Ups F1–F4)

Shipped on \`snissn/gomap\` \`main@954e12ca\` (plus \`snissn/treedb-repo-mcp#374\` deduplicating \`internal/releasepack\` onto \`TreeDB/objstore\`):

1. **O-1 / F1 / F2 (PRs \`#6589\`, \`#6651\`, \`#6658\`) — Zero-dep \`TreeDB/objstore\` package (POSIX + Windows):** Pure-stdlib HTTP 206 \`Range\` client (\`Accept-Encoding: identity\`, \`Content-Range\`/\`ETag\` validation -> typed \`ErrRemoteSnapshotStale\`), \`(segment_sha256, block_size, block_idx)\`-keyed shared RAM (\`44.48 ns/op · 0 allocs/op\`) + CRC32C disk block cache (\`8.29 us/op\`), singleflight + parallel prefetch, and quiesced \`SnapshotManifest\` (\`PublishSnapshot\` / \`OpenRemoteSnapshot\` / \`OpenHybridSnapshot\`) compatible with \`TreeDB/readonly\` WASM/OPFS manifests and Windows durable-root snapshot rebind.
2. **O-2a / O-2b / F1 / F2 (PRs \`#6595\`, \`#6596\`, \`#6651\`, \`#6658\`) — Opt-in Hybrid Cold-Remote / Hot-Local R/W & Cold-Tier Rehydration:** Mount immutable remote cold \`.log\` and \`.tca\` segments read-only alongside fresh local active writes (\`AllowHybridRemoteReadWrite\`) with pre-WAL-replay remote wiring, persistent \`FileID\` floors, local-only Band-2 bloat accounting, and opt-in \`AllowRemoteRehydration\` reporting \`RetiredRemoteSegmentIDs\`/\`Paths\` only after recoverable roots and historical snapshots release them (never calling \`os.Remove\` on remote paths).
3. **O-3 / F1 / F4 / Live AWS S3 (\`c7i.xlarge\` \`us-west-2a\` / \`usw2-az1\` + bare-metal \`host111\`, PRs \`#6592\`, \`#6651\`, \`#6664\`):** \`examples/streaming_lakehouse\` (\`--open-hybrid\`, 10k ticks across 3 waves, \`0\` local \`.log\` files on remote open) via zero-dep \`NewS3SigV4Backend\` — **Live AWS S3 Express One Zone:** \`4.37 ms\` p50 128 KiB Range RTT (\`5.65x\` vs S3 Standard \`24.69 ms\`), **\`9.77 ms\`** cold point lookup (\`52.6 ms\` Standard, \`2\` GETs / \`7.4 KiB\`), **\`67.7 ms\`** cold 10k-tick replay (\`211.5 ms\` Standard), **\`28.1–33.2 ms\`** warm RAM/disk at \`0\` S3 GETs, \`1.20–1.41 ms\` hybrid cold+hot OHLCV, \`73.4%\` incremental delta publish savings (\`103.9 ms\` Express / \`393.8 ms\` Standard), and live S3 \`DELETE\` after \`AllowRemoteRehydration\` verified on both tiers.

## 4-Way Live AWS S3 Head-to-Head Benchmark (\`c7i.xlarge\` \`us-west-2a\` / \`usw2-az1\`, 50,000 Docs · 128D Vectors, 2026-12-07)

Measured directly on the same \`c7i.xlarge\`, same S3 Standard bucket (plus same-AZ S3 Express One Zone for TreeDB), and identical deterministic 50,000-doc + 5,000-doc delta corpus (\`26.20 MiB\` ZSTD Parquet / \`69.17 MiB\` JSONL):

- **TreeDB (\`snissn/gomap@d950de13\`, Go 1.26.0, zero-dep \`NewS3SigV4Backend\`):** Only engine serving all 4 axes in one zero-server S3 DB — **Axis 1** \`60.94 ms\` cold / \`10.88 ms\` warm \`col.Get\` (\`26.35 ms\` cold S3 Express); **Axis 2a** filtered 10% ANN **\`1.44 ms\` warm** (\`3,047 ms\` cold Standard / \`838.5 ms\` Express) @ **\`1.0000\` Recall@10**; **Axis 2b** selective BM25 FTS **\`0.61–0.68 ms\` cold / \`0.59 ms\` warm**; **Axis 3** \`GROUP BY SUM(amount)\` **\`80.20 ms\` cold (\`68.01 ms\` Express) / \`0.43 ms\` warm RAM**; **Axis 4** 5k incremental delta publish \`81.0 ms\` Express / \`267.0 ms\` Standard uploading \`2.22 MiB / 114.18 MiB\` (**\`98.05%\` dedup**).
- **SlateDB \`0.4\` (Rust, KV-only):** \`414.3 ms\` cold open, \`24.03 ms\` cold / \`0.30 ms\` warm raw KV \`get\`, \`162.3 ms\` 5k flush (no vector ANN, BM25 FTS, or \`GROUP BY\`).
- **LanceDB \`0.42.1\` (native S3):** \`257.60 ms\` cold / \`36.27 ms\` warm point lookup, \`498.5 ms\` cold / \`54.23 ms\` warm filtered ANN @ \`0.34\` Recall@10 (\`826.2 ms\` cold / \`79.89 ms\` warm @ \`0.77\` Recall@10 with \`nprobes=32, refine_factor=10\`), \`555.08 ms\` cold / \`114.59 ms\` warm BM25 FTS, \`163.05 ms\` cold / \`33.09 ms\` warm \`GROUP BY\`, \`155.8 ms\` 5k append.
- **DuckDB \`2.0.1\` (\`httpfs\` Parquet):** \`75.57 ms\` cold / \`10.54 ms\` warm point lookup, \`83.32 ms\` cold / \`10.32 ms\` warm \`GROUP BY\` (read-only Parquet; no vector ANN, FTS, or transactional writes).

## Wave O-5 through O-8 Upgrades (\`snissn/gomap@40414f595\`, PRs \`#6761\`–\`#6763\`, \`#6827\`, \`#6829\`, \`#6843\`, \`#6868\`, \`#6917\`, \`#6922\`, \`#6934\`) & 1M / 10M Live AWS S3 Scale-Up

1. **50k Before/After Retest (\`c7i.xlarge\` \`us-west-2a\` / \`usw2-az1\`, 50k docs · 128D):**
   - **Cold Filtered 10% ANN (\`1.0000\` Recall@10, O5-1 + O6-1 \`24×2 MiB\` parallel Range prefetch):** \`3,047 ms -> 242.4 ms\` on S3 Standard (**12.6x faster**, **2.1x–3.4x faster than LanceDB**), \`838.5 ms -> 92.1 ms\` on S3 Express (**9.1x faster**, **5.4x–9.0x faster than LanceDB**); cold unfiltered ANN \`88.1 ms\` Express / \`253.5 ms\` Standard (\`22 us\` warm); warm filtered ANN \`0.34 ms\`.
   - **Remote Single-Row \`col.Get\` (O5-2):** Warm RAM \`10.88 ms -> 8.8 us\` on S3 Standard (**1,240x faster**) and \`12.35 ms -> 11.3 us\` on S3 Express (**1,090x faster**); cold S3 Express \`26.35 ms -> 15.05 ms\` (beating SlateDB \`24.03 ms\`).
   - **Analytical \`GROUP BY\`:** Cold \`80.20 ms -> 29.94 ms\` Standard / \`68.01 ms -> 7.30 ms\` Express (**9.3x faster**); warm \`0.43 ms -> 0.071 ms\`.
2. **1,000,000-Doc & 10,000,000-Doc Scale-Up Live AWS S3 Shootout (\`64D\` float32 vectors + JSON + HNSW + SQ4, \`c7i.4xlarge\` \`us-west-2a\` / \`usw2-az1\`):**
   - **TreeDB 1M (\`40414f595\`, \`1.54–1.58 GiB\` on S3 Standard / Turnkey S3 Express):** Cold open **\`93.8 ms\` / \`32.4 ms\`**, cold \`col.Get\` \`158.8 ms\` / **\`12.35 ms\`**, warm \`col.Get\` **\`8.3 us\` / \`6.2 us\`**; Wave O-8 bulk Layer-0 adjacency + SQ4-Rerank + single-gen \`RowRef\` + compound \`AND\`/\`Range\` columnar filter delivers **\`471.7 ms\` cold 10%-filtered ANN** on S3 Express @ **\`1.0000\` Recall@10** (**1.29x–1.59x faster cold than LanceDB \`607–751 ms\`**, **\`4.91–11.15 ms\` warm**), **\`561.8 ms\` cold compound \`AND\`+\`Range\` (3%) ANN** @ **\`1.0000\` Recall@10** (**\`9.39 ms\` warm**), **\`1.33–1.63 s\` cold filtered ANN** on S3 Standard (**3.26x–3.97x faster than Wave O-5**), **\`333.9–367.4 ms\` cold unfiltered ANN** (**1.8x–2.2x faster than LanceDB**), **\`195.8 ms\` cold tiny-filter ANN**, and live \`FailoverBackend\` S3 Express outage failover to mirrored S3 Standard in **\`1.26 s\` @ \`1.0000\` Recall@10** (\`0\` errors); BM25 FTS \`344.3 ms\` / **\`67.7 ms\`** cold & **\`0.52 ms\` warm**; \`GROUP BY\` \`289.6 ms\` / **\`29.9 ms\`** cold & **\`0.90 ms\` warm**.
   - **TreeDB 10M (\`40414f595\`, \`~15.8 GiB\` on S3 Express One Zone, \`0\` local \`.log\`/\`.tca\` files):** Cold unfiltered ANN **\`2.07 s\`** (\`483\` GETs, \`765.5 MiB\` wire = **~20x less egress**), cold 10%-filtered ANN (1M matches) **\`2.32 s\` @ \`1.0000\` Recall@10**, cold compound \`AND\`+\`Range\` (300k matches) **\`3.22 s\`**, warm repeats **\`203.7–210.4 ms\`**.
   - **LanceDB \`0.42.1\` (IVF-PQ + FTS, S3 Standard):** \`100.1 ms\` open, \`176.2 ms\` cold / \`122.4 ms\` warm point lookup, \`606.9 ms\` cold / \`105.6 ms\` warm filtered ANN @ \`0.90\` recall (\`751.2 ms\` cold / \`128.4 ms\` warm @ \`1.0000\` recall with \`nprobes=32, refine_factor=10\` — **TreeDB 26x faster warm**), \`485.6 ms\` cold / \`34.27 ms\` warm BM25 FTS (**TreeDB 65x faster warm**), \`101.0 ms\` cold / \`42.51 ms\` warm \`GROUP BY\` (**TreeDB 47x faster warm**), \`331.3 ms\` +50k append.
   - **DuckDB \`2.0.1\` (\`httpfs\` \`234.83 MiB\` ZSTD Parquet, S3 Standard):** \`114.8 ms\` cold / \`28.98 ms\` warm point lookup (**TreeDB 3,500x faster warm**), \`121.4 ms\` cold / \`13.00 ms\` warm \`GROUP BY\` (**TreeDB 14.4x faster warm**).
3. **Turnkey S3 Express One Zone + Async Multi-AZ Mirror (\`objstore.NewS3ExpressBackend\` + \`objstore.MirrorSnapshot\`, PR \`#6761\`):**
   - Pure-stdlib \`NewS3ExpressBackend(S3ExpressConfig{Bucket, Region, AccessKeyID, SecretAccessKey}, ...)\` auto-extracts AZID from \`--<azid>--x-s3\`, exchanges IAM keys via \`GET /?session\` (\`CreateSession\` XML signed with \`s3express\` SigV4), attaches \`x-amz-s3session-token\`, proactively refreshes via singleflight with clock-skew protection and zero background goroutines, and performs a single reactive refresh+retry on HTTP 403.
   - \`objstore.MirrorSnapshot(ctx, express, standard, prefix, opts)\` asynchronously copies only missing content-addressed immutable segments/column assets from S3 Express One Zone to S3 Standard with bounded concurrency, SHA-256 verification, and atomic manifest-last cutover: **\`8.99 s\`** initial 1.58 GiB mirror (**\`176 MiB/s\`**), **\`96.2 ms\`** idempotent repeat (**\`0\` objects / \`0 B\` copied**), and **\`6.06 s\`** +50k incremental delta mirror (\`514.65 / 1,619.32 MiB\`).

## First-Class Parquet Ingest, Unified \`AutoCodec\` & Native \`ColumnSplit\` (\`T3CS\`) (\`snissn/gomap#7049\` + \`#7230\` \`cdebb31af967\`)

- **Shared \`AutoCodec\` & Zero-Map Primitives (\`#7052\` \`b00d82c8d\` + \`#7243\` \`ea13fd75a\`):** \`TreeDB/collections.EncodeAutoBlock\` / \`DecodeAutoBlock\` (\`AutoBlockCodecRaw\`, \`AutoBlockCodecMinLZ\`, \`AutoBlockCodecZSTD\`; profiles \`AutoCodecSpeed\`, \`AutoCodecBalanced\`, \`AutoCodecDensity\`), \`0 allocs/op\` steady-state. Benchmarked on \`host111\` (AMD Ryzen 7 9700X): **\`5.14M rows/s\`** (\`speed\`, \`6.11x\`, \`132\` vs \`60,138\` allocs = \`-99.8%\`), **\`3.24M rows/s\`** (\`balanced\`, \`6.53x\`), and **\`2.72M rows/s\`** (\`density\`, \`6.58x\`); zero-map \`AppendStringMapPairs\` hits **\`9.59M rows/s\`** (\`2.19x\`, \`-99.9%\` allocs) and \`TextV3Writer.AddDocument\` hits **\`1.67M docs/s\`** (\`2.48x\`, \`-96.9%\` allocs).
- **Parallel Local Parquet Ingest + SQL \`COPY FROM '*.parquet'\` (\`#7053\` \`e9ce1a5da\` + \`#7248\`/\`#7245\`/\`#7265\`):** Pure-Go (\`CGO_ENABLED=0\`) row-group-parallel Parquet ingestion with direct columnar page reads, leaf-level column projection (\`ParquetColumns\`), automatic \`.parquet\` glob detection, per-batch string arenas, parallel \`TD1D\` pre-encoding (\`ENGINE = row\`), and direct declared-column prebuild (\`ENGINE = column\`). Measured on \`host111\` (100k rows, \`CommandWAL\` durable): **\`1.33M rows/s\`** median (**\`1.40M rows/s\`** peak, \`1.43x\` faster, \`-95.3%\` allocs, \`6.43 MB\` WAL-excluded vs \`10.99 MB\` Parquet = **\`42%\` smaller**) on \`ENGINE = row\`, \`-96.2%\` to \`-98.9%\` fewer allocs on \`ENGINE = column\`, and **\`266k–322k rows/s\`** on mixed 11-col OTel at **\`14.71 MB\`** WAL-excluded vs. **\`24.07 MB\`** Parquet (**\`39%\` smaller than Parquet**).
- **Native Immutable \`ColumnSplit\` (\`T3CS\`) + O(R) Streaming \`objstore.BuildSplitSetFromParquet\` (\`#7066\` \`336ec5a87\` + \`#7247\` \`4cdd7388e\` + \`#7282\` \`cdebb31af\`):** Native immutable object-store columnar split format backed by \`AutoCodec\`, delta+zigzag \`int64\` with zone maps & bucketed RLE (\`GroupByCountRLE\` / \`GroupByCountRLEPair\`), sorted dictionaries with partition ranges, automatic lower-hex nibble packing (\`TraceId\`/\`SpanId\`), key-interned \`StringMap\`, per-block Castagnoli CRC32C payload integrity, and single-Range-GET footer + coalesced parallel prefetch. \`objstore.BuildSplitSetFromParquet\` streams Parquet globs in O(R) bounded RAM with flat arenas and parallel straddling-unit split finishing at **\`864k rows/s\`** median (**\`894k rows/s\`** peak, \`1.64x\` faster, \`-93.8%\` allocs on 100k streaming 16-col OTel + \`TextV3\`; \`389k rows/s\` on 20k global-sort) and **\`3.20–3.26 s\`** on real 1M OTel Parquet (\`1.39x\` faster, bit-identical \`44.13 MB\`), emitting SHA-256 content-addressed \`cols.tcs\`, optional cold \`extra.tcs\`, and optional \`text_v3.tca\` with atomic \`splitset.json\` publication.
- **SearchBench Adapter Simplification (\`snissn/searchbench\` \`feat/treedb-adapter\`):** Retired **\`2,255 LOC (-27.1%)\`** of custom columnar/codec/prefetch/Parquet-loader code (\`cols.go\` & \`extra.go\` \`-1,482 LOC\`; dropped direct \`klauspost/compress\` & \`minio/minlz\` deps) onto native \`ColumnSplit\` + \`AutoCodec\` + \`BuildSplitSetFromParquet\`, verified **\`57/57\` exact parity** on real 1M OTel Parquet across both Indexed (\`3.20–3.26 s\` build = \`1.39x\` faster, \`cols.tcs\` \`-8.3%\` smaller, origin bytes \`-7.8%\` lower) and \`--no-index\` (\`22.09 MB\`, \`3.35x\` smaller than Parquet) modes.

## 1B OpenTelemetry Logs Cold Search on Live AWS S3 Standard (\`SearchBench\` / \`hippo-20261105\` · Perf8 + \`--no-index\`)

- **Environment & Protocol:** Live AWS EC2 \`m8gd.4xlarge\` (16 Graviton4 ARM64 vCPUs, 64 GiB RAM, \`us-east-1\`), S3 Standard, \`otel_logs_1b\` (1,000,000,000 OTel logs, \`41.0 GB\` raw Parquet / \`285 GB\` uncompressed, 100% of all 16 OTel columns), 64 immutable splits, 3 full cold/hot rounds of all 57 shared queries, server stop + OS \`drop_caches\` + server restart before every query, \`DisableDataCache=true\` (data caches OFF, split footers cached), exact Datadog Hippodrome AWS cost model (\`$0.92/hr\` \`m8gd.4xlarge\`, decimal-GB \`$0.023/GB-mo\`, \`$0.0004/1k GETs\`).
- **6-Way Comparison (Indexed & No-Index):**
  - **TreeDB Perf8 (\`snissn/gomap\` \`main\` incl. \`#7043\` + \`#7044\`, Pure Go · Indexed):** **\`109.1 ms\`** cold (\`1.00x\` **#1 overall**), **\`85.5 ms\`** hot (**#1 overall**), **\`54/57\`** #1 cold wins & **\`49/57\`** #1 hot S3 wins (**13/13** \`group_by\`, **16/16** \`recent\`), **\`14,521\`** GETs, **\`3.25 GB\`** downloaded (**#1 lowest**, \`11.7x\` less than BYOC), **\`3.51\`** core-hr load (\`$0.20\`, \`27.69 GiB\` peak load RSS), **\`41.89 GB\`** (\`39.01 GiB\`, **#1 smallest indexed**) S3 (\`$0.96/mo\`), \`$0.15\`/1k cold searches, **\`$1.31\`** total (**#1 lowest**, break-even vs. DuckDB at \`72\` searches vs. Datadog BYOC \`132\`).
  - **Datadog BYOC 0.1.36** (Quickwit, Rust · Indexed): \`515.2 ms\` cold (\`4.72x\`), \`338.2 ms\` hot, \`26,384\` GETs, \`37.96 GB\` downloaded, \`7.29\` core-hr load, \`45.2 GB\` S3, \`$1.83\` total.
  - **ClickHouse OSS 26.10.2** (\`MergeTree\` S3 · Indexed): \`1,343.4 ms\` cold (\`12.3x\`), \`894.1 ms\` hot, \`64,111\` GETs, \`51.27 GB\` downloaded, \`2.60\` core-hr load, \`62.4 GB\` S3, \`$2.54\` total.
  - **TreeDB \`--no-index\` (Pure Go · Zero Text Index, \`cols.tca + extra.tca\`):** **\`4,521.3 ms\`** cold (**#1 no-index**, \`1.26x\` faster than ClickHouse No-Index, \`1.72x\` faster than DuckDB, faster than indexed OpenSearch!), **\`4,460.6 ms\`** hot, **\`59,915\`** GETs (\`6.70x\` fewer than DuckDB), **\`233.46 GB\`** downloaded, **\`2.85\`** core-hr load, **\`21.76 GB\`** (**#1 smallest overall**, \`18.2%\` smaller than DuckDB \`26.6 GB\`, \`2.02x\` smaller than ClickHouse No-Index \`43.88 GB\`), **\`$3.18\`** total (**\`2.00x\` cheaper than DuckDB**).
  - **ClickHouse \`CH_NO_INDEX=on\`** (\`MergeTree\` S3 · No Text Index, 1×57q): \`5,698.9 ms\` cold, \`5,146.2 ms\` hot, \`2.87\` core-hr load, \`43.88 GB\` S3, \`$4.22+\` total (excl. S3 GETs).
  - **OpenSearch 3.8.0** (searchable snapshot · Indexed): \`6,089.5 ms\` cold (\`55.8x\`), \`265.3 ms*\` hot (local NVMe file cache, 0 S3 GETs), \`10,596\` GETs, \`88.89 GB\` downloaded, \`13.98\` core-hr load, \`85.9 GB\` S3, \`$4.83\` total.
  - **DuckDB 2.0.0** (sorted Parquet · No Index): \`7,768.7 ms\` cold (\`71.2x\`), \`6,683.3 ms\` hot, \`401,572\` GETs, \`357.43 GB\` downloaded, \`2.79\` core-hr load, \`26.6 GB\` S3, \`$6.35\` total.
- **Category & Efficiency Highlights:** \`4.72x\` faster cold and \`3.96x\` faster hot than Datadog BYOC, \`12.3x\` faster cold than ClickHouse, \`55.8x\` faster than OpenSearch, \`71.2x\` faster than DuckDB; \`count\` (28q) \`101.0 / 77.5 ms\`, \`group_by\` (13q) \`106.8 / 107.4 ms\` (**13/13 #1**, \`5.12x\` faster cold & \`3.46x\` faster hot than BYOC \`546.3 / 371.2 ms\`), \`recent\` (16q) \`127.0 / 84.4 ms\` (**16/16 #1**, \`5.73x\` faster cold & \`6.61x\` faster hot than BYOC \`727.2 / 557.9 ms\`); \`11.7x\` fewer S3 bytes and \`1.82x\` fewer S3 GETs than Datadog BYOC.
- **Honest Caveats:** Datadog BYOC (Quickwit, Rust) still wins \`3/57\` individual cold queries (\`Q11\`/\`Q14\`/\`Q15\`, \`1.11x–1.21x\`) and is Indexed-only; DuckDB is No-Index-only at 1B/S3; ClickHouse leads raw ingest CPU (\`2.60\` vs. \`3.51\` core-hr); OpenSearch's \`265.3 ms*\` hot geomean reads local NVMe file cache (\`0\` S3 GETs).
- **Provenance:** https://github.com/snissn/searchbench/tree/feat/treedb-adapter · \`snissn/gomap#6718\` (https://github.com/snissn/gomap/issues/6718).
`;

  const analyticsMd = `# Real-Time JSON Analytics in TreeDB: Three Storage Layouts, One Engine

> Pick Row Store, Hybrid Row + Column Sidecars, or Lossless Column Store per collection in one embedded process — pairing microsecond \`_id\` point reads with 6/6 analytical wins over ClickHouse 26.11.6.4 on 10M & 1M Bluesky events.

## Three Storage Layouts (10M Bluesky Event Stream, Cold Reopen, \`command_wal_durable\`)

1. **Row Store (\`json\` & slotted \`template-v1\`):** Zero upfront column schema, zero columnar build step. Slotted \`template-v1\` delivers \`8.9 us\` p50 / \`36.0 us\` p99 \`_id\` point reads, \`562.1-1,373.5 ms\` 10M scans (\`48.6-111.5 ms\` @ 1M; \`1.9-2.1 us\` p50 @ 1M with packed micro-blocks), \`27.27 s\` load, and \`1.99 GiB\` WAL-excluded disk (\`json\`: \`9.6 us\` p50, \`775.2-1,599.5 ms\`, \`23.78 s\` load, \`2.08 GiB\`).
2. **Hybrid Row + Column Sidecars:** Keeps primary-indexed JSON documents for **\`13.7 us\` p50 \`_id\` point reads at 10M** (\`2,805x\` faster than full-column reconstruction; **\`2.2 us\` / \`17,087x\` faster at 1M**) while beating ClickHouse 26.11 across all 6/6 analytical workloads at \`2.21 GiB\` (\`2,267.3 MiB\`) WAL-excluded disk (\`24.27 s\` parallel load + \`2.07 s\` streaming prep).
3. **Lossless Column Store:** Compacts 10M full lossless JSON documents + primary index + typed columns into **\`1.05 GiB\` (\`1,070.6 MiB\`) WAL-excluded disk** (\`1.08x\` ClickHouse's \`988.3 MiB\` analytics-only table), running all 6 analytical queries in \`0.66-47.24 ms\` (\`23.68 s\` load + \`2.06 s\` prep; \`38.4 ms\` p50 full-row reconstruction).

## 10M Analytical Query Latencies (Hybrid Default / Hybrid Pure Scan / Column Store vs. ClickHouse 26.11.6.4)

- **Event Volume Breakdown (\`q1\`):** \`0.82 ms\` / \`14.15 ms\` / \`3.62 ms\` vs. \`28.0 ms\` ClickHouse
- **Filtered Unique-Author Reach (\`q2\`):** \`41.42 ms\` / \`41.40 ms\` / \`37.35 ms\` vs. \`116.0 ms\` ClickHouse
- **Hourly Feed Engagement Histogram (\`q3\`):** \`0.71 ms\` / \`26.70 ms\` / \`0.66 ms\` vs. \`54.0 ms\` ClickHouse
- **Earliest Post per Author (Top 3) (\`q4\`):** \`43.16 ms\` / \`46.18 ms\` / \`41.25 ms\` vs. \`65.0 ms\` ClickHouse
- **Longest Author Activity Span (Top 3) (\`q5\`):** \`47.27 ms\` / \`47.85 ms\` / \`47.24 ms\` vs. \`62.0 ms\` ClickHouse
- **Full-Stream Time-of-Day Math Scan (\`qexpr\`):** \`17.41 ms\` / \`19.39 ms\` / \`16.52 ms\` vs. \`39.0 ms\` ClickHouse

Harness: https://github.com/snissn/JSONBench/tree/main/treedb · Full tables: https://treedb.dev/benchmarks.md
`;

  const benchmarksMd = `# TreeDB & TreeDB for Agents — Bare-Metal Benchmarks

## 1. End-to-End Agent Benchmarks (Vanilla vs. TreeDB)

- **ORCA-Bench (N=23 SRE incidents):** \`20/23 (87.0%)\` vs. \`12/23 (52.2%)\` Vanilla (\`8/8 = 100%\` Hard; \`0\` hallucinations vs. \`4\` Vanilla).
- **SWE-bench Verified (N=20 GitHub issues):** \`15/20 (75.0%)\` (with scoped handoff) vs. \`10/20 (50.0%)\` Vanilla (\`0\` regressions; \`78,184\` vs. \`107,524\` tokens/solve, \`-27.3%\`).
- **Token-Diet v2 (N=8 multi-hop, Gemini):** \`7/8 (87.5%)\` vs. \`6/8 (75.0%)\` Vanilla (\`0\` regressions; \`71,331\` vs. \`84,280\` tokens/solve, \`-15.4%\`; on the 6 tasks both solved: \`8.3\` vs. \`10.2\` turns, \`18.7 s\` vs. \`22.4 s\`).
- **Token-Diet v2 (N=4, Claude Code CLI):** \`2/4 (50.0%)\` vs. \`2/4 (50.0%)\` tie (\`0\` regressions).
- **3-Model × 4-Suite \`--code-only\` Evaluation (N=20: CodeScaleBench, SWE-bench Pro Hard, SWE-PolyBench, LocBench v1; \`5,974 B\` \`tools/list\` vs. \`20,234 B\` full):**
  - **Scoring definition:** \`Mean Score\` is the unweighted 20-task average of \`file_f1\` (on the 15 localization tasks: SWE-bench Pro Hard, SWE-PolyBench, LocBench v1) and \`CodeScaleBench\` \`composite_score\` (on the 5 CodeScaleBench tasks), with \`pass = (score >= 0.50)\`.
  - **\`gemini-4-hydrogen (MEDIUM)\`:** \`16/20 (80%)\` vs. \`15/20 (75%)\`, Mean Score \`0.647\` vs. \`0.620\`, \`-20.9%\` raw tokens (\`163.7k\` vs. \`207.1k\`), \`-25.9%\` tokens/pass (\`204.7k\` vs. \`276.1k\`), \`-29.9%\` turns, \`-20.7%\` wall (\`64.4 s\` vs. \`81.2 s\`).
  - **\`gemini-4-neon (LOW)\` (18/20 tasks on the final build; 2/20 carried over from an earlier build):** \`15/20 (75%)\` vs. \`15/20 (75%)\`, Mean Score \`0.600\` vs. \`0.580\`, \`-30.2%\` raw tokens (\`73.7k\` vs. \`105.5k\`), \`-30.2%\` tokens/pass (\`98.3k\` vs. \`140.7k\`), \`-37.0%\` turns, \`-12.2%\` wall (\`78.8 s\` vs. \`89.7 s\`).
  - **\`gpt-6.2-sol (low, Codex CLI)\`:** \`16/20 (80%)\` vs. \`14/20 (70%)\`, Mean Score \`0.635\` vs. \`0.624\`, \`CodeScale\` chain recall \`0.299\` vs. \`0.225\`, \`-23.4%\` raw tokens (\`133.9k\` vs. \`174.7k\`), \`-32.9%\` tokens/pass (\`167.4k\` vs. \`249.5k\`), \`-10.4%\` wall (\`51.6 s\` vs. \`57.6 s\`).
  - Raw JSON scorecards & harnesses: https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/agent-evals/fast5
- **Native Open Knowledge Format (OKF v0.3) 4-Bundle Retrieval & Graph Benchmark (\`snissn/treedb-repo-mcp\` \`main@745a9bcc\`, \`#397\`, \`benchmarks/doc-retrieval/run_bench.py --okf --okf-upstream-dir\`, 4 upstream bundles — \`acme_retail\`, \`ga4\`, \`stackoverflow\`, \`crypto_bitcoin\`, 78 \`.md\` files, 53 concepts):**
  - Cold sync: \`314.89 ms\` · durable TreeDB disk: \`1,402,948 B\` · \`--profile=docs\` \`tools/list\`: \`4,500 B\` (\`+11 B\`, \`< 6,000 B\` budget, zero new top-level tools).
  - \`doc_graph(mode="okf")\`: \`0.39 ms\` p50 / \`0.46 ms\` p95 (4/4 bundles \`conformant=true\`, \`0\` errors/warnings/broken links); 2-hop lineage: \`4/4\` PASS (\`0.39 ms\`).
  - 21-query competency eval vs. Raw Markdown FTS5: \`Recall@1 = 0.9524\` vs. \`0.4762\` (\`+0.4762\`), \`Recall@5 = 1.0000\` vs. \`0.9048\` (\`+0.0952\`), \`MRR@10 = 0.9762\` vs. \`0.6667\` (\`+0.3095\`), search p50 \`0.83 ms\`.
  - Scope & release caveat: Landed on \`snissn/treedb-repo-mcp\` \`main@745a9bcc\` (upcoming in the next tagged release after \`v0.18.0\`). Sprint 1 covers Direction A (read-only OKF v0.3 consumer); bidirectional \`memory_*\` <-> OKF export/import is deferred.

## 2. 5-Way Code-Graph & 2-Tier No-Swap Survival (vs. CodeGraph v1.6.7, CodeDB v0.2.5864, XERJ v1.0.0-rc.105, codebase-memory-mcp v0.12.1)

Hardware: bare-metal Linux NVMe (i5-11400F, 12 threads), 100% pure TreeDB native storage (zero in-RAM sidecars).

### 5-Way Head-to-Head (\`--iters 15\`)
- **\`snissn/gomap\` (13,346 files):**
  - Cold index: TreeDB \`26.46 s\`, CodeGraph \`77.51 s\`, CodeDB \`5.33 s\`, XERJ \`437.17 s\`, codebase-memory-mcp \`12.90 s\` (graph-only, no full-text phrase index).
  - Peak RSS: TreeDB \`1,106.8 MiB\` (\`969.0 MiB\` anon) — #1 lowest (\`1.97x\` < codebase-memory-mcp \`2,184.7 MiB\`, \`2.06x\` < CodeDB \`2,279.4 MiB\`, \`4.01x\` < CodeGraph \`4,437.5 MiB\`, \`6.55x\` < XERJ \`7,247.2 MiB\`).
  - Disk: TreeDB \`331.73 MiB\` — #1 smallest (\`1.58x\` < codebase-memory-mcp \`524.51 MiB\`, \`2.13x\` < CodeDB \`705.58 MiB\`, \`2.22x\` < CodeGraph \`736.39 MiB\`, \`4.21x\` < XERJ \`1,395.60 MiB\`).
  - Steady Daemon RSS: TreeDB \`179.4 MiB\` vs. XERJ \`3,270.4 MiB\` (\`18.2x\` lower).
  - Warm RPC p50: Symbol \`0.48 ms\` (#1), Callers \`0.40 ms\` (#1), Call Path \`4.72 ms\` (CodeDB \`1.13 ms\`, CodeGraph \`1,379.49 ms\`), Impact \`7.28 ms\` (57.4 KB vs. CodeGraph \`1.44 MB\`), Exact Phrase \`25.48 ms\` (CodeDB \`0.90 ms\`, XERJ HTTP \`6.39 ms\`, CodeGraph \`80.75 ms\`, codebase-memory-mcp unsupported).
  - Unindexed branch freshness: **Only TreeDB PASS** (\`23.62 ms\` 1st / \`8.33 ms\` cached, \`drift: false\`).
- **\`snissn/treedb-repo-mcp\` (187 files):** TreeDB \`0.91 s\`, \`12.01 MiB\` disk, \`196.6 MiB\` peak RSS, \`83.1 MiB\` daemon RSS (vs. XERJ \`170.8 MiB\`), \`0.13-2.62 ms\` warm RPC, freshness PASS (\`9.23 ms\` 1st / \`3.02 ms\` cached).

### 2-Tier No-Swap Survival (\`MemorySwapMax=0\`, \`--iters 10\`)
- **4 GiB Laptop Cap:** **Only TreeDB survives (2/2; 0/2 for CodeGraph, CodeDB, XERJ, codebase-memory-mcp)**
  - \`kubernetes/kubernetes\` (32,101 files): TreeDB SURVIVED (\`74.30 s\`, \`1,743.77 MiB\` cg peak, \`1,022.40 MiB\` \`RssAnon\`, \`366.16 MiB\` disk, \`126.17 MiB\` daemon RSS, \`0.34-0.69 ms\` warm AST RPC). CodeGraph OOM (\`rc=137\`), CodeDB OOM (\`rc=137\`), XERJ FAILED (\`rc=3\`), codebase-memory-mcp OOM (\`rc=-9\`).
  - \`torvalds/linux\` (97,390 files): TreeDB SURVIVED (\`895.31 s\` incl. \`auto:compact\`, \`3,586.02 MiB\` \`RssAnon\`, \`2,433.20 MiB\` disk, \`93.97 MiB\` daemon RSS, \`0.12-0.26 ms\` warm AST RPC). CodeGraph OOM (\`rc=137\`), CodeDB OOM (\`rc=137\`), XERJ OOM (\`rc=-9\`), codebase-memory-mcp OOM (\`rc=-9\`).
- **24 GiB Workstation Cap:**
  - \`kubernetes/kubernetes\`: TreeDB SURVIVED (\`72.08 s\`, \`984.92 MiB\` \`RssAnon\`, \`1,762.48 MiB\` cg peak, \`365.60 MiB\` disk, \`0.11-0.28 ms\` warm AST RPC); CodeGraph SURVIVED (\`90.39 s\`, \`5,494.42 MiB\` \`RssAnon\`, \`1,214.20 MiB\` disk, \`105-1,990.5 ms\`); CodeDB SURVIVED (\`11.03 s\`, \`6,726.00 MiB\` \`RssAnon\`, \`539.52 MiB\` disk, \`5.0-6.0 ms\`); codebase-memory-mcp SURVIVED (\`40.66 s\`, \`5,075.56 MiB\` \`RssAnon\`, \`1,148.94 MiB\` disk, stale freshness); XERJ FAILED (\`rc=3\`, \`6,779.45 MiB\` cg peak).
  - \`torvalds/linux\`: TreeDB SURVIVED (\`1,224.48 s\`, \`3,385.68 MiB\` \`RssAnon\`, \`9,222.84 MiB\` cg peak, \`2,404.73 MiB\` disk, \`92.26 MiB\` daemon RSS, \`0.11-0.27 ms\` warm AST RPC, freshness PASS); CodeDB SURVIVED (\`105.47 s\`, \`13,052.50 MiB\` \`RssAnon\`, \`3,531.16 MiB\` disk, \`5.0-13.5 ms\`, stale freshness); codebase-memory-mcp SURVIVED (\`147.82 s\`, \`9,435.58 MiB\` \`RssAnon\`, \`4,615.96 MiB\` disk, stale freshness); CodeGraph TIMED OUT (\`>1,800 s\`, \`17,873.77 MiB\` cg peak); XERJ FAILED (\`rc=3\`, \`16,245.55 MiB\` cg peak).

## 3. Agent Token-Diet Microbenchmark (15 Tasks)
- \`treedb-repo-mcp\` (ref-pinned): \`76,912 B\` (\`19,228\` est. tokens), \`14/15\` hit@1, \`15/15\` hit@5, \`15/15\` \`drift=false\`.
- \`git grep\` + Top-1 \`read_file\`: \`518,520 B\` (\`129,630\` tokens, \`6.74x\`), \`8/15\` hit@1.
- \`git grep\` + Top-3 \`read_file\`: \`1,116,324 B\` (\`279,081\` tokens, \`14.51x\` / \`-93.1%\`), \`8/15\` hit@1.

## 3. vs. XERJ v1.0.0-rc.105 (5 Bare-Metal NVMe Suites)
- Rust Exact Phrase (537 \`.rs\` files): \`2.7 ms\` vs. \`167 ms\` (\`62x\` faster), \`204 MiB\` vs. \`5.21 GiB\` RSS (\`26x\` less), \`0.9808\` vs. \`0.6023\` MRR@10.
- Perf-Gate & 120s Idle (100.4 MiB): \`30.2 s\` vs. \`53.2 s\` ingest, \`47 MiB\` vs. \`346 MiB\` idle RSS (\`7.3x\` less), \`-31%\` disk.
- BEIR (NFCorpus, SciFact, FiQA-2018): \`6/6\` nDCG@10 wins (Lexical + Hybrid); FiQA hybrid \`65.1 ms\` vs. \`1,588 ms\` (\`24.4x\` faster).
- Linux v6.12: \`2.3 ms\` / \`25.4 ms\` exact phrase vs. \`454 ms\` / \`12.2 s\` (\`200x-479x\` faster); XERJ hybrid DNF at \`6-8 GiB\` cap.
- Home Turf (1.06 GiB repo + 500 PRs): \`37.9 s\` vs. \`234.6 s\` ingest (\`6.19x\`), \`153 MiB\` vs. \`2.73 GiB\` RSS (\`18.3x\`), \`0%\` vs. \`20.8%\` bot leaks.

## 4. Real-Time JSON Analytics (1,000M / 1 Billion Row Bluesky on AWS EC2 \`m6i.8xlarge\` vs. ClickHouse 26.12)
- **Unified 1,000M Comparison — Pure Column Scan (\`no_aggregate_metadata\`) & Default Automatic Aggregate Metadata (\`auto_aggregate_metadata\`) vs. Same-Box Official ClickHouse \`server\` \`26.12.1.1997\` (AWS EC2 \`m6i.8xlarge\`, 32 vCPU, 128 GiB RAM, 600 GiB gp3 EBS; Bluesky 1,000M Event Stream, \`1,000 x .json.gz\`, \`125 GiB\` compressed):**
  - **Bulk Ingest, Storage Footprint (WAL-Excluded) & ZSTD Compaction (\`snissn/gomap@a62c87de\`, \`snissn/JSONBench@6da0c18e\`):** Parallel multi-file durable \`Collection.IngestFiles\` / SQL \`COPY FROM '<glob>'\` loads all \`999,999,245\` Bluesky rows (MinLZ, \`durable\`, \`column-shredded\` + \`semantic-stream-v1\`) in **\`16m 11s\`** (\`971.21 s\`, \`1,029,638 rows/s\`, **\`7.03x\` faster** than ClickHouse \`1h 53m 49s\` / \`146,435 rows/s\`; \`1.36 s\` clean reopen, \`10.6 s\` TCMR rollup consolidation; single-stream durable baseline \`1h 40m 36s\` / \`165,679 rows/s\`) and stores **\`97.94 GiB\`** (\`105,158,560,160 B\`, \`105.2 B/row\`; \`value_vlog 88.38 GiB\` + \`column_assets 9.51 GiB\` + \`leaf_vlog 27.4 MiB\` + \`index.db 20.0 MiB\`; \`wal 4.0 MiB\` excluded) vs. ClickHouse \`server\` \`26.12.1.1997\` (\`ZSTD(1)\`, \`999,999,258\` rows) at **\`185.79 GiB\`** — **\`1.90x\` smaller**. Optional offline ZSTD storage compaction (\`ColumnStoreCompact\` 5,192 -> 518 x 2M-row ZSTD parts + \`ValueLogRewriteOnline(ZSTD)\` + GC) runs in **\`34m 15s\`** (\`2,054.57 s\`) and trims WAL-excluded disk further to **\`94.80 GiB\`** (\`101,791,287,042 B\`, \`101.8 B/row\`, **\`1.96x\` smaller**).
  - **1,000M Query Latencies — MinLZ Post-Load (\`97.94 GiB\`, Warm best-of-3 / True OS-Cold \`drop_caches=3\` per query — Auto-Agg \`auto_aggregate_metadata\` | Pure Scan \`no_aggregate_metadata\` vs. ClickHouse \`server\` 26.12, 5/5 exact SHA-256 parity):**
    - **Event Volume Breakdown** (\`SELECT data.commit.collection AS event, COUNT(*) AS count FROM bluesky GROUP BY event ORDER BY count DESC\`): Warm **\`0.079 ms\`** auto / **\`44.0 ms\`** pure vs. \`173 ms\` ClickHouse (**\`2,190x\`** auto · **\`3.93x\`** pure); Cold **\`28.3 ms\`** auto / **\`82.8 ms\`** pure vs. \`225 ms\` (**\`7.94x\`** auto · **\`2.72x\`** pure).
    - **Filtered Unique-Author Reach** (\`SELECT data.commit.collection AS event, COUNT(*) AS count, COUNT(DISTINCT data.did) AS users FROM bluesky WHERE data.kind = 'commit' AND data.commit.operation = 'create' GROUP BY event ORDER BY count DESC\`): Warm **\`571.3 ms\`** auto / **\`574.2 ms\`** pure vs. \`2,985 ms\` ClickHouse (**\`5.23x\`** auto · **\`5.20x\`** pure); Cold **\`659.2 ms\`** auto / **\`604.4 ms\`** pure vs. \`3,316 ms\` (**\`5.03x\`** auto · **\`5.49x\`** pure).
    - **Hourly Feed Engagement Histogram** (\`SELECT data.commit.collection AS event, toHour(fromUnixTimestamp64Micro(data.time_us)) AS hour_of_day, COUNT(*) AS count FROM bluesky WHERE data.kind = 'commit' AND data.commit.operation = 'create' AND data.commit.collection IN ('app.bsky.feed.post', 'app.bsky.feed.repost', 'app.bsky.feed.like') GROUP BY event, hour_of_day ORDER BY hour_of_day, event\`): Warm **\`0.130 ms\`** auto / **\`513.1 ms\`** pure vs. \`1,033 ms\` ClickHouse (**\`7,946x\`** auto · **\`2.01x\`** pure); Cold **\`25.9 ms\`** auto / **\`555.6 ms\`** pure vs. \`6,992 ms\` (**\`270x\`** auto · **\`12.6x\`** pure).
    - **Earliest Post per Author (Top 3)** (\`SELECT data.did AS user_id, MIN(fromUnixTimestamp64Micro(data.time_us)) AS first_post_ts FROM bluesky WHERE data.kind = 'commit' AND data.commit.operation = 'create' AND data.commit.collection = 'app.bsky.feed.post' GROUP BY user_id ORDER BY first_post_ts ASC LIMIT 3\`): Warm **\`4.48 ms\`** auto / **\`4.68 ms\`** pure vs. \`383 ms\` ClickHouse (**\`85.4x\`** auto · **\`81.9x\`** pure); Cold **\`145.9 ms\`** auto / **\`45.7 ms\`** pure vs. \`1,067 ms\` (**\`7.31x\`** auto · **\`23.3x\`** pure).
    - **Longest Author Activity Span (Top 3)** (\`SELECT data.did AS user_id, date_diff('milliseconds', MIN(fromUnixTimestamp64Micro(data.time_us)), MAX(fromUnixTimestamp64Micro(data.time_us))) AS activity_span FROM bluesky WHERE data.kind = 'commit' AND data.commit.operation = 'create' AND data.commit.collection = 'app.bsky.feed.post' GROUP BY user_id ORDER BY activity_span DESC LIMIT 3\`): Warm **\`333.7 ms\`** auto / **\`324.0 ms\`** pure vs. \`562 ms\` ClickHouse (**\`1.68x\`** auto · **\`1.73x\`** pure); Cold **\`443.2 ms\`** auto / **\`384.6 ms\`** pure vs. \`795 ms\` (**\`1.79x\`** auto · **\`2.07x\`** pure).
  - **Post-ZSTD Compaction (\`94.80 GiB\`, 518 x 2M-row parts, 5/5 exact SHA-256 parity):**
    - Warm (Auto | Pure): Event Volume \`0.085 | 43.1 ms\` (\`2,035x | 4.01x\`), Unique-Author Reach \`743.6 | 740.7 ms\` (\`4.01x | 4.03x\`), Hourly Feed Histogram \`0.129 | 520.8 ms\` (\`8,008x | 1.98x\`), Earliest Post Top-3 \`4.71 | 4.98 ms\` (\`81.4x | 76.9x\`), Activity Span Top-3 \`346.8 | 346.5 ms\` (\`1.62x | 1.62x\`).
    - True OS-Cold (\`drop_caches=3\`, Auto | Pure): Event Volume **\`3.34 | 53.4 ms\`** (\`67.4x | 4.22x\`), Unique-Author Reach \`771.6 | 758.1 ms\` (\`4.30x | 4.37x\`), Hourly Feed Histogram **\`2.74 | 538.4 ms\`** (\`2,554x | 13.0x\`), Earliest Post Top-3 **\`9.99 | 16.3 ms\`** (\`107x | 65.5x\`), Activity Span Top-3 \`362.7 | 384.8 ms\` (\`2.19x | 2.07x\`).
  - **Automatic Aggregate Metadata (\`auto_aggregate_metadata\`, enabled by default in TreeDB):** Automatically maintains compact per-part summary buckets and consolidates them into a single generation-level \`TCMR\` summary (\`1,834 B\` on 1B rows) for low-cardinality \`GROUP BY\` patterns with zero materialized views to define or refresh, staying 100% snapshot-consistent across inserts, updates, deletes, and compaction with identical bit-exact SHA-256 result hashes.

- **ClickBench 100M (43/43 SQL) Hybrid Columnar Milestone (\`TreeDB/sql\` -> \`TreeDB/query\`, pure Go \`CGO_ENABLED=0\`, \`snissn/gomap@4d037d86b\`, PRs \`#7075\`/\`#7077\`/\`#7114\`):** **43/43 (100%)** official ClickBench queries pass (\`0\` errors, \`0\` timeouts, \`-tries 3\`) on the full **100M (\`99,997,497\` rows, 105 columns)** \`hits\` dataset on AWS EC2 \`m6i.8xlarge\` (32 vCPU Ice Lake, 128 GiB RAM, \`350 GiB gp3\`, \`-engine hybrid -hybrid-columns auto -profile durable -compression minlz\`, \`ORDER BY (CounterID, EventDate, UserID)\`): **\`370.27 s\`** best-of-3 sum (**\`386.03 s\`** med, **\`396.00 s\`** cold), **\`3.672 s\`** geomean (\`2.555 s\` median, \`19.724 s\` rank-38 p90 / \`20.345 s\` interpolated, \`14/43 < 2 s\`, \`27/43 < 5 s\`), **\`~45 min\`** durable 16-shard load (\`~37,000 rows/s\`), **\`13.57 s\`** clean \`Open()\` reopen (\`74.4x\` faster than pre-\`#7077\` \`1,008.76 s\`), and **\`51.98 GiB\`** post-load WAL-excl. disk (\`16 GiB\` 25 hot \`column_assets\` + \`35 GiB\` 105-col \`value_vlog\` + \`899 MiB\` \`leaf_vlog\` + \`49 MiB\` \`index.db\`, \`4.74x\` smaller than pre-\`#7075\` \`246 GiB\`; \`63.95 GiB\` WAL-excl. / \`63.96 GiB\` total post-compaction). Bare-metal \`host111\` (\`DocumentFormatTemplateV1\` row store) progression baselines: \`845.41 ms\` sum (\`19.38 ms\` med) at 100k rows and \`11.24 s\` sum (\`251.06 ms\` med) at 1M rows. Caveats: internal verified \`m6i.8xlarge\` (128 GiB RAM) HTAP milestone run (not an official \`c6a.4xlarge\` 32 GiB ClickBench leaderboard submission yet); high-cardinality \`Q32\` (\`67.41 s\` best, \`~91.7 GiB\` peak RSS) and \`Q18\` (\`48.89 s\` best) need disk-spilling hash aggregation + full-columnar mode for 32 GiB RAM parity. Full breakdown: https://treedb.dev/clickbench (\`/clickbench.md\`).

## 5. PostgreSQL 17 Foreign Data Wrapper (2.0 GiB Heavy Corpus: 500k x 4 KiB Incompressible, 50 Buckets)
Hardware: bare-metal Linux NVMe (i5-11400F, \`GOMAXPROCS=4\`, PostgreSQL 17.5, Go 1.26.3, \`snissn/gomap@14f005079\` & \`e4d2770f9\`, shared native-wire owner over \`AF_UNIX\`). Kernel \`strace -f\` verified commit-durability parity: \`1.05 fdatasync/commit\` (\`ProfileCommandWALDurable\`) vs. \`1.00 fdatasync/commit\` (PostgreSQL \`fsync=on\`, \`synchronous_commit=on\`, \`full_page_writes=on\`).
- **Bulk Ingest (\`COPY\`) & Disk Footprint:** \`29,285 rows/s\` vs. \`18,773 rows/s\` PG Heap (\`1.56x\` faster); \`2.02 GiB\` on disk vs. \`2.63 GiB\` PG rel+TOAST+indexes (\`-23%\`, or \`-44%\` vs. \`3.63 GiB\` incl. \`pg_wal\`).
- **\`GROUP BY bucket\` Aggregate Pushdown (\`GetForeignUpperPaths\`, \`0 allocs/row\` + 16-stripe sharded \`cowReadGate\` + chunked \`ForEachKey\`):**
  - Settled 1c: \`15.30 ms\` (\`2.60x\` vs. PG \`39.83 ms\`, \`9.5x\` vs. pre-pushdown \`146.01 ms\`); with \`ORDER BY bucket\` (sort-eliminated via \`pathkeys\`): \`14.57 ms\` (\`2.74x\` vs. PG \`39.94 ms\`, \`11.0x\` vs. pre-pushdown \`160.60 ms\`).
  - Settled 4c: \`50.26 ms\` / \`57.26 ms\` vs. PG \`72.13 ms\` / \`87.40 ms\` (\`1.44x-1.53x\` faster).
  - Unsettled 1c / 4c: \`26.06 ms\` / \`40.81 ms\` (\`GROUP BY\`, \`1.46x\` / \`1.76x\` vs. PG \`38.17\` / \`71.87 ms\`); \`13.52 ms\` / \`44.73 ms\` (\`GROUP BY ... ORDER BY\`, \`2.49x\` / \`1.65x\` vs. PG \`33.65\` / \`73.63 ms\`).
- **Heavy 2.0 GiB Operational OLTP & Range Scans:**
  - Synced indexed update (500 x 4 KiB + 500 bucket moves, unsettled): \`21.1 ms\` (1c, \`1.77x\` vs. PG \`37.2 ms\`), \`47.8 ms\` (4c, \`20/20\` ok, \`1.10x\` vs. PG \`52.6 ms\`; settled 4c \`50.2\` vs. \`47.3 ms\` parity).
  - Primary 40 MiB range (10k x 4 KiB): \`92.8 ms\` 1c (\`1.24x-1.53x\` vs. PG \`114.9-142.2 ms\`), \`137.3-148.8 ms\` 4c (\`1.15x-1.24x\` vs. PG \`158.1-185.1 ms\`).
  - Scattered secondary 40 MiB range: \`111.9-123.9 ms\` 1c (\`1.39x-1.45x\` vs. PG \`155.1-179.5 ms\`), \`178.3 ms\` 4c unsettled (\`1.06x\` vs. PG \`188.6 ms\`).
  - 512-key random point burst: \`66.0 ms\` 1c (parity vs. PG \`62.3-71.7 ms\`), \`93.3 ms\` 4c unsettled (\`1.26x\` vs. PG \`117.6 ms\`).
- **4-Way Native SQL Engine & Multi-Engine vs PG 17.12 + \`pgvector 0.8.2\` (\`snissn/gomap#6813\` / PRs #6814 & #6817 @ \`eba396b63\`, 64,000 x 128 B rows, median of 3 reps, TCP loopback for arms 1-3, 100% fsync-per-commit parity via \`ProfileCommandWALDurable\`, bare-metal \`host185\` i5-11400F, PostgreSQL 17.12 + \`pgvector 0.8.2\`, Go 1.26.3):**
  - **TreeDB Native Go \`database/sql\` (\`TreeDB/sql\`, zero TCP):** beats PostgreSQL 17.12 Heap on **14 of 15 timed cells** — \`1c/4c point\` **\`283,309 / 547,985 QPS\`** (\`10.38x / 6.16x\` PG, \`3.2 / 4.9 us\` p50), \`1c/4c hot\` **\`343,645 / 718,627 QPS\`** (\`11.23x / 8.12x\` PG, \`2.6 / 4.0 us\` p50), \`1c/4c range8\` **\`80,558 / 299,348 QPS\`** (\`3.59x / 4.67x\` PG), \`4c range128\` **\`52,355 QPS\`** (\`1.63x\` PG, \`74.2 us\` p50), \`1c/4c secondary\` **\`35,887 / 70,746 QPS\`** (\`1.59x / 1.09x\` PG), \`1c/4c secondary_keyonly\` **\`37,781 / 101,802 QPS\`** (\`1.72x / 1.58x\` PG), \`1c/4c update\` **\`317 / 696 QPS\`** (\`1.08x / 1.14x\` PG), \`4c mixed_rw\` **\`1,935 R / 322 W\`**, bulk load **\`191,310 rows/s\`** (\`1.03x\` PG, \`16.00 MiB\` WAL-excluded post-checkpoint disk).
  - **TreeDB \`pgwire\` (\`cmd/treedb-pgwire\`, zero PostgreSQL process):** beats PG 17.12 Heap over TCP on \`1c point\` (**\`29,574\` vs. \`27,287 QPS\`**, \`26.0 us\` p50) and \`1c/4c update\` (\`300 / 631 QPS\`), reaches \`92%\` of PG Heap on \`4c point/hot\` (**\`81,589 / 81,599 QPS\`**), and beats PG 17 + FDW across every primary-key workload (\`1.22x-1.63x\`) and bulk \`COPY\` (\`170,248 rows/s\`).
  - **Multi-Engine Native SQL vs. PostgreSQL 17.12 + \`pgvector 0.8.2\`:** \`ENGINE = hybrid\` HTAP \`GROUP BY dept\` (64k rows) runs in **\`0.7 ms\` p50 / \`0.8 ms\` p95** vs. PG 17.12 **\`8.1 / 8.5 ms\`** (**\`11.57x / 10.62x\` faster**) with **\`2.98x\`** faster point lookups (**\`14 us\`** vs. \`41.7 us\`); \`ENGINE = vector\` 50k x 128d SQL cosine ANN runs in **\`0.2 ms\` p50 / \`0.2 ms\` p95** vs. \`pgvector 0.8.2\` **\`1.3 / 1.8 ms\`** (**\`6.50x / 9.00x\` faster**, 79x vs. Wave 4) with **\`1.15x\` faster HNSW build** (\`10.93 s\` vs. \`12.57 s\`).
  - Honest caveats: PG 17.12 Heap still leads \`1c range128\` (\`11,328\` vs. \`8,030\` Native Go / \`8,149 QPS\` \`pgwire\`) and TCP \`pgwire\` secondary-index lookups; synthetic uniform 128d unit vectors yield \`0.36\` recall@10 at default \`M=16, ef_search=64\` (clustered 128d vectors hit \`1.000\` recall@10, and \`SET hnsw.ef_search = N\` is supported from SQL).

## 6. Core Storage Engine (1M Scale)
- MongoDB 9.0.8 (1M BSON, 0..32 idx, \`host111\`): \`41/42\` fg & settled wins (+1 tie; \`1.48x-4.53x\` relaxed/fast fg, up to \`1.76M docs/s\` fast), \`0.38x-0.47x\` post-load allocated disk, \`119/119\` fg & settled producer scaling wins (peak \`2.42M docs/s\` fast).
- SQLite WAL (1M docs, 2 idx, \`host111\`): \`1,904,762 docs/s\` (\`2.92x\`; \`7.08M/s\` template-v1 / \`8.08M/s\` JSON at 0 idx fast), \`12.7 B/doc\` compacted (\`12.3x\` smaller than SQLite VACUUM \`156.4 B/doc\`), \`4.94M/s\` concurrent primary reads.
- Vector Search: \`10,853 QPS\` / \`4.87 ms\` p95 vs. Milvus \`2,257 QPS\` (\`4.8x\`, 100k x 128d); \`2,522 QPS\` @ \`97.50%\` recall vs. Qdrant 1.19 \`2,197 QPS\` @ \`95.55%\` (500k x 768d).
- **Quantized Vector Codecs, Real Cohere 500k×768D, Zero-Heap Filtered ANN & Hardware SIMD (exclusive bare-metal \`host111\`, AMD Ryzen 7 9700X Zen 5 AVX-512 VNNI, \`snissn/gomap@c3ec92bc5\` post-Wave 4 \`#6685\`/\`#6683\`/\`#6692\`/\`#6690\`, cosine \`topK=10\`, \`ef=128\`, \`rerank=40\`):**
  - **Real Cohere Wikipedia \`500k x 768D\` Unfiltered 8T QPS (Recall@10, score plane):** \`fp32\` \`6,508 QPS\` (\`0.9650\`, \`1,465 MiB\`), \`float16 (q_only / rerank)\` **\`11,911\` / \`11,445 QPS\`** (**\`0.9650\`** — zero recall loss without rerank, \`736 MiB\`, \`1.99x\` smaller), \`scalar_u8_alpha (q_only / rerank, default)\` **\`25,499\` / \`21,813 QPS\`** (\`0.9340\` / **\`0.9650\`**, \`144-155 us\` p50, \`370 MiB\`, \`3.96x\` smaller), \`sq4 (asymmetric, q_only / rerank)\` **\`26,271\` / \`25,841 QPS\`** (\`0.5820\` / \`0.8520\`, \`191 MiB\`, **\`7.68x\` smaller**).
  - **Real Cohere Wikipedia \`500k x 768D\` Filtered 8T QPS:** \`1%\` filtered (\`5k\` allow-IDs, cost-aware \`ExactBitmap\` \`#6690\`, \`host111\`): \`scalar_u8_alpha (rerank)\` **\`28,168 QPS\`** (\`178 us\` p50, **\`1.0000\`** recall), \`sq4 (q_only / rerank)\` \`26,153\` / \`21,145 QPS\` (\`202-212 us\`, \`0.9660\` rerank), \`float16 (rerank)\` \`19,238 QPS\` (\`245 us\`, \`1.0000\`), \`fp32 (exact)\` **\`12,030 QPS\`** (\`375 us\`, \`1.0000\`, cached prepared pack); \`10%\` filtered (\`50k\` allow-IDs, Wave 5 \`#6753\` eliminating double \`1/s\` blowup + batched \`PrefetchT0\`, \`host185\`): \`scalar_u8_alpha (rerank)\` **\`855 QPS\`** (\`5.45 ms\` p50, \`1.0000\` recall — \`2.66x\` faster raw vs Wave 4 \`321\` QPS), \`float16 (rerank)\` \`637 QPS\` (\`6.49 ms\`, \`1.0000\`), \`fp32 (exact)\` **\`445 QPS\`** (\`8.88 ms\`, \`1.0000\` — \`3.65x\` faster raw vs \`122\` QPS).
  - **\`100k\` & \`1M x 768D\` Scale Reference:** \`100k x 128D\` \`scalar_u8_alpha (rerank)\` \`152,870\` 8T QPS; \`100k x 768D\` \`sq4 (rerank)\` \`62,309\` 8T QPS cosine / \`101,435\` L2; \`1M x 768D\` \`sq4 (rerank)\` \`19,697\` 8T QPS (\`382 MiB\`, \`7.68x\` smaller) & \`scalar_u8_alpha (rerank)\` \`18,518\` 8T QPS (\`740 MiB\`, \`3.96x\` smaller).
  - **SIMD & Ingest/Rebuild:** Zen 5 AVX-512 VNNI (\`#6628\`) \`5.61x\` @ \`1536D\` (\`24.25 ns\`); Zen 5 AVX-512 16-wide FP32 FMA (\`#6685\`) \`1.84x\` \`DotFloat16Fast/1536D\` (\`19.82 ns\`), \`1.88x\` \`DotBFloat16Fast/batch4/1536D\` (\`65.77 ns\`), \`1.88x\` \`L2SQ4AsymFast/batch4/1536D\` (\`174.2 ns\`); Apple M3 ARM64 \`SDOT\` (\`#6600\`) \`1.83x-2.63x\`; \`#6683\` \`2.75x\` faster JSON vector parsing (\`500k x 768D\` ingest \`5m36s\`, HNSW + 3 quantized planes rebuild \`2m01s\`). Honest caveat: \`sq4 (q_only)\` trades recall (\`0.5820\` unfiltered on Cohere 500k) for \`7.68x\` density — pair \`sq4\` with rerank (\`0.8520\` unfiltered / \`0.9660\` 1% filtered) or use default \`scalar_u8_alpha (rerank)\` for exact \`0.9650\` parity.
- **TreeDB Inside — Replacing \`modernc.org/sqlite\` in Gortex (\`store_treedb\` v2, \`snissn/gortex@203233beb\` + \`snissn/gomap@2ac34f512\`):** \`100%\` \`storetest.RunConformance\` pass; core-store \`2-11.5x\` speedups (\`2.19x\` bulk ingest, \`11.5x\` point \`GetNode\`, \`4.48x\` batched \`GetNodesByIDs(64)\`, \`7.79x\` \`EdgesWithUnresolvedTarget\`, \`3.15x\` 3-hop BFS, \`3.21x\` concurrent 8R+1W writes with zero \`SQLITE_BUSY\` stalls & \`3.06x\` smaller disk \`27.1\` vs. \`83.2 MB\`). End-to-end \`bench/perf\` (\`host185\` exclusive bare-metal, SQLite \`VACUUM\`+WAL truncate vs. TreeDB \`CompactStorage\`): **\`3.46x-5.30x\` smaller post-compacted DB** — \`gin\` (124f, 9,313n/55,840e) \`163.0 -> 13.8 MB\` (\`1.65 s\`, \`8.31x\` faster than prior \`13.71 s\`) vs. SQLite \`269.8 -> 47.8 MB\` (\`394.8 ms\`, **\`3.46x\` smaller / \`-71.1%\`**, cold-index \`3.49 s\` vs. \`3.73 s\` SQLite, impact p95 \`5.9\` vs. \`7.0 ms\`); \`nestjs\` (2,803f, 44,147n/211,499e) **\`62.8 -> 56.0 MB\`** (\`3.55 s\`, \`15.68x\` faster than prior \`55.65 s\`) vs. SQLite \`449.3 -> 297.0 MB\` (\`1.86 s\`, **\`7.15x\` smaller pre-compacted / \`5.30x\` smaller post-compacted / saves \`241 MB\`**); \`di/nestjs\` (32f, 251n/587e) \`5.1 -> 4.4 MB\` (\`462.8 ms\`, \`index.db\` floor cut \`4.00 -> 1.00 MB\` via \`gomap#6416\`, \`~3.4 MB\` is 1 CommandWAL segment) vs. SQLite \`3.0 -> 1.6 MB\` (\`41.8 ms\`), sweeping latency (\`2.0\` vs. \`2.6 ms\` search p95, **\`0.19\` vs. \`0.90 ms\` impact p95 \`4.7x\` faster**, \`106.7\` vs. \`123.2 ms\` incremental). Honest caveats: \`CompactStorage\` is \`8.3x-15.7x\` faster than prior runs but remains slower than SQLite \`VACUUM\` (\`462.8 ms\` vs. \`41.8 ms\` on \`di/nestjs\`, \`1.65 s\` vs. \`394.8 ms\` on \`gin\`, \`3.55 s\` vs. \`1.86 s\` on \`nestjs\`); tiny DBs (\`<0.7 MB\` live) still carry 1 preallocated CommandWAL segment, and macOS (\`darwin\`) skips \`leaf-generation-pack\` pending \`snissn/gomap#6749\`.

## 7. Drop-In Compatibility Adapters (OpenSearch 2.19.0, \`@modelcontextprotocol/server-memory\` & \`mem0\` Unified Vector + Graph)
- **7a. ES-Compatible HTTP (\`--enable-es-compat\`) vs. OpenSearch 2.19.0 (10k / 100k / 1,000,000 docs, 100% hit parity, \`track_total_hits: true\`, identical \`PUT /<index>\` mappings, exclusive \`host111\`, \`linux/amd64\`, AMD Ryzen 7 9700X, Go \`1.26\`, \`snissn/treedb-repo-mcp@f0f5a32\` + \`snissn/gomap@8926faf7\`, single-node OpenSearch 2.19.0 Docker):**
  - \`10k\` (1x, \`--iters 200 --es-heap 2g\`): \`/_bulk\` \`32,561\` vs. \`40,149 docs/s\` (OpenSearch \`1.23x\` faster); \`match_filter\` **\`0.49 / 0.63 ms\`** vs. \`1.43 / 3.23 ms\` (**\`2.9x\` p50 / \`5.1x\` p95**); \`bigint_range\` **\`0.17 / 0.31 ms\`** vs. \`0.98 / 1.48 ms\` (**\`5.8x\` faster p50**); \`array_range\` (\`3,950\` hits) **\`0.26 / 0.45 ms\`** vs. \`0.89 / 1.20 ms\` (**\`3.4x\` faster p50**); RSS **\`255.6 MiB\`** vs. \`2,735.1 MiB\` (**\`10.7x\` lower**); Disk (Uncompacted / WAL-Excl / Compacted) \`3.43 / 3.43 / 3.43 MiB\` (\`0.06 s\`) vs. \`0.86 MiB\`.
  - \`100k\` (10x, \`--iters 200 --es-heap 2g\`): \`/_bulk\` \`38,246\` vs. \`73,998 docs/s\` (OpenSearch \`1.94x\` faster); \`match_filter\` **\`1.48 / 1.84 ms\`** vs. \`1.79 / 4.41 ms\` (**\`1.21x\` p50 / \`2.4x\` p95**); \`bigint_range\` **\`0.13 / 0.17 ms\`** vs. \`0.97 / 1.45 ms\` (**\`7.5x\` faster p50**); \`array_range\` (\`39,500\` hits) \`1.23 / 1.44 ms\` vs. \`1.03 / 1.78 ms\` (OpenSearch \`1.19x\` faster p50, TreeDB faster p95); RSS **\`642.2 MiB\`** vs. \`2,727.9 MiB\` (**\`4.25x\` lower**); Disk (Uncompacted / WAL-Excl / Compacted) \`28.32 / 28.32 / 27.82 MiB\` (\`0.28 s\`) vs. \`8.46 MiB\`.
  - \`1,000,000\` (100x, \`--iters 100 --es-heap 4g\`): \`/_bulk\` \`38,403 docs/s\` (\`26.04 s\`) vs. \`96,389 docs/s\` (\`10.38 s\`, OpenSearch \`2.5x\` faster); \`match_filter\` \`13.57 / 14.78 ms\` vs. \`5.84 / 8.57 ms\` (OpenSearch \`2.3x\` faster p50); \`bigint_range\` **\`0.13 / 0.21 ms\`** vs. \`1.04 / 1.39 ms\` (**\`8.0x\` p50 / \`6.6x\` p95**); \`array_range\` (\`395,000\` hits) **\`11.23 / 12.00 ms\`** vs. \`2.36 / 7.72 ms\` (**\`1.81x\` faster p50 / \`3.97x\` faster p95** vs. Wave 11 via \`snissn/gomap#6445\` L2-resident dense-ID bitset dedup); RSS **\`1,123.3 MiB\`** vs. \`4,855.8 MiB\` (**\`4.32x\` lower**, **\`3.65 GiB\` saved**); Disk (Uncompacted / WAL-Excl / Compacted) \`279.29 / 279.29 / 279.73 MiB\` (\`0.59 s\`) vs. \`84.31 MiB\`.
- **7b. Drop-In \`memory-serve --compat=server-memory\` vs. \`@modelcontextprotocol/server-memory\` v2.2.2 (1k -> 1,000,000 entities + relations, \`--compact-mode auto\`: \`maintain\` for <=250k, \`storage\` for 1M; idle \`host111\`, \`linux/amd64\`, AMD Ryzen 7 9700X, Go \`1.26.3\`, Node \`v22.22.1\`, \`snissn/treedb-repo-mcp@6a62d934\` + \`snissn/gomap@caefd342\`, 100% TreeDB-native with zero sidecar index, WAL crash-durable \`ProfileCommandWALDurable\`, native \`TextAnalyzerTrigram\` + \`text_v2\` AND block-skip index, optional \`--auto-compact-interval\`):**
  - \`1,000\` entities: TreeDB \`0.16 s\` bulk, \`8.24 / 12.97 ms\` durable \`add_observations\`, \`0.53 / 0.84 ms\` \`search_nodes\`, \`0.11 / 0.13 ms\` \`open_nodes\`, \`199.6 MiB\` RSS, Disk (Uncompacted / WAL-Excl / Compacted) \`32.06 / 28.05 / 4.80 MiB\` (\`1.18 s\`) (\`PASS 50/50, 50/50\`) vs. official \`0.14 s\` bulk, \`2.74 / 3.91 ms\` add, \`1.80 / 2.20 ms\` search, \`1.66 / 1.87 ms\` open, \`216.8 MiB\` RSS, \`0.30 MiB\` disk (\`FAIL 0/50, 0/50\`).
  - \`10,000\` entities: TreeDB \`1.29 s\` bulk vs. \`2.03 s\`, \`8.16 / 16.05 ms\` add vs. \`26.52 / 30.18 ms\`, \`0.42 / 0.86 ms\` search vs. \`17.65 / 27.17 ms\`, \`0.10 / 0.12 ms\` open vs. \`16.68 / 22.99 ms\`, \`222.2 MiB\` RSS vs. \`300.1 MiB\`, Disk \`37.29 / 33.29 / 6.04 MiB\` (\`1.45 s\`) vs. \`3.03 MiB\` (\`PASS 50/50, 50/50\` vs. \`FAIL 0/50, 0/50\`).
  - \`25,000\` entities: TreeDB \`3.26 s\` bulk vs. \`9.28 s\`, \`5.35 / 12.90 ms\` add vs. \`71.05 / 122.42 ms\`, \`0.82 / 1.11 ms\` search vs. \`44.93 / 47.08 ms\`, \`0.11 / 0.18 ms\` open vs. \`42.50 / 44.51 ms\`, \`264.7 MiB\` RSS vs. \`332.7 MiB\`, Disk \`80.28 / 68.27 / 8.33 MiB\` (\`2.47 s\`) vs. \`7.58 MiB\` (\`PASS 50/50, 50/50\` vs. \`FAIL 0/50, 0/50\`).
  - \`100,000\` entities: TreeDB **\`12.86 s\` bulk (\`9.6x\` faster vs. \`123.01 s\`)**, **\`5.91 / 20.97 ms\` durable \`add_observations\` (\`46.6x\` faster p50 vs. \`275.60 / 324.19 ms\`)**, **\`2.20 / 3.12 ms\` \`search_nodes\` (\`78.8x\` faster p50 vs. \`173.44 / 208.10 ms\`)**, **\`0.12 / 0.21 ms\` \`open_nodes\` (\`1,361x\` faster p50 vs. \`163.28 / 195.58 ms\`)**, **\`337.4 MiB\` RSS** vs. \`607.9 MiB\`, Disk \`221.83 / 193.80 /\` **\`19.43 MiB\`** compacted (\`8.96 s\`, **\`11.4x\` smaller** than uncompacted & **\`1.56x\` smaller than official's unindexed \`30.34 MiB\` JSONL!**) (\`PASS 50/50, 50/50\` vs. \`FAIL 0/50, 0/50\`).
  - \`250,000\` entities: TreeDB \`37.13 s\` bulk, \`6.47 / 30.16 ms\` add, \`4.29 / 5.25 ms\` search, \`0.11 / 0.12 ms\` open, \`424.7 MiB\` RSS, Disk \`444.08 / 384.01 /\` **\`40.83 MiB\`** compacted (\`24.77 s\`, \`10.9x\` smaller) (\`PASS 50/50, 50/50\`); official \`TIMEOUT (>240s)\`.
  - \`1,000,000\` entities + \`1,000,000\` relations (\`--batch-size 1000 --skip-official\`): TreeDB \`146.57 s\` bulk, \`7.97 / 81.44 ms\` add (**\`3.5x\` lower p95 tail** than Wave 10's \`284.97 ms\`), \`20.58 / 38.50 ms\` search, **\`0.12 / 0.22 ms\` O(1) \`open_nodes\`**, **\`532.0 MiB\` RSS** (lower than official uses at 100k: \`607.9 MiB\`), Disk \`1,278.03 / 1,089.96 /\` **\`238.62 MiB\`** compacted (\`24.34 s\`, **\`5.4x\` smaller**) (\`PASS 50/50, 50/50\`). Honest trade-off: uncompacted on-disk footprint during bulk ingest reaches \`221.83 MiB\` (100k) / \`1,278.03 MiB\` (1M) before compaction (compacted 100k is \`19.43 MiB\`, \`1.56x\` smaller than official's unindexed \`30.34 MiB\` JSONL, and 1M compacts to \`238.62 MiB\` in \`24.34 s\`), 1k-25k compacted stores remain larger than flat JSON (\`4.80-8.33\` vs. \`0.30-7.58 MiB\`), and 1k bulk/\`add_observations\` is slightly slower than official (\`0.16\` vs. \`0.14 s\`; \`8.24 / 12.97\` vs. \`2.74 / 3.91 ms\`).
- **7c. "TreeDB Inside" \`mem0\` Unified Vector + Graph (\`adapters/mem0/bench_mem0.py --with-qdrant --scales 1000,10000,50000 --ops 50\`, \`--enable-mem0-api\`, 100% hit parity, exclusive \`host111\`, \`snissn/treedb-repo-mcp@f0f5a32\` + \`snissn/gomap@8926faf7\`):**
  - \`1k\`: TreeDB Unified (1 binary, HTTP) Ingest \`0.494 s\`, Vec \`0.28 / 0.43 ms\` (\`100%\` hit), Graph **\`0.14 / 0.19 ms\`** (**\`2.6x\` faster**, \`100%\` hit), RSS **\`136.5 MiB\`**, Disk \`9.88 / 5.88 / 2.60 MiB\` (\`0.43 s\`, **\`249.5x\` smaller** than Qdrant \`648.63 MiB\`) vs. Qdrant Docker + JSON Graph \`0.057 s\`, Vec \`0.16 / 0.21 ms\`, Graph \`0.36 / 0.37 ms\`, RSS \`175.3 MiB\`, Disk \`648.63 MiB\` vs. 2-Store SQLite+JSON \`0.015 s\`, Vec \`0.10 / 0.11 ms\`, Graph \`0.35 / 0.36 ms\`, RSS \`34.1 MiB\`, Disk \`0.82 MiB\`.
  - \`10k\`: TreeDB Unified Ingest **\`1.759 s\`**, Vec **\`0.74 / 1.10 ms\`** (\`100%\` hit), Graph **\`0.50 / 0.61 ms\`** (**\`5.6x\` faster** than Qdrant+JSON Graph \`2.80 / 3.09 ms\`, \`100%\` hit), RSS \`262.4 MiB\`, Disk \`50.18 / 46.17 / 21.12 MiB\` (\`1.17 s\`, **\`30.8x\` smaller** than Qdrant \`649.71 MiB\`) vs. Qdrant Docker + JSON Graph \`0.476 s\`, Vec \`0.12 / 0.26 ms\`, Graph \`2.80 / 3.09 ms\`, RSS \`220.9 MiB\`, Disk \`649.71 MiB\` vs. 2-Store SQLite+JSON \`0.084 s\`, Vec \`0.42 / 0.43 ms\`, Graph \`3.04 / 4.02 ms\`, RSS \`106.8 MiB\`, Disk \`8.07 MiB\`.
  - \`50k\`: TreeDB Unified Ingest **\`7.778 s\`** (**\`16.4x\` faster** vs. Wave 11 \`127.545 s\`), Vec **\`3.96 / 4.63 ms\`** (**\`5.2x\` faster** vs. Wave 11), Graph **\`4.12 / 5.32 ms\`** (**\`4.5x\` faster** than Qdrant+JSON Graph \`18.59 / 22.80 ms\`), RSS **\`416.9 MiB\`** (**\`1.42x\` lower** than Qdrant \`593.6 MiB\` & **\`5.2x\` lower** vs. Wave 11), Disk \`202.38 / 198.37 / 106.11 MiB\` (\`4.01 s\`, **\`6.47x\` smaller** than Qdrant \`686.63 MiB\`) vs. Qdrant Docker + JSON Graph \`2.372 s\`, Vec \`0.13 / 0.22 ms\`, Graph \`18.59 / 22.80 ms\`, RSS \`593.6 MiB\`, Disk \`686.63 MiB\` vs. 2-Store SQLite+JSON \`0.358 s\`, Vec \`2.15 / 2.20 ms\`, Graph \`18.47 / 22.43 ms\`, RSS \`418.8 MiB\`, Disk \`40.39 MiB\`.
  - Honest caveat: Qdrant Docker is a dedicated Rust vector engine and leads raw vector ingest (\`2.372 s\` vs. \`7.778 s\` at 50k) and pure vector search latency (\`0.12-0.16 ms\` vs. \`0.28-3.96 ms\`), while the in-process Python SQLite+JSON baseline skips HTTP/HNSW/WAL overhead; TreeDB collapses persistent vector + indexed graph storage into one binary with \`2.6x-5.6x\` faster scoped graph traversal, \`1.42x\` lower 50k RSS, and \`6.47x-249.5x\` smaller compacted disk vs. Qdrant with 100% hit parity.

## 8. LLM Traces & Agent Observability (\`BenchmarkTracesWedge\`, 50,000 Spans, 4-Axis Scorecard)
Hardware: Apple M3 (\`darwin/arm64\`, 8 cores), \`snissn/treedb-repo-mcp\` (\`#275\`-\`#280\`, \`gomap@9077b2e5fb13\`), 50,000 synthetic spans x ~2.5 KiB payloads (~125 MiB raw JSON) over 30 days, warm median of 3 runs.
- **Columnar Rollups (\`ComputeRollups\`, \`typed_column_part\` 18 non-nullable sidecar columns vs. \`row_scan\`):**
  - \`30d\` (50k spans): \`346.3 ms\` -> **\`23.81 ms\`** (**\`14.5x\` faster**), \`50,000\` -> \`4\` doc fetches, \`785,787\` -> \`74,472\` allocs/op (\`10.6x\` fewer).
  - \`7d\` (11.7k spans): \`93.26 ms\` -> **\`21.52 ms\`** (**\`4.33x\` faster**), \`11,667\` -> \`4\` doc fetches.
  - Tiny windows (honest caveat): \`1h\` (\`0.47 ms\` \`row_scan\` vs. \`20.01 ms\` columnar) and \`24h\` (\`12.10 ms\` vs. \`19.32 ms\`) pay ~19 ms fixed part-header overhead across 100 uncompacted parts, where \`start_ns_desc\` B+Tree scan wins.
- **BM25 Full-Text Prompt & Error Search (\`text_v2\` \`spans_text\`, 50k spans, 25 matches):**
  - Prompt needle: \`510.7 ms\` -> **\`0.589 ms\`** (**\`867x\` faster**), \`276.3 MB\` -> \`7.87 MB/op\` (\`35.1x\` less), \`1,085,682\` -> \`954\` allocs/op (\`1,138x\` fewer).
  - Error needle: \`572.8 ms\` -> **\`0.565 ms\`** (**\`1,013x\` faster**), \`1,085,582\` -> \`903\` allocs/op (\`1,202x\` fewer).
- **Ingest, WAL-Excluded Disk & Memory (50k spans, ~125 MiB raw JSON):**
  - \`row_only\`: \`43,751 spans/s\`, \`11.85 MiB\` WAL-excluded (\`248.5 B/span\`), \`452.6 MiB\` heap / \`730.8 MiB\` RSS.
  - \`columnar_only\`: \`20,215 spans/s\`, \`51.42 MiB\` (\`1,078.4 B/span\`, \`18.43 MiB\` reclaimed post-prune).
  - \`columnar_bm25\`: \`7,309 spans/s\`, **\`19.12 MiB\`** WAL-excluded (\`401.1 B/span\`, \`>6.5x\` compression with 18 sidecars + \`text_v2\` BM25).
- **OTLP/HTTP & Agent Tracing Pipeline:** \`--otlp-http\` (zero-dep wire protobuf + pooled \`snissn/compress/gzip\`) sustains \`516k-562k spans/sec\` (\`p50=15.4 us\`, \`19.4 allocs/span\`, \`0%\` disk amplification); \`ListTraces_Filtered\` \`5.29 ms/op\` on 10k spans via descending \`start_ns_desc\` index; \`trace-tail\` reads \`217 B\` delta in \`1.29 ms\` on \`4.18 MiB\` \`transcript.jsonl\` (\`162 B/session\` cursor); \`search_traces\` + \`get_trace\` add \`+1,127 B\` to \`tools/list\` (\`<25 KB\` budget).
- **Live Same-Host H2H vs. ClickHouse 24.8-alpine (\`host185\`, Intel i5-11400F NVMe, 100k 30d LLM spans, 10 tenants, 2k traces × 50 spans):** TreeDB wins point trace waterfalls (\`0.577 ms\` vs. \`6.742 ms\`, \`11.7x\` faster), 1h rollups (\`2.861 ms\` warm / \`2.457 ms\` cold vs. \`4.783 / 14.134 ms\`, \`1.7x-5.7x\` faster), and BM25 full-text search (\`41.17 / 52.38 ms\` vs. \`73.25 / 96.66 ms\`, \`1.78x-1.85x\` faster) in 1 binary (\`327.1 MiB\` RSS). ClickHouse leads 7d/30d full-scan OLAP (\`6.086 / 6.806 ms\` vs. \`16.719 / 31.886 ms\`), async MergeTree ingest (\`57,191\` vs. \`16,392 spans/s\` durable), and active part size (\`2.30 MiB\` vs. \`28.55 MiB\` WAL-excl; \`38 MiB\` container).
- **3-Tier Encryption at Rest & Engine-Level RLS (\`#324\`, \`#331\`, \`gomap#6338\`, \`gomap#6346\`, \`v0.18.0\`):** Tier-3 engine AEAD frame cipher adds \`0 B/op\`, \`0 allocs/op\` (\`+32 B/frame\`); bare-metal \`host111\` (\`Ryzen 7 9700X\`, 10k spans, 5 tenants) Tier-3 \`traces-db\` A/B adds only \`+0.4%\` disk (\`2.44\` vs. \`2.43 MiB\`, \`+2 B/span\`) and \`+0.8%\` scoped BM25 latency (\`8.73\` vs. \`8.66 ms\`, 30d columnar rollup \`2.65\` vs. \`2.31 ms\`, \`19,386\` vs. \`31,740 spans/s\`); Tier-2 envelope encryption runs at \`1,166-7,078 MB/s\` with \`0.0%\` overhead on redacted 30d rollups (\`3.05\` vs. \`3.19 ms\` on \`host111\`); Engine RLS (\`Get\` \`214 -> 321 ns\`, \`1 -> 2 allocs\`) + adversarial suite verified \`0 cross-tenant leaks\` across plaintext+BM25+columnar and encrypted+envelope+columnar paths (in-place plaintext -> Tier-3 + Engine RLS upgrade verified live on \`host185:7337\`).

## 9. 1B OpenTelemetry Logs Cold Search on Live AWS S3 Standard (\`SearchBench\` / \`hippo-20261105\` · Perf8 + \`--no-index\`)
Hardware & protocol: Live AWS EC2 \`m8gd.4xlarge\` (16 Graviton4 ARM64 vCPUs, 64 GiB RAM, \`us-east-1\`), S3 Standard, \`otel_logs_1b\` (1,000,000,000 OTel logs, \`41.0 GB\` raw Parquet / \`285 GB\` uncompressed, 100% of all 16 OTel columns), 64 immutable splits, 3 full cold/hot rounds of all 57 shared queries, server stop + OS \`drop_caches\` + server restart before every query, \`DisableDataCache=true\` (data caches OFF, split footers cached), exact Datadog Hippodrome AWS cost model (\`$0.92/hr\` \`m8gd.4xlarge\`, decimal-GB \`$0.023/GB-mo\`, \`$0.0004/1k GETs\`).
- **TreeDB Perf8 (\`snissn/gomap\` \`main\` incl. \`#7043\` + \`#7044\`, Pure Go · Indexed):** **\`109.1 ms\`** cold (\`1.00x\` **#1 overall**), **\`85.5 ms\`** hot (**#1 overall**), **\`54/57\`** #1 cold wins & **\`49/57\`** #1 hot S3 wins (**13/13** \`group_by\`, **16/16** \`recent\`), **\`14,521\`** GETs, **\`3.25 GB\`** downloaded (**#1 lowest**, \`11.7x\` less than BYOC), **\`3.51\`** core-hr load (\`$0.20\`, \`27.69 GiB\` peak load RSS), **\`41.89 GB\`** (\`39.01 GiB\`, **#1 smallest indexed**) S3 (\`$0.96/mo\`), \`$0.15\`/1k cold searches, **\`$1.31\`** total (**#1 lowest**, break-even vs. DuckDB at \`72\` searches vs. Datadog BYOC \`132\`).
- **Datadog BYOC 0.1.36** (Quickwit, Rust · Indexed): \`515.2 ms\` cold (\`4.72x\`), \`338.2 ms\` hot, \`26,384\` GETs, \`37.96 GB\` downloaded, \`7.29\` core-hr load, \`45.2 GB\` S3, \`$1.83\` total.
- **ClickHouse OSS 26.10.2** (\`MergeTree\` S3 · Indexed): \`1,343.4 ms\` cold (\`12.3x\`), \`894.1 ms\` hot, \`64,111\` GETs, \`51.27 GB\` downloaded, \`2.60\` core-hr load, \`62.4 GB\` S3, \`$2.54\` total.
- **TreeDB \`--no-index\` (Pure Go · Zero Text Index):** **\`4,521.3 ms\`** cold (**#1 no-index**, \`1.26x\` faster than ClickHouse No-Index, \`1.72x\` faster than DuckDB, faster than indexed OpenSearch!), **\`4,460.6 ms\`** hot, **\`59,915\`** GETs (\`6.70x\` fewer than DuckDB), **\`233.46 GB\`** downloaded, **\`2.85\`** core-hr load, **\`21.76 GB\`** (**#1 smallest overall**, \`18.2%\` smaller than DuckDB \`26.6 GB\`, \`2.02x\` smaller than ClickHouse No-Index \`43.88 GB\`), **\`$3.18\`** total (**\`2.00x\` cheaper than DuckDB**).
- **ClickHouse \`CH_NO_INDEX=on\`** (\`MergeTree\` S3 · No Text Index, 1×57q): \`5,698.9 ms\` cold, \`5,146.2 ms\` hot, \`2.87\` core-hr load, \`43.88 GB\` S3, \`$4.22+\` total (excl. S3 GETs).
- **OpenSearch 3.8.0** (searchable snapshot · Indexed): \`6,089.5 ms\` cold (\`55.8x\`), \`265.3 ms*\` hot (local NVMe file cache, 0 S3 GETs), \`10,596\` GETs, \`88.89 GB\` downloaded, \`13.98\` core-hr load, \`85.9 GB\` S3, \`$4.83\` total.
- **DuckDB 2.0.0** (sorted Parquet · No Index): \`7,768.7 ms\` cold (\`71.2x\`), \`6,683.3 ms\` hot, \`401,572\` GETs, \`357.43 GB\` downloaded, \`2.79\` core-hr load, \`26.6 GB\` S3, \`$6.35\` total.
- **Category & efficiency highlights:** \`4.72x\` faster cold and \`3.96x\` faster hot than Datadog BYOC, \`12.3x\` faster cold than ClickHouse, \`55.8x\` faster than OpenSearch, \`71.2x\` faster than DuckDB; \`count\` (28q) \`101.0 / 77.5 ms\`, \`group_by\` (13q) \`106.8 / 107.4 ms\` (**13/13 #1**, \`5.12x\` faster cold & \`3.46x\` faster hot than BYOC \`546.3 / 371.2 ms\`), \`recent\` (16q) \`127.0 / 84.4 ms\` (**16/16 #1**, \`5.73x\` faster cold & \`6.61x\` faster hot than BYOC \`727.2 / 557.9 ms\`); \`11.7x\` fewer S3 bytes and \`1.82x\` fewer S3 GETs than Datadog BYOC. Harness: https://github.com/snissn/searchbench/tree/feat/treedb-adapter · Trackers: \`snissn/gomap#6718\` & \`#7035\`.
- **Native Engine Path (\`snissn/gomap#7049\` + \`#7230\` \`cdebb31af967\`):** \`snissn/searchbench\` (\`feat/treedb-adapter\`) runs directly on TreeDB's native \`ColumnSplit\` (\`T3CS\`) + unified \`AutoCodec\` + O(R) streaming \`objstore.BuildSplitSetFromParquet\` ingest path — retiring **\`2,255 LOC (-27.1%)\`** of custom columnar/codec/prefetch/Parquet-loader code (\`cols.go\` & \`extra.go\` \`-1,482 LOC\`; zero direct \`klauspost/compress\` or \`minio/minlz\` deps) with **\`57/57\` exact parity** on real 1M OTel Parquet across both Indexed (\`3.20–3.26 s\` build = \`1.39x\` faster, bit-identical \`44.13 MB\`, \`cols.tcs\` \`-8.3%\` smaller, origin bytes \`-7.8%\` lower) and \`--no-index\` (\`22.09 MB\`, \`3.35x\` smaller than Parquet) modes. On embedded local DBs, first-class parallel Parquet ingest (\`Collection.IngestFiles\` / SQL \`COPY FROM '*.parquet'\`) sustains **\`1.33M rows/s\`** median (\`1.40M rows/s\` peak, \`-95.3%\` allocs, \`6.43 MB\` vs \`10.99 MB\` Parquet) on durable \`ENGINE = row\` and **\`266k–322k rows/s\`** on mixed 11-col OTel at **\`14.71 MB\`** WAL-excluded vs. \`24.07 MB\` raw Parquet (\`39%\` smaller, \`host111\`); \`objstore.BuildSplitSetFromParquet\` streams 100k 16-column OTel Parquet into sorted \`ColumnSplit\` + \`TextV3\` splits at **\`864k rows/s\`** median (**\`894k rows/s\`** peak, \`-93.8%\` allocs, \`host111\`).

## Honest Caveats
- CodeDB (Zig) has the fastest cold indexer (\`0.20 s\` / \`5.33 s\` / \`11.03 s\` / \`105.47 s\`) and fastest warm in-RAM phrase search (\`0.90-5.0 ms\`) when the repo fits comfortably in RAM.
- XERJ ingests small lexical-only BEIR JSONL corpora faster (\`1.1-2.8 s\`) and leads warm HTTP BM25 search on \`treedb-repo-mcp\`/\`gomap\` (\`1.60 / 6.39 ms\`) when AST call graph is not needed.
- ClickHouse loads 10M NDJSON in one \`24.21 s\` command (vs. TreeDB ingest + compaction + \`2.07 s\` columnar prep).
- PostgreSQL 17 FDW (\`examples/postgres_fdw\`) is an experimental prototype for the 3-column \`(id, bucket, payload)\` schema; aggregate pushdown covers \`GROUP BY bucket\` and ungrouped \`COUNT/SUM/MIN/MAX\` over \`id/bucket\` (with 2 MiB pagination and fail-closed fallback to PostgreSQL for joins, \`HAVING\`, \`DISTINCT\`, \`FILTER\`, or payload expressions); 1c point bursts (\`66.0\` vs. \`62.3 ms\` settled PG) and 4c settled 500-row updates (\`50.2\` vs. \`47.3 ms\`) are at parity with native PG Heap.
- LLM Observability: in the 100k same-host H2H on \`host185\`, ClickHouse \`24.8-alpine\` leads 7d/30d full-scan OLAP rollups (\`6.09 / 6.81 ms\` vs. TreeDB \`16.72 / 31.89 ms\`) and async MergeTree bulk ingest (\`57.2k\` vs. \`16.4k spans/s\` durable); opt-in TreeDB BM25 100k bulk ingest peaks at \`3,933.75 MiB\` RSS. On tiny rollup windows (\`1h\`/\`24h\`), 100 uncompacted columnar parts incur ~19 ms fixed header overhead, where \`start_ns_desc\` B+Tree scan (\`0.47 ms\` / \`12.10 ms\`) is faster.
- ES-compatible HTTP (\`--enable-es-compat\`, \`f0f5a32\` + \`snissn/gomap@8926faf7\`) trades larger on-disk directories (\`3.43\`, \`27.82\`, \`279.73 MiB\` compacted vs. OpenSearch \`0.86\` / \`8.46\` / \`84.31 MiB\`) and slower \`/_bulk\` ingest and 1M \`match_filter\` (\`13.57\` vs. \`5.84 ms\`) / \`array_range\` (\`11.23\` vs. \`2.36 ms\` on 395k hits, \`1.81x\` faster than Wave 11) for \`4.25x-10.7x\` lower RAM (\`1,123.3\` vs. \`4,855.8 MiB\` at 1M, \`3.65 GiB\` saved) and \`5.8x-8.0x\` faster \`bigint_range\` (\`0.13-0.17 ms\`). \`memory-serve --compat=server-memory\` compacts to \`19.43 MiB\` at 100k (\`1.56x\` smaller than official's unindexed \`30.34 MiB\` JSONL) and \`238.62 MiB\` at 1M (\`24.34 s\`), trading larger uncompacted pre-compaction disk (\`32.06\` -> \`1,278.03 MiB\`) and slower 1k writes for O(1) \`0.12 ms\` \`open_nodes\`, \`3.5x\` lower 1M p95 tail (\`81.44 ms\`), crash durability, and scaling to 1M entities + 1M relations. For \`mem0\` (\`--enable-mem0-api\`, \`f0f5a32\` + \`8926faf7\`), Qdrant Docker leads raw vector ingest (\`2.372 s\` vs. \`7.778 s\` at 50k) and pure vector search latency (\`0.12-0.16 ms\` vs. \`0.28-3.96 ms\`), while TreeDB collapses persistent vector + indexed graph storage into one binary, beats Qdrant+JSON Graph \`4.5x-5.6x\` on 10k/50k scoped graph traversal, uses \`1.42x\` lower 50k RSS (\`416.9\` vs. \`593.6 MiB\`), and compacts to \`2.60 / 21.12 / 106.11 MiB\` (\`6.47x-249.5x\` smaller than Qdrant's \`648.63 / 649.71 / 686.63 MiB\` incl. WAL) with 100% hit parity.
- 1B OTel Logs Cold Search on Live AWS S3 Standard (\`SearchBench\` / \`hippo-20261105\` · Perf8 + \`--no-index\`): Datadog BYOC 0.1.36 (Quickwit, Rust) still wins \`3/57\` individual cold queries (\`Q11\`/\`Q14\`/\`Q15\`, \`1.11x–1.21x\`) and is Indexed-only; DuckDB is No-Index-only at 1B/S3; ClickHouse leads raw ingest CPU (\`2.60\` vs. \`3.51\` core-hr); OpenSearch's \`265.3 ms*\` hot geomean reads local NVMe file cache (\`0\` S3 GETs).
`;

  const clickbenchMdRows = CLICKBENCH_ROWS.map(
    ([id, b100m, m100m, c100m, route100m, rows100m, m1m, _b1m, m100k]) =>
      `| \`${id}\` | ${b100m.toFixed(3)} s | ${m100m.toFixed(3)} s | ${c100m.toFixed(3)} s | \`${route100m}\` | ${rows100m} | ${m1m.toFixed(2)} ms | ${m100k.toFixed(2)} ms | PASS |`,
  ).join("\n");

  const clickbenchMd = `# ClickBench 43/43 (100%) — 100M Pure-Go Hybrid Columnar SQL Milestone — TreeDB

> All 43 official ClickBench analytical SQL queries pass end-to-end on the full **100M (\`99,997,497\` rows, 105 columns)** \`hits\` dataset through TreeDB's embedded pure-Go \`database/sql\` driver (\`TreeDB/sql\` -> \`TreeDB/query\`, \`CGO_ENABLED=0\`) in durable hybrid columnar mode — **\`370.27 s\`** best-of-3 sum (**\`3.672 s\`** geomean, **\`14/43 < 2 s\`**, **\`27/43 < 5 s\`**), zero CGO, zero external daemon.

## 100M Hybrid Columnar Verification (AWS EC2 \`m6i.8xlarge\`)

- **Build & Engine:** \`snissn/gomap@4d037d86b\` (PRs \`#7075\`, \`#7077\`, \`#7114\` merged on \`main\`), Go 1.26, \`CGO_ENABLED=0\`, \`TreeDB/sql\` -> \`TreeDB/query\`.
- **Hardware & Configuration:** AWS EC2 \`m6i.8xlarge\` (32 vCPUs Intel Xeon Ice Lake, 128 GiB RAM, \`350 GiB gp3\` EBS \`6000 IOPS / 750 MB/s\`, \`us-east-1\`), official ClickBench 105-column \`hits\` dataset (\`99,997,497\` rows), \`-engine hybrid -hybrid-columns auto -profile durable -compression minlz\`, \`ORDER BY (CounterID, EventDate, UserID)\`, \`-tries 3\`.
- **25 Auto-Selected Hot Analytical Columns (\`TypedStorageOwnerColumnPart\`):** ${CLICKBENCH_HOT_COLUMNS.map((c) => `\`${c}\``).join(", ")}. All 105 columns remain stored in the durable row store (\`value_vlog\` + \`leaf_vlog\` + \`index.db\`) for full HTAP (\`SELECT *\`, point lookups, OLTP mutations).
- **Ingest, Reopen & Disk:**
  - Pass rate: **\`43 / 43 (100%)\`** (\`0\` errors, \`0\` timeouts)
  - Durable bulk load (16 parallel shards, \`99,997,497\` rows): **\`~45 min\`** (\`~37,000 rows/s\` full 105-column HTAP durable ingest, peak RSS \`7–20 GiB\`)
  - Clean database reopen \`Open()\` (parallel CRC32 verification via \`#7077\`): **\`13.57 s\`** (\`74.4x\` faster than pre-\`#7077\` \`1,008.76 s\`)
  - Post-load WAL-excluded disk: **\`51.98 GiB\`** (\`16 GiB\` \`column_assets\` + \`35 GiB\` \`value_vlog\` + \`899 MiB\` \`leaf_vlog\` + \`49 MiB\` \`index.db\` — \`4.74x\` smaller than pre-\`#7075\` \`246 GiB\`); **\`63.95 GiB\`** WAL-excluded (\`63.96 GiB\` total) after background L0->L1 compaction segments.
- **43-Query SQL Scorecard (\`-tries 3\`):**
  - Sum of Best-of-3 (Hot): **\`370.27 s\`**
  - Sum of Medians: **\`386.03 s\`**
  - Sum of Attempt 1 (Cold): **\`396.00 s\`**
  - Geomean (Best / Median): **\`3.672 s\`** / **\`3.813 s\`**
  - Median Query (Best / Median): **\`2.555 s\`** / **\`2.943 s\`**
  - p90 Query (Best / Median): **\`19.724 s\`** / **\`19.805 s\`** (rank 38/43, \`floor(0.9*(N-1))\`; linear-interpolated p90 matching 100k/1M baselines: **\`20.345 s\`** / **\`20.408 s\`**)
  - Fastest Queries (Best): \`Q02\` **\`0.127 s\`**, \`Q00\` **\`0.130 s\`**, \`Q29\` (90 \`SUM()\`s) **\`0.142 s\`**
  - Sub-2s / Sub-5s Queries (Best): **\`14 / 43\`** under \`2 s\` · **\`27 / 43\`** under \`5 s\`

## Representative 100M Highlights (Best / Median)

- **\`Q00\`** (\`COUNT(*)\`, metadata fast path): \`0.130 s\` / \`0.134 s\`
- **\`Q02\`** (\`SUM\`, \`COUNT(*)\`, \`AVG\` metadata agg): \`0.127 s\` / \`0.127 s\`
- **\`Q04\`** (\`COUNT(DISTINCT UserID)\`, 17.6M uniques, 64-shard pointer-free hash): \`2.004 s\` / \`2.025 s\`
- **\`Q18\`** (\`GROUP BY UserID, extract(minute FROM EventTime), SearchPhrase\` Top-10): \`48.893 s\` / \`49.511 s\`
- **\`Q19\`** (point lookup \`UserID = 435090932899640449\`): \`1.471 s\` / \`1.482 s\`
- **\`Q20\`** (\`URL LIKE '%google%'\`): \`2.825 s\` / \`2.943 s\`
- **\`Q23\`** (\`SELECT * ... WHERE URL LIKE '%google%' ORDER BY EventTime LIMIT 10\`, late-materialized Top-N via \`RowLocators\`): \`4.040 s\` / \`4.049 s\`
- **\`Q28\`** (\`REGEXP_REPLACE(Referer, ...)\` + \`AVG(length(Referer))\` + \`HAVING\`): \`13.960 s\` / \`14.377 s\`
- **\`Q29\`** (90 simultaneous \`SUM(ResolutionWidth + k)\` projections): \`0.142 s\` / \`0.143 s\`
- **\`Q32\`** (\`GROUP BY WatchID, ClientIP\`, 100M unique groups): \`67.409 s\` / \`73.224 s\`
- **\`Q36–Q42\`** (filtered \`CounterID = 62\` + \`EventDate\` range + \`OFFSET\`): \`1.516 s – 2.203 s\` best (\`Q42\` \`1.710 s\` / \`1.713 s\`)

## Bare-Metal Row-Store Baselines (\`host111\`, AMD Ryzen 7 9700X 8C/16T)

- **Build & Engine:** \`snissn/gomap@e2d6fe66b\`, \`go1.26.0\`, \`CGO_ENABLED=0\`, \`ProfileFast\`, \`DocumentFormatTemplateV1\` (105-column slotted row store), \`MaxMemoryBytes = 1 GiB\`, 3 attempts per query.
- **100,000 real \`hits\` rows (100k):** \`43 / 43 (100%)\` PASS · Load **\`1.74 s\`** (\`57,463 rows/s\`) · WAL-excl. disk **\`48.71 MiB\`** (\`510.8 B/row\`) · 43-query sum **\`845.41 ms\`** median (\`829.27 ms\` best) · Median query **\`19.38 ms\`** · p90 **\`21.70 ms\`** (interpolated)
- **1,000,000 real \`hits\` rows (1M):** \`43 / 43 (100%)\` PASS · Load **\`16.41 s\`** (\`60,940 rows/s\`) · WAL-excl. disk **\`423.18 MiB\`** (\`443.7 B/row\`) · 43-query sum **\`11,243.36 ms\` (\`11.24 s\`)** median (\`11,062.06 ms\` / \`11.06 s\` best) · Median query **\`251.06 ms\`** · p90 **\`332.62 ms\`** (interpolated)

## All 43 Official ClickBench Queries (\`Q00–Q42\`)

| Query | 100M Best | 100M Med | 100M Cold (Try 1) | 100M Route | 100M Rows | 1M Med (Row) | 100k Med (Row) | Status |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | --- |
${clickbenchMdRows}

## Honest Disclosure & Hardware/Architecture Caveats

- Measured on AWS EC2 \`m6i.8xlarge\` (32 vCPU / 128 GiB RAM), which differs from ClickBench's reference \`c6a.4xlarge\` (16 vCPU / 32 GiB RAM); this is an internal verified TreeDB milestone run, not an official ClickBench leaderboard submission yet.
- TreeDB runs in \`-engine hybrid -hybrid-columns auto\` HTAP mode storing all 105 columns in the durable row store (\`35 GiB\` \`value_vlog\`) alongside 25 hot columnar sidecars (\`16 GiB\` \`column_assets\`, \`51.98 GiB\` post-load / \`63.95 GiB\` post-compaction WAL-excluded), rather than a pure-columnar-only engine.
- High-cardinality full-table group-by queries like \`Q32\` (\`67.41 s\` best, \`~91.7 GiB\` peak RSS for 100M unique \`(WatchID, ClientIP)\` groups) and \`Q18\` (\`48.89 s\` best) remain the main optimization targets for pure-columnar parity (\`c6a.4xlarge\` 32 GiB RAM submission will require disk-spilling hash aggregation and full-columnar mode).
- \`Q23\` and \`Q32\` were verified in the final \`v5\` pass on the exact same 100M database after adding sorted \`RowLocators\` late-materialization and parallel merge \`releaseMemory()\` (all optimizations merged in \`snissn/gomap#7114\`).
`;

  const docsMd = `# TreeDB & TreeDB for Agents — Documentation

## 1. Install (MCP + Bundled Skills + Client Directives, \`v0.16.0\`)
\`\`\`sh
curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup          # wires MCP + treedb-repo-mcp-search & treedb-agent-memory skills + directives
treedb-repo-mcp setup --emit-templates "$(pwd)"  # optional: emit .cursor/rules/treedb.mdc, CLAUDE.md, AGENTS.md
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync
\`\`\`
\`treedb-repo-mcp setup\` installs the bundled \`treedb-repo-mcp-search\` and \`treedb-agent-memory\` skills into \`~/.claude/skills/\`, \`~/.codex/skills/\`, and \`~/.gemini/skills/\`, writes \`~/.cursor/rules/treedb.mdc\`, and updates client directive files (\`CLAUDE.md\`, \`AGENTS.md\`, \`GEMINI.md\`) without overwriting user-customized skills.

## 2. Multi-Repo Control Plane (\`~/.config/treedb-mcp/repos.toml\`)
\`\`\`sh
treedb-repo-mcp repo add ~/dev/project-a
treedb-repo-mcp repo add ~/dev/project-b --no-github
treedb-repo-mcp repos status
treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml
treedb-repo-mcp daemon --config ~/.config/treedb-mcp/repos.toml --http 127.0.0.1:7337
\`\`\`

## 3. Commit-Pinned Queries (\`ref\`)
Pass \`ref="HEAD"\` (or any commit SHA, branch, or tag) to \`search\`, \`search_code\`, \`phrase_search\`, \`find_symbol\`, \`code_graph\`, or \`get_file_context\`. Zero-cost base fast path when clean base == \`ref\`; in-memory \`git diff-tree\` + \`git cat-file\` overlay otherwise; fail-closed above 500 changed files or 32 MiB.

## 4. Code-Linked Agent Memory & Multi-Agent Coordination
Memory tools: \`memory_pack\`, \`memory_handoff\`, \`memory_retain\`, \`memory_recall\`, \`memory_link\`, \`memory_graph\`, \`memory_consolidate\`, \`memory_invalidate\`. Links notes to \`linked_paths\` / \`linked_symbols\` / \`linked_commit_sha\`, flags \`stale_code_warning: true\` when linked files change, and rejects secrets before persistence. Scope task-specific handoffs with \`namespace="incident:<id>"\` (or \`branch\`) and reserve global \`memory_retain\` for timeless repo invariants.
Coordination tools (in both full \`treedb-repo-mcp\` and standalone \`memory-serve\`): \`agent_activity\` (active sessions, recent \`register_turn\` updates, active/stale leases, unread inbox), \`agent_message\` (\`send\`/\`inbox\`/\`ack\` direct or \`*\` broadcasts), and optional cooperative heartbeat leases via \`agent_lease\` (\`acquire\`/\`heartbeat\`/\`release\`/\`override\`/\`inspect\`/\`list\` with TTL staleness, \`owned_paths\` overlap checks, monotonic \`fence_token\`, and audited overrides that notify the displaced holder).

## 5. Web Dashboard & Memory Explorer (\`/dashboard\`)
Built directly into the \`treedb-repo-mcp\` binary (no separate server to install; available in both multi-repo \`daemon --http\` and standalone \`memory-serve --http\`). Default stdio mode uses a private \`0600\` Unix socket; opt into the embedded Owner Activity Dashboard, Leases & Heartbeats, Agent Messages, and Memory & Drift Explorer via \`treedb-repo-mcp repo add "$(pwd)" --http 127.0.0.1:7337\` (persists \`http_addr\` in \`~/.config/treedb-mcp/repos.toml\` for auto-started daemons; pass \`--no-http\` to clear), \`treedb-repo-mcp memory-serve --http 127.0.0.1:7338\`, or \`treedb-repo-mcp daemon --config ~/.config/treedb-mcp/repos.toml --http 0.0.0.0:7337\` on a trusted LAN/workstation host, then open \`http://<host>:7337/dashboard\` (\`/\` redirects to \`/dashboard\`). Includes \`/api/dashboard\`, \`/api/activity\`, \`/api/leases\`, \`/api/leases/override\`, \`/api/leases/release\`, \`/api/messages\`, \`/api/messages/ack\`, \`/api/memories*\`, \`/api/turns\`, \`/api/events\`, and \`/api/repos*\`.

## 6. Pi Extension
\`\`\`sh
treedb-repo-mcp repo add "$(pwd)" && treedb-repo-mcp sync
pi install npm:@snissn/pi-treedb
\`\`\`

## 7. Go Engine Quickstart
Import \`github.com/snissn/gomap/TreeDB\` (standalone \`treedb.dev\` tracked in \`snissn/gomap#5972\`). Profiles: \`ProfileCommandWALDurable\`, \`ProfileCommandWALRelaxed\`, \`ProfileNoWALFast\`.

## 8. Open Knowledge Format (OKF v0.3) Knowledge Bundles (Landed on \`main\`)
Available on \`snissn/treedb-repo-mcp\` \`main@745a9bcc\` (\`#397\`, upcoming in the next tagged release after \`v0.18.0\`):
- Auto-detects OKF v0.3 bundles (\`index.md\`, \`log.md\`, concepts), strips YAML frontmatter with line-exact chunk offsets, indexes OKF §6.4 links into \`doc_edges\`, and evaluates trust tiers (\`attested\` / \`verified\` / \`unverified\`) and presence-aware freshness (\`stale_after\`).
- Collision-free inline search qualifiers on \`search\` / \`search_code\` (zero new top-level tools): \`okf:type=\`, \`okf:tag=\`, \`okf:trust=\`, \`okf:status=\` (default excludes deprecated; pass \`okf:status=any\` to include), \`okf:fresh\`, and \`okf:bundle=\` (\`okf:bundle=.\` for root-level bundles), with commit-overlay parity.
- Zero-FS bundle inventory, conformance, trust/freshness breakdown, and superseded concept maps via \`doc_graph(mode="okf")\` (\`+11 B\` schema delta, keeping \`--profile=docs\` at \`4,500 B\`).

\`\`\`sh
# Index a local OKF v0.3 bundle folder (built from snissn/treedb-repo-mcp main):
treedb-repo-mcp sync --dir /path/to/okf-bundle --data-dir ~/.local/share/treedb-okf
treedb-repo-mcp mcp --dir /path/to/okf-bundle --data-dir ~/.local/share/treedb-okf --profile=docs

# Example MCP search queries (zero extra schema params):
#   search(query="okf:type=Metric okf:fresh revenue")
#   search(query="okf:trust=attested okf:bundle=.")
#   doc_graph(mode="okf", path=".")
\`\`\`

## 9. First-Class Parquet Ingest, Unified \`AutoCodec\` & Native \`ColumnSplit\` (\`T3CS\`) (Landed on \`snissn/gomap\` \`main\`)
Pure-Go (\`CGO_ENABLED=0\`) parallel Parquet ingestion across embedded collections, SQL \`COPY\`, and immutable S3/object-store split sets (\`snissn/gomap#7049\` + \`#7230\` deep optimization wave \`cdebb31af967\`: \`#7248\`, \`#7245\`, \`#7243\`, \`#7247\`, \`#7265\`, \`#7282\`):
- **Parallel local Parquet ingest (\`Collection.IngestFiles\` & SQL \`COPY FROM '*.parquet'\`):** Row-group-parallel ingestion with direct columnar page reads, leaf-level column projection (\`ParquetColumns\`), automatic \`.parquet\` glob detection, explicit SQL column lists, and \`ON_ERROR ignore\`. Arena-backed parallel \`TD1D\` pre-encoding on durable \`ENGINE = row\` delivers **\`1.33M rows/s\`** median (**\`1.40M rows/s\`** peak, \`-95.3%\` allocs, \`6.43 MB\` vs. \`10.99 MB\` Parquet = **42% smaller**); direct declared-column prebuild on \`ENGINE = column\` cuts heap allocs \`-96.2% to -98.9%\`; mixed 11-col OTel runs **\`266k–322k rows/s\`** at **\`14.71 MB\`** WAL-excluded vs. **\`24.07 MB\`** Parquet (**39% smaller than Parquet**, \`host111\`).
- **Shared \`AutoCodec\` & zero-map primitives:** \`collections.EncodeAutoBlock\` / \`DecodeAutoBlock\` (\`AutoBlockCodecRaw\`, \`AutoBlockCodecMinLZ\`, \`AutoBlockCodecZSTD\`; profiles \`AutoCodecSpeed\` **\`5.14M rows/s\`** / \`6.11x\` / \`-99.8%\` allocs, \`AutoCodecBalanced\` **\`3.24M rows/s\`** / \`6.53x\`, \`AutoCodecDensity\` **\`2.72M rows/s\`** / \`6.58x\` on \`host111\` Ryzen 7 9700X); \`AppendStringMapPairs\` **\`9.59M rows/s\`** (\`-99.9%\` allocs), \`TextV3Writer.AddDocument\` **\`1.67M docs/s\`** (\`2.48x\`, \`-96.9%\` allocs).
- **O(R) Streaming \`objstore.BuildSplitSetFromParquet\` (\`ColumnSplit\` \`T3CS\`):** Single-pass bounded-RAM streaming builder with flat arenas and parallel straddling-unit split finishing producing \`cols.tcs\`, optional cold \`extra.tcs\`, and optional \`text_v3.tca\` with delta+zigzag \`int64\` zone maps & bucketed RLE (\`GroupByCountRLE\`/\`GroupByCountRLEPair\`), sorted dictionaries with partition ranges, automatic lower-hex nibble packing (\`TraceId\`/\`SpanId\`), key-interned \`StringMap\`, per-block Castagnoli CRC32C payload integrity, single-Range-GET footer + coalesced parallel prefetch, and atomic \`splitset.json\` publish at **\`864k rows/s\`** median (**\`894k rows/s\`** peak, \`1.64x\` faster, \`-93.8%\` allocs on 100k streaming 16-col OTel + \`TextV3\`) and **\`3.20–3.26 s\`** on real 1M OTel Parquet (\`1.39x\` faster, \`host111\`).

\`\`\`go
// 1. Embedded collection parallel Parquet ingest
res, err := col.IngestFiles(ctx, []string{"data/*.parquet"}, collections.IngestFilesOptions{
	Format:         collections.IngestFilesFormatParquet,
	ParquetColumns: []string{"_id", "ts", "service", "body"},
})

// 2. O(R) bounded-RAM object-store ColumnSplit (T3CS) + TextV3 split-set builder
manifest, err := objstore.BuildSplitSetFromParquet(ctx, backend, "otel_logs", []string{"data/*.parquet"}, objstore.ParquetSplitBuildOptions{
	NumSplits: 64,
	WithinSplitSortKeys: []objstore.ParquetSplitSortKey{
		{Column: "Timestamp", BucketDiv: 60e9},
		{Column: "ServiceName"},
		{Column: "Timestamp"},
	},
	TimestampColumn:    "Timestamp",
	TimestampBucketDiv: 60e9,
	PartitionColumn:    "ServiceName",
	TextIndexColumn:    "Body",
	ColdColumns:        []string{"LogAttributes", "ResourceAttributes"},
})
\`\`\`

\`\`\`sql
-- 3. SQL COPY directly from Parquet globs (supports column lists and ON_ERROR ignore)
COPY logs FROM '/data/otel/*.parquet' WITH (FORMAT parquet);
COPY logs (_id, ts, service, body) FROM '/data/otel/*.parquet' WITH (FORMAT parquet, ON_ERROR ignore);
\`\`\`
`;

  const llmsFull = [
    "# TreeDB & TreeDB for Agents — Complete Machine Reference (llms-full.txt)",
    "",
    "Canonical site: https://treedb.dev · Agentic page: https://treedb.dev/agents · Concise index: https://treedb.dev/llms.txt",
    "All pages also support `Accept: text/markdown` content negotiation and direct `.md` URLs (`/index.md`, `/agents.md`, `/use-cases.md`, `/engine.md`, `/object-storage.md`, `/analytics.md`, `/benchmarks.md`, `/clickbench.md`, `/docs.md`).",
    "",
    "> **Pre-Alpha Developer Preview:** TreeDB is in Pre-Alpha Developer Preview — APIs & on-disk formats may evolve. Test it out & share feedback on GitHub: https://github.com/snissn/gomap",
    "",
    "---",
    "",
    agentsMd.trim(),
    "",
    "---",
    "",
    useCasesMd.trim(),
    "",
    "---",
    "",
    engineMd.trim(),
    "",
    "---",
    "",
    objectStorageMd.trim(),
    "",
    "---",
    "",
    analyticsMd.trim(),
    "",
    "---",
    "",
    benchmarksMd.trim(),
    "",
    "---",
    "",
    clickbenchMd.trim(),
    "",
    "---",
    "",
    docsMd.trim(),
    "",
  ].join("\n");

  const palletteMd = `# TreeDB Color Palette & Component Kit

> **Pre-Alpha Developer Preview:** TreeDB is in Pre-Alpha Developer Preview — APIs & on-disk formats may evolve. Test it out & share feedback on GitHub: https://github.com/snissn/gomap

## OKLCH Color Theory System

- **Canvas & Surfaces (Warm Ivory · OKLCH 107°):** Light \`#f7f7ea\` / \`#e8e8c2\` / \`#ffffff\` · Dark \`#111310\` / \`#1b1e19\` / \`#171a15\`
- **Primary Green (Botanical Leaf · OKLCH 143°):** Light \`#2d9e2c\` / hover \`#35b434\` / soft \`#d6f1d4\` / tint \`#eef8ed\` · Dark \`#35b434\` / hover \`#43c942\` / soft \`#1a2b19\` / tint \`#172216\`
- **Secondary Blue (Sky Cerulean · OKLCH 245°):** Light \`#0b75b8\` / hover \`#008ee0\` / soft \`#c8eaff\` / tint \`#edf7fd\` · Dark \`#3cb4ff\` / hover \`#6ec9ff\` / soft \`#152b3a\` / tint \`#142029\`
- **Warm / Semantic Red (Warm Crimson · OKLCH 27°):** Light \`#c32f2c\` / hover \`#d94139\` / soft \`#ffdcd6\` / tint \`#fcebe8\` · Dark \`#f36358\` / hover \`#f78177\` / soft \`#321c1a\` / tint \`#261918\`

Interactive specimen with live Blue Secondary presets and all site components: https://treedb.dev/pallette
`;

  return [
    ["index.md", indexMd],
    ["agents.md", agentsMd],
    ["use-cases.md", useCasesMd],
    ["engine.md", engineMd],
    ["object-storage.md", objectStorageMd],
    ["analytics.md", analyticsMd],
    ["benchmarks.md", benchmarksMd],
    ["clickbench.md", clickbenchMd],
    ["docs.md", docsMd],
    ["pallette.md", palletteMd],
    ["llms-full.txt", llmsFull],
  ];
}

function main() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });
  copyRecursive(PUBLIC_DIR, DIST_DIR);

  const paletteHtml = buildPalettePage();
  const htmlPages = [
    ["index.html", buildHomePage()],
    ["agents/index.html", buildAgentsPage()],
    ["use-cases/index.html", buildUseCasesPage()],
    ["engine/index.html", buildEnginePage()],
    ["object-storage/index.html", buildObjectStoragePage()],
    ["analytics/index.html", buildAnalyticsPage()],
    ["benchmarks/index.html", buildBenchmarksPage()],
    ["clickbench/index.html", buildClickBenchPage()],
    ["docs/index.html", buildDocsPage()],
    ["pallette/index.html", paletteHtml],
    ["palette/index.html", paletteHtml],
    ["404.html", buildNotFoundPage()],
  ];

  for (const [relPath, html] of htmlPages) {
    const outPath = path.join(DIST_DIR, relPath);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, "utf-8");
  }

  const machineDocs = buildMarkdownPages();
  for (const [relPath, content] of machineDocs) {
    const outPath = path.join(DIST_DIR, relPath);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, content, "utf-8");
  }

  console.log(
    `Built ${htmlPages.length} HTML pages + ${machineDocs.length} Markdown/LLM docs + static assets into ${DIST_DIR}`,
  );
}

main();
