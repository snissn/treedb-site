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

function btreeIcon(size = 28) {
  const disk3 = (cx, y0, rx, ry, h, gap) => {
    const x1 = cx - rx;
    const x2 = cx + rx;
    const p = (y) =>
      `<path d="M${x1} ${y}V${y + h}A${rx} ${ry} 0 0 0 ${x2} ${y + h}V${y}A${rx} ${ry} 0 0 1 ${x1} ${y}Z" class="mk-leaf"/>`;
    return `<ellipse cx="${cx}" cy="${y0}" rx="${rx}" ry="${ry}" class="mk-leaf"/>${p(y0 + gap)}${p(y0 + h + gap * 2)}`;
  };
  return (
    `<svg class="brand-icon" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">` +
    `<path d="M14 53C18.5 56 24.8 57.2 32 57.2C39.2 57.2 45.5 56 50 53" class="mk-trunk" stroke-width="4.4" stroke-linecap="round"/>` +
    `<path d="M19 59C22.6 60.8 27 61.5 32 61.5C37 61.5 41.4 60.8 45 59" class="mk-branch" stroke-width="3.2" stroke-linecap="round"/>` +
    `<path d="M32 53V22" class="mk-trunk" stroke-width="4.4" stroke-linecap="round"/>` +
    `<path d="M32 44C32 37.5 15.5 39 14.5 34" class="mk-branch" stroke-width="3.8" stroke-linecap="round"/>` +
    `<path d="M32 44C32 37.5 48.5 39 49.5 34" class="mk-branch" stroke-width="3.8" stroke-linecap="round"/>` +
    disk3(32, 8, 12.8, 3.0, 3.7, 2.2) +
    disk3(14.5, 22.5, 10.6, 2.5, 3.3, 2.0) +
    disk3(49.5, 22.5, 10.6, 2.5, 3.3, 2.0) +
    `</svg>`
  );
}

function renderClientWorkbench(prefix = "home") {
  const id = (name) => `${prefix}-${name}`;
  return `
        <div class="workbench" data-workbench>
          <div class="workbench-tabs">
            <div class="tab-list" role="tablist" aria-label="Coding agent setup">
              <button class="tab-btn" role="tab" aria-selected="true" aria-controls="${id("claude")}" id="${id("tab-claude")}">Claude Code</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="${id("codex")}" id="${id("tab-codex")}">Codex</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="${id("cursor")}" id="${id("tab-cursor")}">Cursor</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="${id("pi")}" id="${id("tab-pi")}">Pi</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="${id("agy")}" id="${id("tab-agy")}">Antigravity</button>
            </div>
            <button class="copy-btn" type="button" data-copy-active>Copy</button>
          </div>

          <div class="tab-panel is-active" id="${id("claude")}" role="tabpanel" aria-labelledby="${id("tab-claude")}">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup --client claude   # installs MCP + skills + directive
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync</code></pre>
          </div>

          <div class="tab-panel" id="${id("codex")}" role="tabpanel" aria-labelledby="${id("tab-codex")}">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup --client codex    # installs MCP + skills + directive
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync</code></pre>
          </div>

          <div class="tab-panel" id="${id("cursor")}" role="tabpanel" aria-labelledby="${id("tab-cursor")}">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup --client cursor   # installs MCP + .cursor/rules/treedb.mdc
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync</code></pre>
          </div>

          <div class="tab-panel" id="${id("pi")}" role="tabpanel" aria-labelledby="${id("tab-pi")}">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync
pi install npm:@snissn/pi-treedb
# Inside Pi, check session latency and branch drift:
/treedb-stats</code></pre>
          </div>

          <div class="tab-panel" id="${id("agy")}" role="tabpanel" aria-labelledby="${id("tab-agy")}">
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup --client antigravity   # installs MCP + skills + directive
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync</code></pre>
          </div>
        </div>`;
}

function renderShell({ title, description, canonicalPath, markdownPath, currentNav, jsonLd, bodyHtml }) {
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
  <link rel="stylesheet" href="/styles.css">${ldTag}
</head>
<body>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand-mark" href="/">
        ${btreeIcon(28)}
        <span>TreeDB</span>
      </a>
      <nav class="site-nav" aria-label="Primary">
        ${navLink("/agents", "Agents", "agents")}
        ${navLink("/engine", "Engine", "engine")}
        ${navLink("/analytics", "Analytics", "analytics")}
        ${navLink("/benchmarks", "Benchmarks", "benchmarks")}
        ${navLink("/docs", "Docs", "docs")}
        <a class="nav-ext" href="${ghHref}" target="_blank" rel="noopener">GitHub ↗</a>
      </nav>
    </div>
  </header>

  <main>
${bodyHtml}
  </main>

  <footer class="site-footer">
    <div>TreeDB · MIT Licensed · Compressed B+Tree Storage &amp; Local Agent Indexing</div>
    <div class="footer-links">
      <a href="/agents">Agents</a>
      <a href="/engine">Engine</a>
      <a href="/analytics">Analytics</a>
      <a href="/benchmarks">Benchmarks</a>
      <a href="/docs">Docs</a>
      <a href="/llms.txt">llms.txt</a>
      <a href="/llms-full.txt">llms-full.txt</a>
      <a href="/install.sh">install.sh</a>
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
  const ruleClass = onBand ? "eval-rule" : "eval-rule eval-rule--sage";
  const deterministicRow = includeDeterministicRow
    ? `
            <tr>
              <td><strong>Deterministic Search Payload A/B (<code>N=15</code>, <code>cmd/token-diet-bench</code>)</strong></td>
              <td class="num">8 / 15 hit@1 · 279,081 est. tok</td>
              <td class="num"><strong>14 / 15 hit@1</strong> · 15 / 15 <code>drift=false</code></td>
              <td><strong>+6 hit@1</strong> and <strong>14.5× smaller context payloads (-93.1%)</strong> (19,228 vs. 279,081 est. tokens) vs. <code>git grep</code> + top-3 <code>read_file</code>.</td>
            </tr>`
    : "";

  return `
      <div class="eval-story">
        <article class="eval-block">
          <div class="eval-q">
            <span class="eval-num">01</span>
            <h3>Is using TreeDB the right way consistently better than not using it?</h3>
          </div>
          <p class="eval-lead"><strong>Yes.</strong> Across every live suite we ran, using TreeDB beat (or tied) Vanilla grep/read with almost zero regressions. Across all <strong>51 Gemini benchmark instances</strong> (23 + 20 + 8), the best TreeDB setup converted <strong>16 Vanilla failures into successes</strong> against only <strong>2 regressions total</strong> (<strong>8:1 win-to-loss ratio</strong>) — and <strong>0 regressions across all 28 SWE-bench and Token-Diet v2 tasks</strong>.</p>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Suite</th>
                  <th class="num">Vanilla (No TreeDB)</th>
                  <th class="num">TreeDB ("Right Way")</th>
                  <th>Per-Instance Fail → Pass vs. Pass → Fail</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>ORCA-Bench</strong> (<code>N=23</code> SRE incidents)</td>
                  <td class="num">12 / 23 (52.2%)</td>
                  <td class="num"><strong>20 / 23 (87.0%)</strong><br />MCP + Search Skill</td>
                  <td><strong>10 failures → success</strong> vs. 2 regressions (<strong>8/8 = 100% on Hard</strong>; <strong>0 hallucinations</strong> vs. 4 on Vanilla)</td>
                </tr>
                <tr>
                  <td><strong>SWE-bench Verified</strong> (<code>N=20</code> GitHub issues)</td>
                  <td class="num">10 / 20 (50.0%)</td>
                  <td class="num"><strong>15 / 20 (75.0%)</strong><br />MCP + Skill + Scoped Handoff</td>
                  <td><strong>5 failures → success</strong> vs. <strong>0 regressions</strong> (strictly better on every single issue)</td>
                </tr>
                <tr>
                  <td><strong>Token-Diet v2</strong> (<code>N=8</code> multi-hop repo tasks, Gemini)</td>
                  <td class="num">6 / 8 (75.0%)</td>
                  <td class="num"><strong>7 / 8 (87.5%)</strong><br />MCP + Skill &amp; Scoped Handoff</td>
                  <td><strong>1 failure → success</strong> vs. <strong>0 regressions</strong></td>
                </tr>
                <tr>
                  <td><strong>Token-Diet v2</strong> (<code>N=4</code>, Claude Code CLI)</td>
                  <td class="num">2 / 4 (50.0%)</td>
                  <td class="num">2 / 4 (50.0%)</td>
                  <td>0 conversions, <strong>0 regressions</strong> (tie on tiny 4-task sample; ~14k schema overhead on short lookups)</td>
                </tr>${deterministicRow}
              </tbody>
            </table>
          </div>
        </article>

        <article class="eval-block">
          <div class="eval-q">
            <span class="eval-num">02</span>
            <h3>Is there a single clearly best way to configure TreeDB?</h3>
          </div>
          <p class="eval-lead"><strong>Yes.</strong> <strong>TreeDB MCP + Search Skill</strong> is the core winner, and adding <strong>Task-Scoped Handoff Memory</strong> is strictly better whenever exploration is heavy enough to bloat context.</p>

          <div class="eval-grid-2">
            <div class="${cardSurface}">
              <div class="eval-card-label">Short / Medium Turn Budgets · ORCA-Bench (12 turns)</div>
              <h4>TreeDB MCP + Search Skill ranks #1 (87.0%)</h4>
              <p>Pairing the MCP tools with the built-in Search Skill reached <strong>87.0%</strong> (20/23), ahead of the scoped-handoff harness arm (73.9%) only because that harness forced an artificial context reset at turn 6 even when context was not full yet.</p>
            </div>
            <div class="${cardSurface} eval-card--accent">
              <div class="eval-card-label">Large Codebases / Heavy Exploration · SWE-bench (5 Repos)</div>
              <h4>Adding Task-Scoped Handoff Memory ranks #1 (75.0%)</h4>
              <p>Across five multi-thousand-file repositories, <strong>TreeDB MCP + Search Skill + Scoped Handoff</strong> jumped to <strong>75.0%</strong> (15/20) — well ahead of MCP + Skill alone (60.0%) and Vanilla (50.0%), with <strong>0 regressions</strong>.</p>
            </div>
          </div>

          <div class="${ruleClass}">
            <strong>Real-world rule:</strong> Always run <strong>TreeDB MCP + Search Skill</strong> (installed automatically by <code>treedb-repo-mcp setup</code>), and trigger <code>memory_handoff</code> → <code>memory_pack</code> (scoped to the issue or incident, e.g. <code>namespace="incident:&lt;id&gt;"</code>) when compacting context or handing off to a subagent — never on an arbitrary turn timer.
          </div>
        </article>

        <article class="eval-block">
          <div class="eval-q">
            <span class="eval-num">03</span>
            <h3>When TreeDB used more raw tokens, did they actually convert failures into successes?</h3>
          </div>
          <p class="eval-lead"><strong>100% yes.</strong> Cheap failed runs are the entire reason Vanilla can look "cheaper" on raw token averages — once you measure <strong>tokens spent per successful solve</strong>, TreeDB is decisively cheaper.</p>

          <div class="eval-grid-2">
            <div class="${cardSurface}">
              <div class="eval-card-label">Why Vanilla Looked "Cheaper" on ORCA (31.3k vs. 76.0k)</div>
              <h4>Empty grep loops burn fewer tokens — and fail all 10 tasks</h4>
              <p>On the 10 ORCA incidents TreeDB converted from failure to success, Vanilla ran <code>git grep</code>, got <code>No matches found</code> (16 bytes of empty output), spun in circles burning <strong>31,275 tokens for nothing</strong>, and failed all 10.</p>
              <p>TreeDB actually found the cross-service symbols, call graphs, and passages (<strong>76,029 tokens</strong>) and solved all 10 — posting a <strong>20/22 (90.9%) solve rate</strong> whenever TreeDB used more tokens than Vanilla.</p>
            </div>
            <div class="${cardSurface} eval-card--accent">
              <div class="eval-card-label">What Actually Matters · Total Tokens / Solved Tasks</div>
              <h4>-27.3% cheaper per solve on SWE-bench · -15.4% on Token-Diet v2</h4>
              <p><strong>SWE-bench Verified (N=20):</strong> Vanilla burned <strong>107,524 tokens per solved issue</strong> (10 failed runs were dead weight) vs. TreeDB at <strong>78,184 tokens per solved issue</strong> (<strong>-27.3%</strong>). On the 10 issues both solved, token spend was virtually identical (53.3k vs. 53.9k).</p>
              <p><strong>Token-Diet v2 (N=8):</strong> Vanilla burned <strong>84,280 tokens per solve</strong> vs. TreeDB at <strong>71,331–71,522 tokens per solve</strong> (<strong>-15.4%</strong>). On the 6 tasks both solved, TreeDB + Skill used <strong>fewer tokens</strong> (56.8k vs. 60.4k), <strong>fewer turns</strong> (8.3 vs. 10.2), and <strong>less wall-clock time</strong> (18.7 s vs. 22.4 s).</p>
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
        <p class="statement-band-lead">The compressed copy-on-write B+Tree TreeDB engine has insane performance for your values, documents, indexes, and vectors. <a href="/benchmarks">Check out our benchmarks</a>.</p>
      </div>
    </div>

    <section class="section" id="mcp-agents">
      <div class="home-mcp-intro">
        <h2 class="section-title">Start with TreeDB-powered Code Search and Memory for your agents.</h2>
        <p>On SWE-bench Verified, TreeDB lifts pass rate from <strong>10/20 to 15/20</strong> with <strong>-27.3% fewer tokens per solved issue</strong> (78.2k vs. 107.5k). On ORCA-Bench SRE incidents, root-cause accuracy jumps from <strong>52% to 87%</strong> with <strong>0 hallucinations</strong>.</p>
        <p>Install the TreeDB Skill and MCP Server to index your repos locally and keep persistent, git-checked memory across tasks — for Claude Code, Codex, Cursor, Pi, and Antigravity, without sending code to the cloud.</p>
        <p>TreeDB automatically stays synchronized with GitHub code, issues, and pull requests. Compared to self-hosted alternatives, TreeDB uses the lowest RAM and disk, is the only engine that indexes the Linux kernel inside 4 GiB RAM, and delivers sub-millisecond warm queries.</p>
      </div>

      <div class="home-install-box">
        <div>
          <div class="home-install-label">Install locally</div>
          <div class="cmd-bar cmd-bar--compact">
            <code><span class="cmd-prompt">$</span>${INSTALL_CMD}</code>
            <button class="copy-btn" type="button" data-copy-text="${INSTALL_CMD}">Copy</button>
          </div>
        </div>
        <div>
          <div class="home-install-label">Install Prompt</div>
          <div class="cmd-bar cmd-bar--compact cmd-bar--prompt">
            <code>${AGENT_PROMPT}</code>
            <button class="copy-btn" type="button" data-copy-text="${AGENT_PROMPT}">Copy prompt</button>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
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
          <p>All 5-way coding agent, ORCA &amp; SWE-bench, 4 GiB survival, ClickHouse, MongoDB 9, SQLite, and vector results.</p>
          <a class="link-action" href="/benchmarks">Explore /benchmarks →</a>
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
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-grid">
          <div class="hero-column">
            <span class="hero-eyebrow">TreeDB for Agents · Local MCP Server &amp; CLI</span>
            <h1 class="hero-title">Local code search, call graphs, and memory that beat raw grep.</h1>
            <p class="hero-lead">Give Claude Code, Codex, Cursor, Pi, and Antigravity commit-exact search, AST callers, and git-checked memory in one static binary — converting failed grep loops into verified solves with lower token cost per win.</p>

            <div class="cmd-bar">
              <code><span class="cmd-prompt">$</span>${INSTALL_CMD}</code>
              <button class="copy-btn" type="button" data-copy-text="${INSTALL_CMD}">Copy</button>
            </div>

            <div class="cmd-bar cmd-bar--prompt">
              <code>${AGENT_PROMPT}</code>
              <button class="copy-btn" type="button" data-copy-text="${AGENT_PROMPT}">Copy prompt</button>
            </div>

            <div class="hero-actions">
              <a class="link-action" href="#agent-results">See Per-Instance Benchmarks ↓</a>
              <a class="link-action" href="#right-way-skill">Copy the Search Skill ↓</a>
              <a class="link-action" href="/docs">CLI &amp; MCP Docs</a>
              <a class="link-action" href="/llms.txt">llms.txt</a>
            </div>
          </div>

          <div>
            ${renderClientWorkbench("agents")}
            <p class="note-line">Static <code>CGO_ENABLED=0</code> binary for macOS &amp; Linux (arm64 / amd64). Zero cloud uploads and zero GPU required out of the box.</p>
          </div>
        </div>

        <div class="trust-strip">
          <div class="trust-item">
            <strong>100% local &amp; MIT</strong>
            <span>Runs on your machine; source code never leaves your laptop and no API key is required.</span>
          </div>
          <div class="trust-item">
            <strong>Never stale <code>main</code></strong>
            <span><code>ref="HEAD"</code> overlays your current git diff in memory and proves <code>drift: false</code>.</span>
          </div>
          <div class="trust-item">
            <strong>~92–179 MiB steady RAM</strong>
            <span>Only engine of 5 to index Kubernetes (32k) &amp; Linux (97k) inside a 4 GiB no-swap cap.</span>
          </div>
          <div class="trust-item">
            <strong>Secret-safe memory</strong>
            <span>Blocks API keys before writing and flags <code>[STALE CODE]</code> when linked files change.</span>
          </div>
        </div>
      </div>
    </section>

    <div class="section-band" id="agent-results">
      <section class="section section--tight">
        <div class="section-head" style="margin-bottom:0.5rem;">
          <span class="eyebrow">Proof First · What the Agent Benchmarks Actually Show</span>
          <h2 class="section-title">Vanilla (no TreeDB) vs. using TreeDB the right way — per instance.</h2>
          <p class="section-sub">Before you add another MCP server to your agent loop, here is what real LLM-in-the-loop evaluations (<code>gemini-3-flash-preview</code>, <code>temperature=0</code>, exact API token accounting) showed when we stripped out raw-average noise and checked every task head-to-head.</p>
        </div>

        ${renderAgentBenchmarkStory({ onBand: true })}

        <p class="note-line" style="margin-top:1.75rem;">Want the 5-way infrastructure table (vs. CodeGraph, CodeDB, XERJ, and <code>codebase-memory-mcp</code>) plus 4 GiB / 24 GiB survival numbers? <a class="link-action" href="/benchmarks#agent-suites">Inspect full benchmark tables &amp; caveats →</a></p>
      </section>
    </div>

    <section class="section" id="agent-trace">
      <div class="section-head" style="margin-bottom:0.5rem;">
        <span class="eyebrow">Inside One Real Agent Loop</span>
        <h2 class="section-title">What your agent actually sends and gets back.</h2>
        <p class="section-sub">Most MCP benchmarks hide what happens inside the context window. Here is why a vanilla grep/read agent fails cross-file bugs while TreeDB MCP + Search Skill stays compact and exact.</p>
      </div>

      <div class="trace-grid">
        <div class="trace-card">
          <div class="trace-head">
            <span>Without TreeDB (Vanilla grep + read_file)</span>
            <span class="trace-tag">Context bloat · Blind hops</span>
          </div>
          <div class="trace-body">
<pre><code>Turn 1: git grep "WriteTimeout"
  → No matches found (16 bytes)

Turn 2: git grep "timeout"
  → 412 noisy matches across tests &amp; vendor

Turn 3–5: read_file(server.go), read_file(pool.go), read_file(config.go)
  → Dumps 2,400+ lines into prompt (~30k tokens)
  → Misses cross-service caller on current branch
  → Hallucinates file path or runs out of turns</code></pre>
          </div>
          <div class="trace-foot"><strong>Result:</strong> Looks "cheap" on raw averages when greps return empty — until you count the failed runs you have to redo.</div>
        </div>

        <div class="trace-card trace-card--good">
          <div class="trace-head">
            <span>With TreeDB MCP + Search Skill</span>
            <span class="trace-tag">Commit-exact · Bounded payloads</span>
          </div>
          <div class="trace-body">
<pre><code>Turn 1: find_symbol(query="HandleTimeout", defs_only=true, include_body=true, ref="HEAD")
  → Exact symbol body + file:line (drift: false, 0.48 ms)

Turn 2: code_graph(op="callers", symbol="HandleTimeout", ref="HEAD")
  → Bounded caller list across services (0.40 ms)

Turn 3 (if compacting): memory_handoff(namespace="incident:412", linked_paths=[...])
  → Next turn / subagent calls memory_pack → verified context + [STALE CODE] check</code></pre>
          </div>
          <div class="trace-foot"><strong>Result:</strong> 14.5× smaller search payloads (-93.1%), 0 path hallucinations on ORCA, and -27.3% fewer tokens per solved SWE-bench issue.</div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <span class="eyebrow">Under the Hood for Agents</span>
        <h2 class="section-title">Three everyday agent problems solved in one local process.</h2>
        <p class="section-sub">Instead of gluing together grep, an in-memory graph daemon that OOMs on monorepos, and stale Markdown notes, TreeDB puts all three on one compressed index tied directly to git.</p>
      </div>

      <div class="pillar-list">
        <article class="pillar">
          <div class="pillar-head">
            <span class="pillar-num">01</span>
            <h3>Code search that always matches your current branch</h3>
          </div>
          <p class="pillar-summary">Pass <code>ref="HEAD"</code> (or any commit SHA, branch, or tag). If the index already matches that commit, queries hit TreeDB directly. If you are commits ahead on a feature branch, TreeDB computes the git diff and overlays only the changed files in memory — refusing to return stale symbols.</p>
          <div class="compare-pair">
            <div class="compare-box">
              <div class="compare-label">Without TreeDB</div>
              <p>Your agent runs five grep commands, pulls three entire files into context (tens of thousands of tokens), or queries a background index still sitting on <code>main</code>.</p>
            </div>
            <div class="compare-box compare-box--after">
              <div class="compare-label">With TreeDB</div>
              <p>One ranked passage or AST symbol definition comes back in milliseconds, verified against your exact commit (<code>drift: false</code>), cutting search payloads by 14.5×.</p>
            </div>
          </div>
        </article>

        <article class="pillar">
          <div class="pillar-head">
            <span class="pillar-num">02</span>
            <h3>Call graphs and blast radius that do not crash your laptop</h3>
          </div>
          <p class="pillar-summary">Ask who calls a function, what breaks if you change a signature, or how execution reaches from A to B across Go, C, C++, Rust, Python, TypeScript, JavaScript, and Java. Adjacency lists live compressed inside TreeDB instead of holding the whole repo uncompressed in RAM.</p>
          <div class="compare-pair">
            <div class="compare-box">
              <div class="compare-label">Without TreeDB</div>
              <p>In-memory graph tools eat 4–16 GiB of RAM and get OOM-killed on big monorepos, or dump megabytes of raw call JSON back into your agent window.</p>
            </div>
            <div class="compare-box compare-box--after">
              <div class="compare-label">With TreeDB</div>
              <p>Bounded callers, impact, and call-path lookups answer in under a millisecond. TreeDB was the only engine in our 5-way test (vs. CodeGraph, CodeDB, XERJ, and <code>codebase-memory-mcp</code>) to survive indexing both Kubernetes (32k files) and the Linux kernel (97k files) inside a strict 4 GiB no-swap cap.</p>
            </div>
          </div>
        </article>

        <article class="pillar">
          <div class="pillar-head">
            <span class="pillar-num">03</span>
            <h3>Memory that warns you when linked code moves</h3>
          </div>
          <p class="pillar-summary">Store architectural decisions and gotchas repo-wide, scope active debugging or context-compaction handoffs (<code>memory_handoff</code> → <code>memory_pack</code>) to the current issue or branch (<code>namespace="incident:&lt;id&gt;"</code>), and coordinate parallel agents via <code>agent_activity</code>, <code>agent_message</code> (direct or <code>*</code> broadcasts), and optional cooperative heartbeat leases (<code>agent_lease</code> with path-overlap checks and audited overrides). A built-in secret scanner blocks API keys and tokens before anything is saved, and the daemon's embedded <a class="link-action" href="/docs#dashboard">Web Dashboard &amp; Memory Explorer</a> lets you inspect and manage memories, leases, and messages in your browser at <code>http://127.0.0.1:7337/dashboard</code>.</p>
          <div class="compare-pair">
            <div class="compare-box">
              <div class="compare-label">Without TreeDB</div>
              <p>Static <code>AGENTS.md</code> and <code>CLAUDE.md</code> files grow stale after every refactor, wasting prompt tokens on every turn and steering agents toward old code.</p>
            </div>
            <div class="compare-box compare-box--after">
              <div class="compare-label">With TreeDB</div>
              <p>On recall, TreeDB checks linked files against git and attaches a <code>[STALE CODE]</code> warning with the exact paths that changed — zero extra databases to run.</p>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="section section--tight" id="when-to-use">
      <div class="section-head" style="margin-bottom:0.5rem;">
        <span class="eyebrow">Honest Fit · No Hype</span>
        <h2 class="section-title">When TreeDB helps most — and when to just read the file.</h2>
        <p class="section-sub">Adding MCP tools only pays off when your agent knows when to call them and when to stay local. Our Search Skill teaches your agent this exact split.</p>
      </div>

      <div class="fit-grid">
        <div class="fit-box fit-box--use">
          <h3>Use TreeDB MCP first for</h3>
          <ul>
            <li><strong>Multi-file bug localization &amp; root-cause debugging</strong> — tracing callers, callees, and blast radius across large repos or microservices.</li>
            <li><strong>Feature branches &amp; PR context</strong> — querying exact symbols at <code>ref="HEAD"</code> and searching past GitHub issues/PRs with bot noise stripped out.</li>
            <li><strong>Long sessions &amp; subagent handoffs</strong> — saving issue-scoped checkpoints (<code>memory_handoff</code> → <code>memory_pack</code>) when compacting context.</li>
            <li><strong>Large monorepos on normal laptops</strong> — where in-memory graph indexers OOM or burn gigabytes of RAM.</li>
          </ul>
        </div>
        <div class="fit-box">
          <h3>Skip MCP and read directly for</h3>
          <ul>
            <li><strong>Uncommitted local edits</strong> — files you just modified in your working tree that have not been committed yet.</li>
            <li><strong>A single file already open for editing</strong> — when you already know the exact path and line range, a direct local read is faster and zero-overhead.</li>
            <li><strong>Tiny 1-turn lookups in tiny repos</strong> — where loading ~22 MCP tool schemas adds ~14k cached system-prompt tokens without saving multiple turns (as seen in our <code>N=4</code> Claude Code CLI tie).</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="section" id="right-way-skill">
      <div class="split">
        <div>
          <div class="eyebrow">How to Get the Benchmark Results</div>
          <h2 class="section-title" style="margin-top:0.5rem;">Install the MCP server — and give your agent the 8-line Search Skill.</h2>
          <p class="section-sub" style="margin-top:0.9rem;">Our 5-arm ablation showed that exposing raw MCP tools without routing instructions leaves most of the gains on the table. Pairing <code>treedb-repo-mcp setup</code> with the short directive on the right (or pointing your agent at <code>treedb.dev/llms.txt</code>) is the exact "right way" configuration that produced the 8:1 win ratio.</p>
          <p class="section-sub" style="margin-top:0.85rem;">One background daemon serves all your local repos and mounts accessible GitHub repos on demand (unused unpinned repos clean up after 14 days). Need shell-script speed? Build the optional zero-dependency C99 <code>treedb-cli</code> shim (1.5 MiB client RSS, ~1–4 ms warm queries).</p>
          <div style="margin-top:1.35rem; display:flex; gap:1.25rem; flex-wrap:wrap;">
            <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp" target="_blank" rel="noopener">snissn/treedb-repo-mcp ↗</a>
            <a class="link-action" href="https://www.npmjs.com/package/@snissn/pi-treedb" target="_blank" rel="noopener">@snissn/pi-treedb on npm ↗</a>
            <a class="link-action" href="/docs">Read Docs →</a>
          </div>
        </div>

        <div class="code-window">
          <div class="code-head">
            <div class="code-title">The 8-line Search Skill · Add to <code>AGENTS.md</code>, <code>CLAUDE.md</code>, or <code>GEMINI.md</code></div>
            <button class="copy-btn" type="button" data-copy-target="directive-snippet">Copy</button>
          </div>
          <div class="code-body" id="directive-snippet">
<pre><code>## TreeDB MCP Search &amp; Memory
- Use the treedb MCP tools first before running recursive grep/rg or GitHub API pagination.
- Call list_repos first; use find_symbol(defs_only=true, include_body=true) for definitions,
  code_graph for callers/callees/blast_radius/call_path, search_code(response_mode="passage")
  for code and docs, phrase_search for exact strings, and search_github(exclude_bots=true)
  for issues and PRs. Pass ref="HEAD" for commit-exact verification.
- For uncommitted local edits or a single file already open for editing, read the local file directly.
- Use memory_pack at task start, memory_retain (with linked_paths) for timeless repo invariants,
  and scope active issue/incident handoffs (memory_handoff → memory_pack) to the current branch
  or namespace="incident:&lt;id&gt;" when compacting context or handing off to a subagent.</code></pre>
          </div>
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

function buildEnginePage() {
  const bodyHtml = `
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-column" style="max-width:52rem;">
          <span class="hero-eyebrow">Storage Engine · Architecture &amp; Deployment</span>
          <h1 class="hero-title">How TreeDB stays fast without eating your RAM or disk.</h1>
          <p class="hero-lead">Most databases force you to pick between fast writes, fast ordered reads, and small memory footprint. TreeDB combines an LSM-style write front end with one compressed copy-on-write B+Tree so you keep all three in a single Go binary.</p>
          <div class="hero-actions">
            <a class="btn-primary" href="/docs#engine-quickstart">Go Quickstart →</a>
            <a class="link-action" href="/benchmarks#core-engine">Core Engine Benchmarks</a>
            <a class="link-action" href="/analytics">Real-Time JSON Analytics</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <span class="eyebrow">Why a Compressed Copy-on-Write B+Tree</span>
        <h2 class="section-title">TreeDB pairs LSM memtable and WAL best practices with a compressed copy-on-write B+Tree storage engine.</h2>
      </div>

      <div class="lead-prose">
        <p>LSM engines (like RocksDB) absorb write bursts well by appending to a WAL and sorting in a memtable, but they pay for it later: keys get rewritten across multiple SSTable levels during compaction, and reads must merge across overlapping files. Classic mutable B+Trees keep everything in one ordered tree for direct reads, but random updates rewrite whole pages in place and uncompressed secondary indexes quickly outgrow RAM.</p>
        <p>TreeDB keeps the write-buffering front end of an LSM and replaces multi-level SSTables with a single copy-on-write B+Tree. Mutations append to a checksummed Command WAL, batch in an arena memtable, and flush into the tree in sorted passes. Outer leaf pages, secondary indexes, full-text indexes, and HNSW vector graphs are compressed with dictionary ZSTD in a persistent value log — leaving internal routing pages small enough to stay resident in RAM.</p>
      </div>

      <div class="pillar-grid">
        <div class="cap-item">
          <div class="cap-tag">Reads &amp; Writes</div>
          <h3>One ordered tree, lock-free snapshots</h3>
          <p>Writes batch sequentially through the Command WAL and arena memtable, while reads walk a single copy-on-write B+Tree without multi-level SSTable merges or in-place page latches.</p>
        </div>
        <div class="cap-item">
          <div class="cap-tag">Compression</div>
          <h3>Smaller leaves, hotter RAM</h3>
          <p>Dictionary-ZSTD compression shrinks outer leaves, typed documents, secondary indexes, lexical postings, and vector graphs on disk so far more of your working set fits in memory.</p>
        </div>
        <div class="cap-item">
          <div class="cap-tag">Multi-Model Core</div>
          <h3>KV, Documents, Text, and Vectors together</h3>
          <p>Instead of wiring together MongoDB, Elasticsearch, and a separate vector store, secondary indexes, Block-Max WAND text search, and SQ8/HNSW cosine vectors all share one durability boundary.</p>
        </div>
        <div class="cap-item">
          <div class="cap-tag">Durability &amp; Clustering</div>
          <h3>Atomic roots and built-in Raft</h3>
          <p>Live pages are never overwritten in place, eliminating torn pages on crashes. Start as a single local directory and scale out with built-in multi-node Raft replication when needed.</p>
        </div>
      </div>

      <div class="section-head" style="margin-top:2.75rem; margin-bottom:1.25rem;">
        <span class="eyebrow">Three Collection Storage Layouts</span>
        <h2 class="section-title" style="font-size:1.55rem;">Row Store, Hybrid Row + Column Sidecars, and Lossless Column Store in one engine.</h2>
        <p class="section-sub">Every layout shares the same Command WAL, MVCC snapshots, and copy-on-write B+Tree — choose the operational-vs-analytical balance per collection instead of splitting infrastructure across two databases.</p>
      </div>

      <div class="proof-grid proof-grid--3">
        <div class="proof-card">
          <div class="proof-num">Row Store</div>
          <div class="proof-label">JSON, slotted <code>template-v1</code> &amp; packed micro-blocks</div>
          <p class="proof-note">Zero upfront column schema, <code>1.9–9.6 µs</code> p50 <code>_id</code> point reads, lock-free parallel <code>NativeJSONRead</code> scans, and <code>O(1)</code> slotted field projection.</p>
        </div>
        <div class="proof-card">
          <div class="proof-num">Hybrid Sidecars</div>
          <div class="proof-label">Row documents + projected analytical columns</div>
          <p class="proof-note">Pairs <code>2.2 µs</code> (1M) / <code>13.7 µs</code> (10M) <code>_id</code> point lookups with <code>0.71–47.27 ms</code> 10M analytical queries — winning 6/6 against ClickHouse 26.11 without ETL.</p>
        </div>
        <div class="proof-card">
          <div class="proof-num">Column Store</div>
          <div class="proof-label">Lossless JSON + maximum disk density</div>
          <p class="proof-note">Compacts 10M full lossless JSON events plus typed columns into <code>1.05 GiB</code> WAL-excluded disk (<code>1.08×</code> ClickHouse) with <code>0.66–47.24 ms</code> analytical scans.</p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="split">
        <div>
          <div class="eyebrow">Four Ways to Run It</div>
          <h2 class="section-title" style="margin-top:0.5rem;">Embedded Go library, Mongo gateway, native server, or Raft cluster.</h2>
          <p class="section-sub" style="margin-top:0.9rem;">Use the same storage core directly inside a pure-Go binary with zero CGO, expose a MongoDB-compatible wire server for existing BSON drivers, run the lower-overhead native wire protocol, or deploy a multi-node Raft cluster.</p>
          <p class="note-line" style="margin-top:1.25rem;">Pre-alpha status: on-disk formats still evolve rapidly. Standalone root module extraction (<code>treedb.dev</code>) is tracked in <a class="link-action" href="https://github.com/snissn/gomap/issues/5972" target="_blank" rel="noopener">snissn/gomap#5972</a>.</p>
        </div>

        <div class="workbench" data-workbench>
          <div class="workbench-tabs">
            <div class="tab-list" role="tablist" aria-label="TreeDB engine deployment modes">
              <button class="tab-btn" role="tab" aria-selected="true" aria-controls="eng-go" id="tab-eng-go">Embedded Go</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="eng-mongo" id="tab-eng-mongo">Mongo Gateway</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="eng-native" id="tab-eng-native">Native Wire</button>
            </div>
            <button class="copy-btn" type="button" data-copy-active>Copy</button>
          </div>

          <div class="tab-panel is-active" id="eng-go" role="tabpanel" aria-labelledby="tab-eng-go">
<pre><code>package main

import (
	"fmt"
	"log"

	treedb "github.com/snissn/gomap/TreeDB"
)

func main() {
	opts := treedb.OptionsFor(treedb.ProfileCommandWALDurable, "./my-db")
	db, err := treedb.Open(opts)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	if err := db.Set([]byte("user:42"), []byte("active")); err != nil {
		log.Fatal(err)
	}
	val, err := db.Get([]byte("user:42"))
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(val))
}</code></pre>
          </div>

          <div class="tab-panel" id="eng-mongo" role="tabpanel" aria-labelledby="tab-eng-mongo">
<pre><code># Build and start the MongoDB-compatible wire gateway (MIT licensed)
go build -o bin/treedb-mongo-gateway ./TreeDB/mongo_gateway/server.go
./bin/treedb-mongo-gateway \
  -dir ./data-mongo \
  -profile command_wal_durable \
  -document-format bson \
  -addr 127.0.0.1:27130</code></pre>
          </div>

          <div class="tab-panel" id="eng-native" role="tabpanel" aria-labelledby="tab-eng-native">
<pre><code># Build and start the native TCP wire server
go build -o bin/treedb-native-server ./cmd/treedb-native-server
./bin/treedb-native-server \
  -dir ./data-native \
  -profile command_wal_durable \
  -addr 127.0.0.1:17130</code></pre>
          </div>
        </div>
      </div>
    </section>

    <div class="section-band">
      <section class="section section--tight">
        <div class="section-head" style="margin-bottom:1.5rem;">
          <span class="eyebrow">Engine Proof Points</span>
          <h2 class="section-title">What compression changes in practice.</h2>
        </div>

        <div class="proof-grid proof-grid--3">
          <div class="proof-card">
            <div class="proof-num">65%–73% less disk</div>
            <div class="proof-label">vs. MongoDB 9 (1M docs, 0–32 indexes)</div>
            <p class="proof-note">Won all 42/42 foreground and settled throughput cells (1.6×–3.4× faster) while using a third of the physical disk.</p>
          </div>
          <div class="proof-card">
            <div class="proof-num">12.9× smaller</div>
            <div class="proof-label">vs. SQLite WAL (1M indexed docs)</div>
            <p class="proof-note">12.1 bytes per compacted indexed document (vs. 156.4 B in SQLite) at 3.5× higher bulk insert speed and zero CGO.</p>
          </div>
          <div class="proof-card">
            <div class="proof-num">4.8× vector QPS</div>
            <div class="proof-label">vs. Milvus Server (and +15%–19% vs. Qdrant)</div>
            <p class="proof-note">10,853 QPS at 4.9 ms p95 on 100k × 128d cosine search, and 2,522 QPS at 97.5% recall on 500k × 768d.</p>
          </div>
        </div>

        <p class="note-line" style="margin-top:1.5rem;"><a class="link-action" href="/benchmarks#core-engine">Inspect full engine benchmarks, durability tiers, and caveats →</a></p>
      </section>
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

function buildAnalyticsPage() {
  const bodyHtml = `
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-column" style="max-width:52rem;">
          <span class="hero-eyebrow">Real-Time JSON Analytics · Three Storage Layouts, One Engine</span>
          <h1 class="hero-title">Operational point reads and analytical aggregations on millions of JSON events — without a second database.</h1>
          <p class="hero-lead">Teams usually store application JSON in one database and ship ETL copies into ClickHouse just to get fast aggregations. TreeDB lets each collection pick Row Store, Hybrid Row + Column Sidecars, or Lossless Column Store inside one embedded process.</p>
          <div class="hero-actions">
            <a class="btn-primary" href="/benchmarks#json-analytics">View 10M &amp; 1M Benchmark Matrix →</a>
            <a class="link-action" href="/engine">Explore the Core Engine</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <span class="eyebrow">Three Storage Layouts, One Engine</span>
        <h2 class="section-title">Choose the exact balance of point-read latency, scan speed, and disk density per collection.</h2>
        <p class="section-sub">All three layouts run inside the same copy-on-write B+Tree and Command WAL durability boundary — verified with exact result-hash parity across 10M (<code>9,999,994</code>) and 1M Bluesky JSON events on bare-metal NVMe.</p>
      </div>

      <div class="pillar-list">
        <article class="pillar">
          <div class="pillar-head">
            <span class="pillar-num">01</span>
            <h3>Row Store — Zero-schema operational reads and parallel scans</h3>
          </div>
          <p class="pillar-summary">Store raw JSON or slotted <code>template-v1</code> binary documents directly by <code>_id</code> with zero upfront column declarations and zero columnar preparation step. Lock-free multi-core <code>NativeJSONRead</code> scans and <code>O(1)</code> slotted field projection cut 10M zero-schema scans to <code>562–1,374 ms</code> (<code>48.6–111.5 ms</code> at 1M) while keeping <code>6.5–9.6 µs</code> p50 primary-key lookups — or down to <code>1.9–2.1 µs</code> at 1M with packed value-log micro-blocks.</p>
        </article>

        <article class="pillar">
          <div class="pillar-head">
            <span class="pillar-num">02</span>
            <h3>Hybrid Row + Column Sidecars — Microsecond point reads plus ClickHouse-beating analytics</h3>
          </div>
          <p class="pillar-summary">Keep primary-indexed JSON documents for fast operational lookups while projecting hot analytical paths into compressed typed columnar sidecars inside the same collection. On 10M events, Hybrid delivers <strong><code>13.7 µs</code> p50 <code>_id</code> point reads</strong> (<strong><code>2,805×</code> faster</strong> than pure column reconstruction; <strong><code>2.2 µs</code> / <code>17,087×</code> faster</strong> at 1M) while winning <strong>all 6 / 6 analytical workloads</strong> against ClickHouse 26.11 in <code>0.71–47.27 ms</code> default (<code>14.15–47.85 ms</code> pure scan with rollups disabled).</p>
        </article>

        <article class="pillar">
          <div class="pillar-head">
            <span class="pillar-num">03</span>
            <h3>Lossless Column Store — Maximum disk density for analytical streams</h3>
          </div>
          <p class="pillar-summary">When disk footprint matters most and full-document point lookups are infrequent, Lossless Column Store compacts 10M full JSON documents, primary keys, and typed columns into <strong><code>1.05 GiB</code> WAL-excluded disk</strong> (<code>1.08×</code> ClickHouse's <code>988.3 MiB</code> analytics-only table), running all six 10M analytical queries in <code>0.66–47.24 ms</code> while still preserving lossless per-document reconstruction.</p>
        </article>
      </div>
    </section>

    <div class="section-band">
      <section class="section section--tight">
        <div class="section-head" style="margin-bottom:1.5rem;">
          <span class="eyebrow">Measured on 10M &amp; 1M Bluesky Events</span>
          <h2 class="section-title">One engine across every operational and analytical tier.</h2>
        </div>

        <div class="proof-grid proof-grid--3">
          <div class="proof-card">
            <div class="proof-num">6 / 6 wins</div>
            <div class="proof-label">vs. ClickHouse 26.11 (Hybrid &amp; Column Store)</div>
            <p class="proof-note">10M Hybrid runs in <code>0.71–47.27 ms</code> default (<code>14.15–47.85 ms</code> pure scan with rollups off) vs. <code>28.0–116.0 ms</code> in ClickHouse, cold-reopen per query.</p>
          </div>
          <div class="proof-card">
            <div class="proof-num">2.2 µs / 13.7 µs</div>
            <div class="proof-label">Hybrid <code>_id</code> point-read p50 (1M / 10M)</div>
            <p class="proof-note"><strong>17,087×</strong> (1M) and <strong>2,805×</strong> (10M) faster primary-key lookups than pure columnar row reconstruction (<code>37.6–38.4 ms</code>) with identical analytical speed.</p>
          </div>
          <div class="proof-card">
            <div class="proof-num">1.05–2.21 GiB</div>
            <div class="proof-label">10M WAL-excluded durable disk</div>
            <p class="proof-note"><code>1.05 GiB</code> Lossless Column Store (<code>1.08×</code> ClickHouse), <code>1.99–2.08 GiB</code> Row Store, or <code>2.21 GiB</code> Hybrid Row + Column Sidecars inside one process.</p>
          </div>
        </div>

        <div class="table-wrap" style="margin-top:1.75rem;">
          <table class="data-table">
            <thead>
              <tr>
                <th>10M Bluesky Layout (<code>command_wal_durable</code>)</th>
                <th class="num"><code>_id</code> Point Read (p50 / p99)</th>
                <th class="num">6 Analytical Queries</th>
                <th class="num">Load + Prep</th>
                <th class="num">WAL-Excl. Disk</th>
                <th>Best Fit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>TreeDB Row Store</strong> (Slotted <code>template-v1</code>)</td>
                <td class="num"><strong>8.9 µs</strong> / 36.0 µs</td>
                <td class="num">562.1–1,373.5 ms</td>
                <td class="num">27.27 s + 0 s</td>
                <td class="num">1.99 GiB</td>
                <td>Zero-schema operational docs &amp; ad-hoc field scans</td>
              </tr>
              <tr>
                <td><strong>TreeDB Hybrid Row + Column Sidecars</strong> (Default / Pure Scan)</td>
                <td class="num"><strong>13.7 µs</strong> / 128.1 µs</td>
                <td class="num"><strong>0.71–47.27 ms</strong> / <strong>14.15–47.85 ms</strong></td>
                <td class="num">24.27 s + 2.07 s</td>
                <td class="num">2.21 GiB</td>
                <td>Mixed operational lookups + real-time analytics without ETL</td>
              </tr>
              <tr>
                <td><strong>TreeDB Lossless Column Store</strong></td>
                <td class="num">38.4 ms / 52.4 ms</td>
                <td class="num"><strong>0.66–47.24 ms</strong></td>
                <td class="num">23.68 s + 2.06 s</td>
                <td class="num"><strong>1.05 GiB</strong></td>
                <td>Highest disk density with lossless JSON retention</td>
              </tr>
              <tr>
                <td>ClickHouse <code>26.11.6.4</code> (Analytics-Only Table)</td>
                <td class="num">N/A (no <code>_id</code> index)</td>
                <td class="num">28.0–116.0 ms</td>
                <td class="num">24.21 s load</td>
                <td class="num">988.3 MiB</td>
                <td>Dedicated external OLAP server</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p class="note-line" style="margin-top:1.5rem;">Honest trade-off: Hybrid Row + Column Sidecars uses <code>2.21 GiB</code> at 10M (<code>2.12×</code> Column Store's <code>1.05 GiB</code>) because it keeps both fast primary-indexed row payloads and typed analytical sidecars, and both Hybrid and Column Store run compaction plus a <code>2.06–2.07 s</code> streaming columnar build after parallel ingest (vs. ClickHouse's single <code>24.21 s</code> load command). <a class="link-action" href="/benchmarks#json-analytics">Inspect all six semantic query latencies, 1M micro-blocks, and storage accounting →</a></p>
      </section>
    </div>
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
    <div class="utility-top">
      <div class="eyebrow">Bare-Metal Measurements</div>
      <h1>Benchmarks &amp; Honest Trade-Offs</h1>
      <p>Every number below comes from a checked-in harness with explicit durability settings, dataset sizes, hardware specs, and caveats showing where other engines win. Filter by workload family below.</p>
      <div class="filter-bar" role="toolbar" aria-label="Filter benchmark suites">
        <button class="filter-chip" type="button" data-suite-filter="all" aria-pressed="true">All Suites</button>
        <button class="filter-chip" type="button" data-suite-filter="token-diet" aria-pressed="false">Agent Solve Rate &amp; Tokens/Solve</button>
        <button class="filter-chip" type="button" data-suite-filter="codegraph" aria-pressed="false">5-Way &amp; 4G/24G Survival</button>
        <button class="filter-chip" type="button" data-suite-filter="xerj" aria-pressed="false">vs. XERJ (5 Suites)</button>
        <button class="filter-chip" type="button" data-suite-filter="clickhouse" aria-pressed="false">vs. ClickHouse (10M JSON)</button>
        <button class="filter-chip" type="button" data-suite-filter="engine" aria-pressed="false">Core Engine (Mongo / SQLite / Milvus / Qdrant)</button>
      </div>
    </div>

    <div class="kpi-band">
      <div class="kpi-strip">
        <div class="kpi-cell">
          <div class="kpi-label">Per-Instance Agent Lift</div>
          <div class="kpi-value">8:1 (16 vs. 2)</div>
          <div class="kpi-sub">Failures → solves across 51 Gemini tasks (0 SWE-bench regressions)</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Tokens per Solved Issue</div>
          <div class="kpi-value">-27.3% · -15.4%</div>
          <div class="kpi-sub">SWE-bench (78.2k vs. 107.5k) &amp; Token-Diet v2 (71.3k vs. 84.3k)</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">4 GiB Laptop Survival</div>
          <div class="kpi-value">2 / 2</div>
          <div class="kpi-sub">Only engine of 5 to finish Kubernetes (32k) &amp; Linux (97k)</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">10M JSON Analytics</div>
          <div class="kpi-value">6 / 6 wins</div>
          <div class="kpi-sub">vs. ClickHouse 26.11 (default &amp; pure scan)</div>
        </div>
      </div>
    </div>

    <section class="section section--tight" id="agent-results" data-suite="token-diet">
      <div class="section-head" style="margin-bottom:0.5rem;">
        <span class="eyebrow">Suite 01 · End-to-End Agent Benchmarks (Vanilla vs. TreeDB the Right Way)</span>
        <h2 class="section-title" style="font-size:1.55rem;">What the Agent Benchmarks Actually Showed — Per Instance</h2>
        <p class="section-sub">Real LLM-in-the-loop evaluations (<code>gemini-3-flash-preview</code>, <code>temperature=0</code>, exact API token accounting, Harbor ATIF-v1.6 trajectories) comparing <strong>Vanilla (no TreeDB)</strong> against <strong>TreeDB configured properly</strong> — stripping out raw-average noise from cheap failed grep loops.</p>
      </div>
      ${renderAgentBenchmarkStory({ onBand: false, includeDeterministicRow: true })}
      <div class="section-head" style="margin-top:2.25rem;margin-bottom:1rem;">
        <span class="eyebrow">Compact <code>--code-only</code> Surface (6 Tools · 5,974 B vs. 20,234 B Full)</span>
        <h3 class="section-title" style="font-size:1.3rem;">3-Model × 4-Suite Head-to-Head (<code>N=20</code>: CodeScaleBench, SWE-bench Pro Hard, SWE-PolyBench, LocBench v1)</h3>
        <p class="section-sub">Paired Vanilla vs. <code>treedb-repo-mcp --code-only</code> runs across three frontier models (<code>N=20</code> tasks / <code>40</code> paired trials per model). <strong>Mean Score</strong> is the unweighted 20-task average of <code>file_f1</code> (15 localization tasks) and <code>CodeScaleBench</code> <code>composite_score</code> (5 tasks), with <code>pass = score ≥ 0.50</code>.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Model (Harness)</th>
              <th>Arm</th>
              <th class="num">Pass (<code>N=20</code>)</th>
              <th class="num">Mean Score</th>
              <th class="num"><code>CodeScale</code> Chain</th>
              <th class="num">Raw Tokens / Task</th>
              <th class="num">Tokens / Passed Task</th>
              <th class="num">Mean Wall</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong><code>gemini-4-hydrogen</code></strong> (MEDIUM)</td>
              <td>Vanilla</td>
              <td class="num">15 / 20 (75%)</td>
              <td class="num">0.620</td>
              <td class="num">0.260</td>
              <td class="num">207.1k</td>
              <td class="num">276.1k</td>
              <td class="num">81.2 s</td>
            </tr>
            <tr>
              <td><strong><code>gemini-4-hydrogen</code></strong> (MEDIUM)</td>
              <td><strong>TreeDB</strong></td>
              <td class="num"><strong>16 / 20 (80%)</strong></td>
              <td class="num"><strong>0.647</strong></td>
              <td class="num"><strong>0.303</strong></td>
              <td class="num"><strong>163.7k (-20.9%)</strong></td>
              <td class="num"><strong>204.7k (-25.9%)</strong></td>
              <td class="num"><strong>64.4 s (-20.7%)</strong></td>
            </tr>
            <tr>
              <td><strong><code>gemini-4-neon</code></strong> (LOW)*</td>
              <td>Vanilla</td>
              <td class="num">15 / 20 (75%)</td>
              <td class="num">0.580</td>
              <td class="num">0.319</td>
              <td class="num">105.5k</td>
              <td class="num">140.7k</td>
              <td class="num">89.7 s</td>
            </tr>
            <tr>
              <td><strong><code>gemini-4-neon</code></strong> (LOW)*</td>
              <td><strong>TreeDB</strong></td>
              <td class="num"><strong>15 / 20 (75%)</strong></td>
              <td class="num"><strong>0.600</strong></td>
              <td class="num">0.303</td>
              <td class="num"><strong>73.7k (-30.2%)</strong></td>
              <td class="num"><strong>98.3k (-30.2%)</strong></td>
              <td class="num"><strong>78.8 s (-12.2%)</strong></td>
            </tr>
            <tr>
              <td><strong><code>gpt-6.2-sol</code></strong> (low, Codex CLI)†</td>
              <td>Vanilla</td>
              <td class="num">14 / 20 (70%)</td>
              <td class="num">0.624</td>
              <td class="num">0.225</td>
              <td class="num">174.7k</td>
              <td class="num">249.5k</td>
              <td class="num">57.6 s</td>
            </tr>
            <tr>
              <td><strong><code>gpt-6.2-sol</code></strong> (low, Codex CLI)†</td>
              <td><strong>TreeDB (<code>811876e</code>)</strong></td>
              <td class="num"><strong>16 / 20 (80%)</strong></td>
              <td class="num"><strong>0.635</strong></td>
              <td class="num"><strong>0.299</strong></td>
              <td class="num"><strong>133.9k (-23.4%)</strong></td>
              <td class="num"><strong>167.4k (-32.9%)</strong></td>
              <td class="num"><strong>51.6 s (-10.4%)</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line" style="margin-top:0.75rem;">*<code>gemini-4-neon (LOW)</code>: 18/20 tasks on v11, 2/20 retained from v9 after AI Studio monthly spend cap. †<code>gpt-6.2-sol (low)</code>: <code>LocBench v1</code> re-run against merged <code>811876e</code>. Raw JSON scorecards &amp; harnesses: <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/agent-evals/fast5" target="_blank" rel="noopener">benchmarks/agent-evals/fast5</a>.</p>
      <p class="note-line" style="margin-top:0.75rem;">Full 5-arm ablation JSON (including no-skill and unscoped-memory negative controls) &amp; Harbor DinD adapter: <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/agent-evals" target="_blank" rel="noopener">benchmarks/agent-evals</a> &amp; <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/token-diet" target="_blank" rel="noopener">benchmarks/token-diet</a>.</p>
    </section>

    <section class="section section--tight" id="agent-suites" data-suite="codegraph">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 02 · 5-Way Code-Graph &amp; 2-Tier Memory-Cap Survival</span>
        <h2 class="section-title" style="font-size:1.55rem;"><code>treedb-repo-mcp</code> (Pure TreeDB) vs. CodeGraph (<code>v1.6.7</code>), CodeDB (<code>v0.2.5864</code>), XERJ (<code>v1.0.0-rc.105</code>) &amp; <code>codebase-memory-mcp</code> (<code>v0.12.1</code>)</h2>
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
      <p class="note-line"><strong>Honest caveats:</strong> *CodeDB's Zig cold indexer (<code>0.20–105.5 s</code>) and in-RAM phrase search (<code>0.90–5.0 ms</code>) remain fastest when the entire repo fits in RAM (<code>&gt;=14 GiB</code> for Linux), at the cost of OOM-killing under <code>4 GiB</code> and returning stale branch results. <code>codebase-memory-mcp v0.12.1</code> shines on 66-language / 45-IDE auto-install polish, Cypher <code>query_graph</code> flexibility, and fast <code>4 GiB</code> Kubernetes indexing (<code>39.36 s</code>), before OOM-killing in <code>9.71 s</code> on <code>4 GiB</code> Linux and requiring <code>23.3 GiB</code> cgroup peak / <code>13.26 GiB</code> disk on <code>24 GiB</code> Linux. Harnesses support incremental <code>--engines &lt;list&gt; --merge-into results.json</code> so adding an engine never re-runs others. Full scorecards: <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/vs-codegraph-codedb" target="_blank" rel="noopener">benchmarks/vs-codegraph-codedb</a> &amp; <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/laptop-survival" target="_blank" rel="noopener">benchmarks/laptop-survival</a>.</p>
    </section>

    <section class="section section--tight" data-suite="xerj">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 03 · Bare-Metal NVMe Comparison</span>
        <h2 class="section-title" style="font-size:1.55rem;"><code>treedb-repo-mcp</code> (WAL-Durable) vs. <code>xerj v1.0.0-rc.105</code></h2>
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

    <section class="section section--tight" id="json-analytics" data-suite="clickhouse">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 04 · Real-Time JSON Analytics &amp; Three Storage Layouts vs. ClickHouse 26.11</span>
        <h2 class="section-title" style="font-size:1.55rem;">10M &amp; 1M Bluesky Event Stream: Row Store, Hybrid Sidecars &amp; Column Store vs. ClickHouse <code>26.11.6.4</code></h2>
        <p class="section-sub">Measured on identical bare-metal NVMe hardware (AMD Ryzen 7 9700X, 8C/16T, Go 1.26.4, <code>command_wal_durable</code>, compacted, cold database reopen before every query, exact result-hash parity across all 36 10M cells and 48 1M cells). TreeDB beats ClickHouse across all six analytical workloads in both Hybrid Row + Column Sidecars (with microsecond <code>_id</code> point reads) and Lossless Column Store (with <code>1.05 GiB</code> disk), even with rollup summaries turned completely off.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Analytical Workload (10M &amp; 1M Cold Reopen)</th>
              <th class="num">10M Hybrid Sidecars (Default / Pure Scan)</th>
              <th class="num">10M Column Store</th>
              <th class="num">10M ClickHouse 26.11</th>
              <th class="num">1M Hybrid (Default / Scan) vs. CH</th>
              <th>Key Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Event Volume Breakdown</strong><br />Total stream activity grouped by event type across every stored record (<code>GROUP BY</code> event, ordered by volume)</td>
              <td class="num"><strong>0.82 ms</strong> / <strong>14.15 ms</strong></td>
              <td class="num"><strong>3.62 ms</strong></td>
              <td class="num">28.0 ms</td>
              <td class="num"><strong>0.21 ms</strong> / <strong>2.90 ms</strong> vs. 15.0 ms</td>
              <td><strong>34.1× faster</strong> Hybrid default (<strong>2.0×</strong> pure scan; <strong>71.4×</strong> / <strong>5.2×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Filtered Unique-Author Reach</strong><br />Newly created commit records: total actions and distinct active authors per event type (<code>WHERE</code> two predicates + <code>COUNT</code> + high-cardinality <code>COUNT(DISTINCT)</code>)</td>
              <td class="num"><strong>41.42 ms</strong> / <strong>41.40 ms</strong></td>
              <td class="num"><strong>37.35 ms</strong></td>
              <td class="num">116.0 ms</td>
              <td class="num"><strong>4.83 ms</strong> / <strong>5.27 ms</strong> vs. 51.0 ms</td>
              <td><strong>2.8×–3.1× faster</strong> @ 10M (<strong>9.7×–10.6×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Hourly Feed Engagement Histogram</strong><br />Posts, reposts, and likes bucketed by UTC hour of day (<code>WHERE</code> multi-column + <code>IN</code>-list filter, two-key <code>GROUP BY</code> event &amp; hour)</td>
              <td class="num"><strong>0.71 ms</strong> / <strong>26.70 ms</strong></td>
              <td class="num"><strong>0.66 ms</strong></td>
              <td class="num">54.0 ms</td>
              <td class="num"><strong>0.20 ms</strong> / <strong>4.22 ms</strong> vs. 34.0 ms</td>
              <td><strong>76.1×–81.8× faster</strong> default (<strong>2.0×</strong> pure scan; <strong>170×</strong> / <strong>8.1×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Earliest Post per Author (Top 3)</strong><br />First post timestamp across hundreds of thousands of distinct authors (<code>WHERE</code> created posts, high-cardinality <code>GROUP BY</code> author, <code>MIN</code> timestamp, <code>LIMIT 3</code>)</td>
              <td class="num"><strong>43.16 ms</strong> / <strong>46.18 ms</strong></td>
              <td class="num"><strong>41.25 ms</strong></td>
              <td class="num">65.0 ms</td>
              <td class="num"><strong>7.15 ms</strong> / <strong>6.32 ms</strong> vs. 13.0 ms</td>
              <td><strong>1.4×–1.6× faster</strong> @ 10M (<strong>1.8×–2.1×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Longest Author Activity Span (Top 3)</strong><br />Active posting lifespan (<code>MAX - MIN</code> timestamp in milliseconds) per author across all created posts, ranked top-3</td>
              <td class="num"><strong>47.27 ms</strong> / <strong>47.85 ms</strong></td>
              <td class="num"><strong>47.24 ms</strong></td>
              <td class="num">62.0 ms</td>
              <td class="num"><strong>7.64 ms</strong> / <strong>8.03 ms</strong> vs. 14.0 ms</td>
              <td><strong>1.3× faster</strong> @ 10M (<strong>1.7×–1.8×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Full-Stream Time-of-Day Math Scan</strong><br />Per-record modular timestamp expression (<code>second_of_day²</code>) summed across every row with no selective filter (<code>SUM</code> expression scan)</td>
              <td class="num"><strong>17.41 ms</strong> / <strong>19.39 ms</strong></td>
              <td class="num"><strong>16.52 ms</strong></td>
              <td class="num">39.0 ms</td>
              <td class="num"><strong>2.52 ms</strong> / <strong>2.86 ms</strong> vs. 17.0 ms</td>
              <td><strong>2.0×–2.4× faster</strong> @ 10M (<strong>5.9×–6.7×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Primary-Key <code>_id</code> Point Read (p50 / p99)</strong><br />Live full-document <code>Collection.Get</code> lookup by <code>_id</code> after cold analytical queries</td>
              <td class="num"><strong>13.7 µs</strong> / 128.1 µs</td>
              <td class="num">38.4 ms / 52.4 ms</td>
              <td class="num">N/A (no <code>_id</code> index)</td>
              <td class="num"><strong>2.2 µs</strong> / 30.0 µs (Col: 37.6 ms)</td>
              <td><strong>2,805× faster</strong> @ 10M &amp; <strong>17,087× faster</strong> @ 1M vs. full-column reconstruction</td>
            </tr>
            <tr>
              <td><strong>Durable Disk Footprint (Compacted, WAL-Excluded)</strong><br />Lossless JSON + primary <code>_id</code> B+Tree + typed columns vs. analytics-only table (ClickHouse)</td>
              <td class="num">2,267.3 MiB (2.21 GiB)</td>
              <td class="num"><strong>1,070.6 MiB</strong> (1.05 GiB)</td>
              <td class="num">988.3 MiB</td>
              <td class="num">233.6 MiB Hybrid / <strong>114.1 MiB</strong> Col vs. 97.4 MiB</td>
              <td>Column Store is <strong>1.08× ClickHouse</strong>; Hybrid adds <code>1.16 GiB</code> for microsecond row reads</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-wrap" style="margin-top:1.5rem;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Three Storage Layouts Head-to-Head (10M &amp; 1M Bluesky)</th>
              <th class="num">10M <code>_id</code> Point Read (p50 / p99)</th>
              <th class="num">10M 6-Query Range</th>
              <th class="num">10M Load + Prep</th>
              <th class="num">10M WAL-Excl. Disk</th>
              <th class="num">1M Point Read (p50) &amp; Range</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Row Store — Raw JSON</strong> (Parallel <code>NativeJSONRead</code>)</td>
              <td class="num"><strong>9.6 µs</strong> / 41.8 µs</td>
              <td class="num">775.2–1,599.5 ms</td>
              <td class="num">23.78 s + 0 s</td>
              <td class="num">2,125.4 MiB (2.08 GiB)</td>
              <td class="num">6.9 µs · 61.7–131.2 ms (216.1 MiB)</td>
            </tr>
            <tr>
              <td><strong>Row Store — Raw JSON + Packed Micro-Blocks</strong></td>
              <td class="num">13.6 µs / 126.1 µs</td>
              <td class="num">2,862.3–3,676.3 ms</td>
              <td class="num">22.64 s + 0 s</td>
              <td class="num">2,173.2 MiB (2.12 GiB)</td>
              <td class="num"><strong>2.1 µs</strong> · 109.7–186.8 ms (223.6 MiB)</td>
            </tr>
            <tr>
              <td><strong>Row Store — Slotted <code>template-v1</code></strong> (<code>O(1)</code> field skip)</td>
              <td class="num"><strong>8.9 µs</strong> / <strong>36.0 µs</strong></td>
              <td class="num">562.1–1,373.5 ms</td>
              <td class="num">27.27 s + 0 s</td>
              <td class="num">2,035.9 MiB (1.99 GiB)</td>
              <td class="num">6.5 µs (<strong>1.9 µs</strong> µ-blk) · 48.6–111.5 ms (207.9 MiB)</td>
            </tr>
            <tr>
              <td><strong>Hybrid Row + Column Sidecars</strong> (Default / Pure Scan)</td>
              <td class="num"><strong>13.7 µs</strong> / 128.1 µs</td>
              <td class="num"><strong>0.71–47.27 ms</strong> / <strong>14.15–47.85 ms</strong></td>
              <td class="num">24.27 s + 2.07 s</td>
              <td class="num">2,267.3 MiB (2.21 GiB)</td>
              <td class="num"><strong>2.2 µs</strong> · <strong>0.20–7.64 ms</strong> / 2.86–8.03 ms (233.6 MiB)</td>
            </tr>
            <tr>
              <td><strong>Lossless Column Store</strong> (Full JSON Reconstruction)</td>
              <td class="num">38.4 ms / 52.4 ms</td>
              <td class="num"><strong>0.66–47.24 ms</strong></td>
              <td class="num">23.68 s + 2.06 s</td>
              <td class="num"><strong>1,070.6 MiB</strong> (1.05 GiB)</td>
              <td class="num">37.6 ms · <strong>0.17–7.30 ms</strong> (<strong>114.1 MiB</strong>)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Honest caveats &amp; storage basis:</strong> TreeDB durable storage excludes the fixed <code>4.00 MiB</code> command WAL (<code>wal/</code>); at 10M rows (<code>9,999,994</code> valid records + 6 malformed lines skipped identically via <code>--allow-errors</code>), every TreeDB layout preserves full lossless JSON documents keyed by <code>_id</code>, whereas ClickHouse stores an analytics-oriented JSON column without per-document point-update indexing. Hybrid Row + Column Sidecars trades <code>2.21 GiB</code> disk (<code>2.12×</code> Column Store's <code>1.05 GiB</code> and <code>2.29×</code> ClickHouse's <code>988.3 MiB</code>) to serve both <code>13.7 µs</code> <code>_id</code> lookups and ClickHouse-beating analytics in one collection. Packed value-log micro-blocks cut 1M point-read p50 to <code>1.9–2.1 µs</code> when working sets fit cache, while full-stream 10M row scans favor standard row pages (<code>562–1,374 ms</code> slotted <code>template-v1</code> vs. <code>2,862–3,676 ms</code> micro-blocks) because whole compressed micro-blocks must be decoded during full scans. ClickHouse loads 10M NDJSON in a single <code>24.21 s</code> command, while TreeDB Hybrid and Column Store run parallel ingest (<code>23.68–24.27 s</code>), compaction, and a <code>2.06–2.07 s</code> streaming query-ready generation build inside a <code>1 GiB</code> RAM cap (Row Store needs zero columnar prep). Harness &amp; scripts: <a class="link-action" href="https://github.com/snissn/JSONBench/tree/main/treedb" target="_blank" rel="noopener">snissn/JSONBench/treedb</a>.</p>
    </section>

    <section class="section section--tight" id="core-engine" data-suite="engine">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 05 · Core Storage Engine</span>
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
              <td>1,000,000 BSON docs (~1.0 KB, 32 fields), batch 2,500, 8 producers, standalone COW</td>
              <td class="num"><strong>867,689</strong> @ 0 idx · <strong>433,304</strong> @ 2 idx · <strong>79,993</strong> @ 32 idx (relaxed; <strong>1,040,513</strong> fast @ 0 idx)</td>
              <td class="num">507,114 @ 0 idx · 233,694 @ 2 idx · 25,052 @ 32 idx (MongoDB 9.0.8)</td>
              <td>Wins <strong>42/42</strong> fg &amp; settled cells across all 0..32 idx &amp; 3 tiers (1.61×–3.43× fg; 1.11×–2.40× settled); disk 0.41×–0.48× allocated &amp; 0.27×–0.35× physical du (152–284 vs. 558–863 MiB)</td>
            </tr>
            <tr>
              <td>Mongo API 1M Reads, Updates &amp; Scaling</td>
              <td>1,000,000 BSON docs (~1.0 KB, idx=0..2) + 106k–250k adaptive producer sweep (idx=0..32)</td>
              <td class="num"><strong>84.5k–88.5k</strong> _id r16 · <strong>104.8k–107.9k</strong> age r16 · <strong>77.0k–84.8k</strong> updateOne w32 (relaxed)</td>
              <td class="num">33.2k–33.6k _id · 23.9k–24.7k age · 31.8k–33.0k updateOne (MongoDB 9.0.8)</td>
              <td>2.54×–2.63× _id (up to 89.9k r32), 2.25×–2.67× email (up to 80.4k r32), 4.25×–4.46× age range, 3.05×–3.36× durable w16 vs. w:1,j:true; ping c=64 245k–295k (3.12×–3.47×); <strong>119/119</strong> producer scaling wins (peak 1.56M/s fast, 7.47×)</td>
            </tr>
            <tr>
              <td>YCSB Loopback Mongo BSON API</td>
              <td>100k records, 16 workers, 95% read / 5% update</td>
              <td class="num"><strong>74,649 relaxed / 35,471 durable ops/s</strong></td>
              <td class="num">27,333 relaxed / 21,382 durable ops/s (MongoDB 8.2.7)</td>
              <td>2.73× relaxed (<code>w:1</code>) and 1.66× durable (<code>command_wal_durable</code> vs. <code>w:1,j:true</code>)</td>
            </tr>
            <tr>
              <td>Indexed Collection Insert &amp; Density (1M)</td>
              <td>1,000,000 docs, batch 16k, 2 secondary indexes (relaxed WAL)</td>
              <td class="num"><strong>1,237,317 docs/s</strong> · 12.1 B/doc compacted</td>
              <td class="num">354,862 docs/s · 156.4 B/doc (SQLite WAL)</td>
              <td><code>template-v1</code> (3.49× insert, 12.9× smaller; <code>fast</code> hits <strong>5,265,929/s</strong> @ 0 idx / 1,448,855/s @ 2 idx; <code>durable</code> 663,130/s @ 2 idx; JSON hits 1,052,299/s vs. SQLite JSON 313,873/s / 231.4 B/doc)</td>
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
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Scale note:</strong> Mongo API and Indexed Collection benchmarks above measure <strong>1,000,000 entries (<code>1M</code>)</strong> under <code>--tier large</code> (commit <code>47ee263df</code>). Full report: <a class="link-action" href="https://github.com/snissn/gomap/blob/main/docs/benchmarks/s29_deep_bench_refresh_2026-11-30.md" target="_blank" rel="noopener">Sprint 28+29 1M summary</a>.</p>
    </section>
  `;

  return renderShell({
    title: "Benchmarks — TreeDB & TreeDB for Agents",
    description:
      "Bare-metal benchmarks for TreeDB and treedb-repo-mcp against CodeGraph, CodeDB, XERJ, ClickHouse 26.11, MongoDB 9, SQLite, Milvus, Qdrant, and pgvector.",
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

function buildDocsPage() {
  const bodyHtml = `
    <div class="utility-top">
      <div class="eyebrow">Developer Reference</div>
      <h1>Documentation</h1>
      <p>Setup and operational reference for <code>treedb-repo-mcp</code>, <code>@snissn/pi-treedb</code>, commit-pinned git overlays, code-linked agent memory, and the Go TreeDB storage engine.</p>
    </div>

    <div class="docs-layout">
      <aside class="docs-nav" aria-label="Documentation sections">
        <a href="#install">1. Install &amp; Verification</a>
        <a href="#multirepo">2. Multi-Repo Daemon</a>
        <a href="#commit-pinning">3. Commit-Pinned Queries</a>
        <a href="#agent-memory">4. Code-Linked Memory</a>
        <a href="#dashboard">5. Web Dashboard (<code>/dashboard</code>)</a>
        <a href="#pi-extension">6. Pi Extension</a>
        <a href="#engine-quickstart">7. Go Engine &amp; Profiles</a>
      </aside>

      <article class="docs-article">
        <section id="install">
          <h2>1. Install &amp; Binary Verification</h2>
          <p>Prebuilt static <code>CGO_ENABLED=0</code> binaries are published for <code>darwin/arm64</code>, <code>darwin/amd64</code>, <code>linux/arm64</code>, and <code>linux/amd64</code>. The installer checks <code>SHA256SUMS</code> before placing the binary in <code>~/.local/bin</code>. Running <code>treedb-repo-mcp setup</code> then wires MCP config, installs the bundled <code>treedb-repo-mcp-search</code> and <code>treedb-agent-memory</code> skills, and writes client directives (<code>CLAUDE.md</code>, <code>AGENTS.md</code>, <code>GEMINI.md</code>, <code>~/.cursor/rules/treedb.mdc</code>) so agents use TreeDB the right way (+21.8 pp on ORCA-Bench, +25.0 pp on SWE-bench over raw MCP):</p>
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh

# Wire MCP + bundled search &amp; scoped-memory skills + directives:
treedb-repo-mcp setup

# Index the current repository:
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync

# Pin a specific release or custom install path:
TREEDB_MCP_VERSION=v0.9.0 TREEDB_MCP_INSTALL_DIR=/usr/local/bin \
  sh -c "$(curl -fsSL https://treedb.dev/install.sh)"</code></pre>
        </section>

        <section id="multirepo">
          <h2>2. Multi-Repo Control Plane (<code>repos.toml</code>)</h2>
          <p>Run one multiplexed daemon across all local repositories with unified health, watcher telemetry, and safe fast-forward git polling (<code>--git-poll 60s</code> skips dirty, detached, or diverged worktrees automatically):</p>
<pre><code>treedb-repo-mcp repo add ~/dev/project-a
treedb-repo-mcp repo add ~/dev/project-b --no-github
treedb-repo-mcp repos status
treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml
treedb-repo-mcp daemon --config ~/.config/treedb-mcp/repos.toml --http 127.0.0.1:7337</code></pre>
        </section>

        <section id="commit-pinning">
          <h2>3. Commit-Pinned Queries (<code>ref</code>)</h2>
          <p>Pass <code>ref</code> (commit SHA, branch, or tag) to <code>search</code>, <code>search_code</code>, <code>phrase_search</code>, <code>find_symbol</code>, <code>code_graph</code>, <code>get_file_context</code>, or CLI <code>query --ref</code>:</p>
          <ul>
            <li><strong>Zero-cost fast path:</strong> When the clean indexed base commit equals <code>ref</code>, queries execute directly against TreeDB with zero overlay overhead.</li>
            <li><strong>Exact delta overlay:</strong> When <code>ref</code> is ahead or on another branch/tag, <code>treedb-repo-mcp</code> computes <code>git diff-tree</code>, masks modified/deleted base paths, and overlays exact <code>git cat-file</code> blobs in memory.</li>
            <li><strong>Fail-closed safety:</strong> Invalid refs, dirty bases, or diffs exceeding <code>500</code> files / <code>32 MiB</code> return an explicit error rather than silently returning drifted code.</li>
          </ul>
        </section>

        <section id="agent-memory">
          <h2>4. Code-Linked Agent Memory &amp; Multi-Agent Coordination</h2>
          <p>Store architectural facts, decisions, gotchas, and per-branch session handoffs directly inside TreeDB with <code>memory_pack</code>, <code>memory_retain</code>, <code>memory_recall</code>, <code>memory_handoff</code>, <code>memory_link</code>, <code>memory_graph</code>, <code>memory_consolidate</code>, and <code>memory_invalidate</code> — and coordinate parallel agents using <code>agent_activity</code>, <code>agent_message</code>, and <code>agent_lease</code> (available in both full <code>treedb-repo-mcp</code> and standalone <code>memory-serve</code>):</p>
          <ul>
            <li><strong>Automatic code-drift detection:</strong> Memories linked via <code>linked_paths</code> and <code>linked_commit_sha</code> are checked against <code>ref</code> on recall and surface <code>stale_code_warning: true</code> + <code>changed_paths</code> whenever those files move.</li>
            <li><strong>Incident/issue namespace scoping:</strong> Scope task-specific handoffs with <code>namespace="incident:&lt;id&gt;"</code> (or a feature <code>branch</code>) and keep global <code>memory_retain</code> strictly for timeless repo invariants—preventing cross-incident noise while cutting repeat investigation tokens.</li>
            <li><strong>Cross-agent messaging &amp; activity discovery:</strong> Call <code>agent_activity</code> for one-shot visibility into active sessions, recent <code>register_turn</code> updates, active/stale leases, and unread inbox count; use <code>agent_message</code> (<code>send</code>, <code>inbox</code>, <code>ack</code>) for direct agent messages or <code>*</code> broadcasts.</li>
            <li><strong>Optional cooperative heartbeat leases (<code>agent_lease</code>):</strong> Claim shared work (e.g. <code>resource="pr:3848"</code> + <code>owned_paths</code>) with <code>acquire</code>, renew with <code>heartbeat</code> before <code>ttl_sec</code> expires to <code>stale</code>, <code>release</code> on completion, or run an audited <code>override</code> (requires <code>force=true</code> + <code>reason</code> for active leases, increments monotonic <code>fence_token</code>, and automatically sends an urgent notification to the displaced holder).</li>
            <li><strong>Secret-scanning gate:</strong> Rejects AWS keys, GitHub tokens, JWTs, PEM private keys, and high-entropy credentials before persistence across memories, messages, leases, and turns.</li>
          </ul>
        </section>

        <section id="dashboard">
          <h2>5. Web Dashboard &amp; Memory Explorer (<code>/dashboard</code>)</h2>
          <p>The web dashboard is compiled directly into the single <code>treedb-repo-mcp</code> binary (no separate frontend or analytics server to install) and works in both multi-repo <code>daemon --http</code> and standalone <code>memory-serve --http</code>. By default, stdio MCP listens only on a private <code>0600</code> Unix socket; opt into the local web UI anytime via <code>--http 127.0.0.1:7337</code> (persisted in <code>~/.config/treedb-mcp/repos.toml</code> so auto-started daemons serve it automatically) or on a shared LAN/workstation daemon with <code>--http 0.0.0.0:7337</code>:</p>
<pre><code># Opt in on your local machine (persists http_addr = "127.0.0.1:7337" in repos.toml):
treedb-repo-mcp repo add "$(pwd)" --http 127.0.0.1:7337
# Open http://127.0.0.1:7337/dashboard once the daemon is running

# Or run standalone memory + coordination server with embedded web UI:
treedb-repo-mcp memory-serve --http 127.0.0.1:7338
# Open http://127.0.0.1:7338/dashboard

# Or run a shared LAN / workstation daemon exposing /dashboard and /mcp:
treedb-repo-mcp daemon \
  --config ~/.config/treedb-mcp/repos.toml \
  --http 0.0.0.0:7337
# Open http://&lt;server-ip&gt;:7337/dashboard  (root "/" redirects to /dashboard)</code></pre>
          <ul>
            <li><strong>Cooperative Leases &amp; Heartbeats:</strong> Monitor active and stale leases, monotonic <code>fence_token</code>s, owned paths, TTL countdowns, and override audit trails — with interactive <strong>Override</strong> and <strong>Retire</strong> actions backed by <code>/api/leases</code>, <code>/api/leases/override</code>, and <code>/api/leases/release</code>.</li>
            <li><strong>Agent Messages &amp; Broadcasts:</strong> View direct and broadcast (<code>*</code>) messages with priority badges and ack counts, acknowledge items in one click, and compose/broadcast messages directly from the browser via <code>/api/messages</code> and <code>/api/messages/ack</code>.</li>
            <li><strong>Memory &amp; Drift Explorer:</strong> Browse and filter <code>agent_memories</code> across every repository and the <code>global</code> namespace, inspect live <code>[STALE CODE]</code> git-drift warnings, and verify (<code>owner_confirmed</code>), consolidate, or invalidate memories directly in the browser (or via <code>/api/memories*</code>).</li>
            <li><strong>Repository Health &amp; Controls:</strong> Monitor commit lag, indexed files/symbols, disk footprint, embedding backfill progress, and watcher status — plus 1-click repo pin, sync, and registration via <code>/api/repos*</code>.</li>
            <li><strong>Agent Activity &amp; Telemetry:</strong> Inspect active coding-agent sessions, recent <code>register_turn</code> summaries, unified activity, and query telemetry via <code>/api/dashboard</code>, <code>/api/activity</code>, <code>/api/turns</code>, and <code>/api/events</code>.</li>
          </ul>
          <p class="note-line">Security note: the HTTP listener is unauthenticated, so it stays opt-in to preserve per-user <code>0600</code> Unix-socket isolation on shared hosts (pass <code>--no-http</code> to clear <code>http_addr</code>). When enabled in <code>repos.toml</code>, stdio auto-start uses <code>--http-best-effort</code> so a busy port never breaks MCP.</p>
        </section>

        <section id="pi-extension">
          <h2>6. Pi Extension (<code>@snissn/pi-treedb</code>)</h2>
          <p>Install the native Pi package from npm for workspace-scoped auto-<code>HEAD</code> pinning, first-turn memory recall, <code>[STALE CODE]</code> prefix badges, <code>/treedb-stats</code>, and OpenTelemetry spans:</p>
<pre><code>pi install npm:@snissn/pi-treedb</code></pre>
        </section>

        <section id="engine-quickstart" style="border-bottom:0; margin-bottom:0; padding-bottom:0;">
          <h2>7. Go Storage Engine &amp; Durability Profiles</h2>
          <p><code>treedb.dev</code> already serves vanity <code>go-import</code> metadata pointing to <code>github.com/snissn/treedb</code> ahead of the standalone root-module cutover (<a class="link-action" href="https://github.com/snissn/gomap/issues/5972" target="_blank" rel="noopener">snissn/gomap#5972</a>). Until cutover completes, import <code>github.com/snissn/gomap/TreeDB</code>:</p>
<pre><code>opts := treedb.OptionsFor(treedb.ProfileCommandWALDurable, "./data")
db, err := treedb.Open(opts)
if err != nil {
	log.Fatal(err)
}
defer db.Close()</code></pre>
          <p>Durability profiles: <code>ProfileCommandWALDurable</code> (recommended server default), <code>ProfileCommandWALRelaxed</code> (high-throughput ingest), and <code>ProfileNoWALFast</code> (explicit sync boundary).</p>
        </section>
      </article>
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

The compressed copy-on-write B+Tree TreeDB engine has insane performance for your values, documents, indexes, and vectors. [Check out our benchmarks](https://treedb.dev/benchmarks).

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
- [Storage Engine](https://treedb.dev/engine) (\`/engine.md\`): Command WAL + arena Memtable + dictionary-ZSTD compressed COW B+Tree; Embedded Go, MongoDB gateway, Native Wire, Raft.
- [Real-Time JSON Analytics](https://treedb.dev/analytics) (\`/analytics.md\`): Row Store, Hybrid Row + Column Sidecars, and Lossless Column Store in one embedded engine (microsecond \`_id\` point reads + 6/6 wins vs. ClickHouse 26.11 on 10M Bluesky events).
- [Benchmarks](https://treedb.dev/benchmarks) (\`/benchmarks.md\`): Full bare-metal numbers and honest caveats across all suites.
- [Docs](https://treedb.dev/docs) (\`/docs.md\`): Install, \`repos.toml\`, \`ref\` overlays, \`agent_memories\`, Pi extension, and Go engine profiles.
`;

  const agentsMd = `# TreeDB for Agents (\`treedb-repo-mcp\`)

> One local brain for your coding agents: commit-exact code search, AST call graphs, GitHub PR history, and git-drift-checked memory in one static MIT-licensed Go binary.

## 30-Second Install (The Right Way: MCP + Skills + Directive)

\`\`\`sh
curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup          # wires MCP + bundled search & scoped-memory skills + client directives
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync
\`\`\`

Pi coding agent extension:

\`\`\`sh
treedb-repo-mcp repo add "$(pwd)" && treedb-repo-mcp sync
pi install npm:@snissn/pi-treedb
\`\`\`

> **Why \`treedb-repo-mcp setup\` matters:** Wiring the bundled \`treedb-repo-mcp-search\` & \`treedb-agent-memory\` skills + client directives alongside MCP is what unlocks **+21.8 pp** on ORCA-Bench (\`87.0%\` vs. \`65.2%\` raw MCP) and **+25.0 pp** on SWE-bench Verified (\`75.0%\` vs. \`50.0%\` baseline).

## Three Core Capabilities

1. **Commit-exact code search (\`ref="HEAD"\`):** When \`ref\` matches the clean indexed base commit, queries hit TreeDB directly. When ahead on a feature branch, TreeDB computes \`git diff-tree\` and overlays \`git cat-file\` blobs in memory, proving \`drift: false\` (failing closed instead of returning stale code).
2. **AST call graphs & blast radius (\`code_graph\`):** Persistent compressed adjacency lists across Go, C, C++, Rust, Python, TypeScript, JavaScript, and Java answer \`callers\`, \`callees\`, \`blast_radius\`, and \`call_path\` in sub-millisecond warm RPC without holding uncompressed graphs in RAM.
3. **Self-healing, incident-scoped agent memory (\`agent_memories\`):** Attach timeless invariants to \`linked_paths\` / \`linked_symbols\` and scope task handoffs with \`namespace="incident:<id>"\` (or \`branch\`). When a linked file changes in git, recall emits \`stale_code_warning: true\` (\`[STALE CODE]\`) and blocks secrets before persistence.

## What the Agent Benchmarks Actually Show (Per Instance)

1. **Consistently better than Vanilla (no TreeDB):** Across 51 live Gemini benchmark instances (23 ORCA + 20 SWE-bench + 8 Token-Diet v2), using TreeDB the right way converted **16 Vanilla failures into successes** against only **2 regressions total (8:1 win-to-loss)** — and **0 regressions across all 28 SWE-bench + Token-Diet v2 tasks**:
   - **ORCA-Bench (N=23 SRE incidents):** \`12/23 (52.2%)\` Vanilla vs. \`20/23 (87.0%)\` TreeDB MCP + Search Skill — **10 Fail -> Pass** vs. 2 regressions (\`8/8 = 100%\` on Hard; \`0\` hallucinations vs. \`4\` on Vanilla).
   - **SWE-bench Verified (N=20 GitHub issues):** \`10/20 (50.0%)\` Vanilla vs. \`15/20 (75.0%)\` TreeDB MCP + Skill + Scoped Handoff — **5 Fail -> Pass** vs. **0 regressions**.
   - **Token-Diet v2 (N=8 multi-hop, Gemini):** \`6/8 (75.0%)\` Vanilla vs. \`7/8 (87.5%)\` — **1 Fail -> Pass** vs. **0 regressions**.
   - **Token-Diet v2 (N=4, Claude Code CLI):** \`2/4 (50.0%)\` vs. \`2/4 (50.0%)\` — tie (0 conversions, 0 regressions).
2. **Real-world best configuration rule:** Always run **TreeDB MCP + Search Skill** (\`treedb-repo-mcp setup\`), and trigger **Task-Scoped Handoff Memory** (\`memory_handoff\` -> \`memory_pack\` scoped to the issue/incident) when compacting context or handing off to a subagent — never on an arbitrary turn timer.
3. **Tokens spent per successful solve (why raw averages lie):**
   - **ORCA:** On the 10 converted tasks, Vanilla burned \`31,275\` tokens spinning on 16-byte \`No matches found\` grep output and failed all 10; TreeDB found the real call graphs (\`76,029\` tokens) and solved all 10 (\`20/22 = 90.9%\` solve rate whenever TreeDB used more tokens than Vanilla).
   - **SWE-bench Verified (N=20):** \`78,184\` vs. \`107,524\` tokens per solved issue (**-27.3% cheaper per solve**); identical tokens on the 10 issues both solved (\`53.9k\` vs. \`53.3k\`).
   - **Token-Diet v2 (N=8):** \`71,331-71,522\` vs. \`84,280\` tokens per solve (**-15.4% cheaper per solve**); on the 6 tasks both solved, fewer tokens (\`56.8k\` vs. \`60.4k\`), fewer turns (\`8.3\` vs. \`10.2\`), and faster wall-clock (\`18.7 s\` vs. \`22.4 s\`).
4. **Laptop survival & 5-way infrastructure:** \`14.5x\` smaller search payloads (\`-93.1%\`), the **only engine of five** (vs. CodeGraph, CodeDB, XERJ, codebase-memory-mcp) to finish indexing both \`kubernetes/kubernetes\` (32k files) and \`torvalds/linux\` (97k files) inside a strict \`4 GiB\` no-swap cap, and #1 smallest disk (\`331.73 MiB\`), #1 lowest peak RAM (\`1,106.8 MiB\`), and \`0.48 ms\` / \`0.40 ms\` warm symbol/callers RPC on \`snissn/gomap\`.

Full benchmarks and caveats: https://treedb.dev/benchmarks.md · Complete tool spec: https://treedb.dev/llms-full.txt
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

- **vs. MongoDB 9.0.8 (1M BSON docs, 0..32 indexes):** 42/42 foreground & settled wins (1.61x-3.43x fg, up to 1.04M docs/s fast), 0.27x-0.35x physical disk \`du\`, 119/119 producer scaling wins.
- **vs. SQLite WAL (1M docs, 2 indexes):** 1,237,317 docs/s (3.49x faster) and 12.1 B/doc compacted (12.9x smaller than SQLite VACUUM 156.4 B/doc); 4.94M/s concurrent primary reads.
- **vs. Milvus & Qdrant:** 10,853 QPS / 4.87 ms p95 on 100k x 128d (4.8x Milvus QPS at higher recall); 2,522 QPS @ 97.50% recall on 500k x 768d (+14.8% 6c / +19.1% 1c vs. Qdrant 1.19 gRPC).

Full tables & caveats: https://treedb.dev/benchmarks.md
`;

  const analyticsMd = `# Real-Time JSON Analytics in TreeDB: Three Storage Layouts, One Engine

> Pick Row Store, Hybrid Row + Column Sidecars, or Lossless Column Store per collection in one embedded process — pairing microsecond \`_id\` point reads with 6/6 analytical wins over ClickHouse 26.11.6.4 on 10M & 1M Bluesky events.

## Three Storage Layouts (10M Bluesky Event Stream, Cold Reopen, \`command_wal_durable\`)

1. **Row Store (\`json\` & slotted \`template-v1\`):** Zero upfront column schema, zero columnar build step. Slotted \`template-v1\` delivers \`8.9 us\` p50 / \`36.0 us\` p99 \`_id\` point reads, \`562.1-1,373.5 ms\` 10M scans (\`48.6-111.5 ms\` @ 1M; \`1.9-2.1 us\` p50 @ 1M with packed micro-blocks), \`27.27 s\` load, and \`1.99 GiB\` WAL-excluded disk (\`json\`: \`9.6 us\` p50, \`775.2-1,599.5 ms\`, \`23.78 s\` load, \`2.08 GiB\`).
2. **Hybrid Row + Column Sidecars:** Keeps primary-indexed JSON documents for **\`13.7 us\` p50 \`_id\` point reads at 10M** (\`2,805x\` faster than full-column reconstruction; **\`2.2 us\` / \`17,087x\` faster at 1M**) while beating ClickHouse 26.11 across all 6/6 analytical workloads at \`2.21 GiB\` (\`2,267.3 MiB\`) WAL-excluded disk (\`24.27 s\` parallel load + \`2.07 s\` streaming prep).
3. **Lossless Column Store:** Compacts 10M full lossless JSON documents + primary index + typed columns into **\`1.05 GiB\` (\`1,070.6 MiB\`) WAL-excluded disk** (\`1.08x\` ClickHouse's \`988.3 MiB\` analytics-only table), running all 6 analytical queries in \`0.66-47.24 ms\` (\`23.68 s\` load + \`2.06 s\` prep; \`38.4 ms\` p50 full-row reconstruction).

## 10M Analytical Query Latencies (Hybrid Default / Hybrid Pure Scan / Column Store vs. ClickHouse 26.11.6.4)

- **Event Volume Breakdown:** \`0.82 ms\` / \`14.15 ms\` / \`3.62 ms\` vs. \`28.0 ms\` ClickHouse
- **Filtered Unique-Author Reach:** \`41.42 ms\` / \`41.40 ms\` / \`37.35 ms\` vs. \`116.0 ms\` ClickHouse
- **Hourly Feed Engagement Histogram:** \`0.71 ms\` / \`26.70 ms\` / \`0.66 ms\` vs. \`54.0 ms\` ClickHouse
- **Earliest Post per Author (Top 3):** \`43.16 ms\` / \`46.18 ms\` / \`41.25 ms\` vs. \`65.0 ms\` ClickHouse
- **Longest Author Activity Span (Top 3):** \`47.27 ms\` / \`47.85 ms\` / \`47.24 ms\` vs. \`62.0 ms\` ClickHouse
- **Full-Stream Time-of-Day Math Scan:** \`17.41 ms\` / \`19.39 ms\` / \`16.52 ms\` vs. \`39.0 ms\` ClickHouse

Harness: https://github.com/snissn/JSONBench/tree/main/treedb · Full tables: https://treedb.dev/benchmarks.md
`;

  const benchmarksMd = `# TreeDB & TreeDB for Agents — Verified Bare-Metal Benchmarks

## 1. End-to-End Agent Benchmarks: Vanilla (No TreeDB) vs. TreeDB the Right Way (Per Instance)

- **16 Fail -> Pass vs. 2 Pass -> Fail across 51 live Gemini instances (8:1 win-to-loss)**, with **0 regressions across all 28 SWE-bench + Token-Diet v2 tasks**:
  - **ORCA-Bench (N=23 SRE incidents):** \`12/23 (52.2%)\` Vanilla vs. \`20/23 (87.0%)\` TreeDB MCP + Search Skill — **10 Fail -> Pass** vs. 2 regressions (\`8/8 = 100%\` Hard; \`0\` hallucinations vs. \`4\` Vanilla).
  - **SWE-bench Verified (N=20 GitHub issues):** \`10/20 (50.0%)\` Vanilla vs. \`15/20 (75.0%)\` TreeDB MCP + Skill + Scoped Handoff — **5 Fail -> Pass** vs. **0 regressions**.
  - **Token-Diet v2 (N=8 multi-hop, Gemini):** \`6/8 (75.0%)\` Vanilla vs. \`7/8 (87.5%)\` — **1 Fail -> Pass** vs. **0 regressions**.
  - **Token-Diet v2 (N=4, Claude Code CLI):** \`2/4 (50.0%)\` vs. \`2/4 (50.0%)\` — tie (0 conversions, 0 regressions).
- **Real-world rule:** Always run **TreeDB MCP + Search Skill** (\`treedb-repo-mcp setup\`), and trigger **Task-Scoped Handoff Memory** (\`memory_handoff\` -> \`memory_pack\` scoped to the issue/incident) on context compaction or subagent handoff — never on an arbitrary turn timer.
- **Tokens per successful solve (\`total tokens / solved tasks\`):**
  - **ORCA:** Vanilla burned \`31,275\` tokens spinning on 16-byte \`No matches found\` grep output and failed all 10 converted tasks; TreeDB found the real call graphs (\`76,029\` tokens) and solved all 10 (\`20/22 = 90.9%\` solve rate whenever TreeDB used more tokens than Vanilla).
  - **SWE-bench Verified (N=20):** \`78,184\` vs. \`107,524\` tokens/solve (**-27.3% cheaper per solve**); identical tokens on the 10 issues both solved (\`53.9k\` vs. \`53.3k\`).
  - **Token-Diet v2 (N=8):** \`71,331-71,522\` vs. \`84,280\` tokens/solve (**-15.4% cheaper per solve**); on the 6 tasks both solved, fewer tokens (\`56.8k\` vs. \`60.4k\`), fewer turns (\`8.3\` vs. \`10.2\`), and faster wall-clock (\`18.7 s\` vs. \`22.4 s\`).
- **3-Model × 4-Suite \`--code-only\` Evaluation (N=20: CodeScaleBench, SWE-bench Pro Hard, SWE-PolyBench, LocBench v1; \`5,974 B\` \`tools/list\` vs. \`20,234 B\` full):**
  - **Scoring definition:** \`Mean Score\` is the unweighted 20-task average of \`file_f1\` (on the 15 localization tasks: SWE-bench Pro Hard, SWE-PolyBench, LocBench v1) and \`CodeScaleBench\` \`composite_score\` (on the 5 CodeScaleBench tasks), with \`pass = (score >= 0.50)\`.
  - **\`gemini-4-hydrogen (MEDIUM)\`:** \`16/20 (80%)\` vs. \`15/20 (75%)\`, Mean Score \`0.647\` vs. \`0.620\`, \`-20.9%\` raw tokens (\`163.7k\` vs. \`207.1k\`), \`-25.9%\` tokens/pass (\`204.7k\` vs. \`276.1k\`), \`-29.9%\` turns, \`-20.7%\` wall (\`64.4 s\` vs. \`81.2 s\`).
  - **\`gemini-4-neon (LOW)\` (18/20 tasks on v11; 2/20 retained from v9 after AI Studio monthly spend cap):** \`15/20 (75%)\` vs. \`15/20 (75%)\`, Mean Score \`0.600\` vs. \`0.580\`, \`-30.2%\` raw tokens (\`73.7k\` vs. \`105.5k\`), \`-30.2%\` tokens/pass (\`98.3k\` vs. \`140.7k\`), \`-37.0%\` turns, \`-12.2%\` wall (\`78.8 s\` vs. \`89.7 s\`).
  - **\`gpt-6.2-sol (low, Codex CLI, LocBench v1 re-run on merged 811876e)\`:** \`16/20 (80%)\` vs. \`14/20 (70%)\`, Mean Score \`0.635\` vs. \`0.624\`, \`CodeScale\` chain recall \`0.299\` vs. \`0.225\`, \`-23.4%\` raw tokens (\`133.9k\` vs. \`174.7k\`), \`-32.9%\` tokens/pass (\`167.4k\` vs. \`249.5k\`), \`-10.4%\` wall (\`51.6 s\` vs. \`57.6 s\`).
  - Raw JSON scorecards & harnesses: https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/agent-evals/fast5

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

## 4. Real-Time JSON Analytics & Three Storage Layouts (10M & 1M Bluesky vs. ClickHouse 26.11.6.4)
- **Hybrid Row + Column Sidecars (6/6 wins vs. ClickHouse, cold reopen):** \`0.71-47.27 ms\` default / \`14.15-47.85 ms\` pure scan @ 10M (\`0.20-7.64 ms\` / \`2.86-8.03 ms\` @ 1M) vs. \`28.0-116.0 ms\` (\`13.0-51.0 ms\` @ 1M) ClickHouse, PLUS \`13.7 us\` p50 \`_id\` point reads @ 10M (\`2.2 us\` @ 1M; \`2,805x\` / \`17,087x\` faster than full-column reconstruction) at \`2,267.3 MiB\` (\`2.21 GiB\`) WAL-excluded disk (\`24.27 s\` load + \`2.07 s\` prep).
- **Lossless Column Store (6/6 wins vs. ClickHouse):** \`0.66-47.24 ms\` @ 10M (\`0.17-7.30 ms\` @ 1M) at \`1,070.6 MiB\` (\`1.05 GiB\`) WAL-excluded disk (\`1.08x\` ClickHouse \`988.3 MiB\`) while preserving lossless per-\`_id\` JSON reconstruction (\`38.4 ms\` p50 point read).
- **Row Store (Zero-schema, zero columnar prep):** Slotted \`template-v1\` hits \`8.9 us\` p50 \`_id\` point reads, \`562.1-1,373.5 ms\` 10M scans (\`48.6-111.5 ms\` @ 1M), and \`1.99 GiB\` WAL-excluded disk; raw \`json\` hits \`9.6 us\` p50 and \`775.2-1,599.5 ms\` @ 10M (\`2.08 GiB\`). Packed value-log micro-blocks cut 1M point-read p50 to \`1.9-2.1 us\`.

## 5. Core Storage Engine (1M Scale)
- MongoDB 9.0.8 (1M BSON, 0..32 idx): \`42/42\` fg & settled wins (\`1.61x-3.43x\` fg), \`0.27x-0.35x\` disk \`du\`, \`119/119\` producer scaling wins.
- SQLite WAL (1M docs, 2 idx): \`1,237,317 docs/s\` (\`3.49x\`), \`12.1 B/doc\` compacted (\`12.9x\` smaller than SQLite VACUUM \`156.4 B/doc\`), \`4.94M/s\` concurrent primary reads.
- Vector Search: \`10,853 QPS\` / \`4.87 ms\` p95 vs. Milvus \`2,257 QPS\` (\`4.8x\`, 100k x 128d); \`2,522 QPS\` @ \`97.50%\` recall vs. Qdrant 1.19 \`2,197 QPS\` @ \`95.55%\` (500k x 768d).

## Honest Caveats
- CodeDB (Zig) has the fastest cold indexer (\`0.20 s\` / \`5.33 s\` / \`11.03 s\` / \`105.47 s\`) and fastest warm in-RAM phrase search (\`0.90-5.0 ms\`) when the repo fits comfortably in RAM.
- XERJ ingests small lexical-only BEIR JSONL corpora faster (\`1.1-2.8 s\`) and leads warm HTTP BM25 search on \`treedb-repo-mcp\`/\`gomap\` (\`1.60 / 6.39 ms\`) when AST call graph is not needed.
- ClickHouse loads 10M NDJSON in one \`24.21 s\` command (vs. TreeDB ingest + compaction + \`2.07 s\` columnar prep).
`;

  const docsMd = `# TreeDB & TreeDB for Agents — Documentation

## 1. Install (MCP + Bundled Skills + Client Directives)
\`\`\`sh
curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup          # wires MCP + treedb-repo-mcp-search & treedb-agent-memory skills + directives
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
`;

  const llmsFull = [
    "# TreeDB & TreeDB for Agents — Complete Machine Reference (llms-full.txt)",
    "",
    "Canonical site: https://treedb.dev · Agentic page: https://treedb.dev/agents · Concise index: https://treedb.dev/llms.txt",
    "All pages also support `Accept: text/markdown` content negotiation and direct `.md` URLs (`/index.md`, `/agents.md`, `/engine.md`, `/analytics.md`, `/benchmarks.md`, `/docs.md`).",
    "",
    "---",
    "",
    agentsMd.trim(),
    "",
    "---",
    "",
    engineMd.trim(),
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
    docsMd.trim(),
    "",
  ].join("\n");

  return [
    ["index.md", indexMd],
    ["agents.md", agentsMd],
    ["engine.md", engineMd],
    ["analytics.md", analyticsMd],
    ["benchmarks.md", benchmarksMd],
    ["docs.md", docsMd],
    ["llms-full.txt", llmsFull],
  ];
}

function main() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });
  copyRecursive(PUBLIC_DIR, DIST_DIR);

  const htmlPages = [
    ["index.html", buildHomePage()],
    ["agents/index.html", buildAgentsPage()],
    ["engine/index.html", buildEnginePage()],
    ["analytics/index.html", buildAnalyticsPage()],
    ["benchmarks/index.html", buildBenchmarksPage()],
    ["docs/index.html", buildDocsPage()],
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
