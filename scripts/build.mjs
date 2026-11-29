#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const DIST_DIR = path.join(ROOT, "dist");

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

function renderShell({ title, description, canonicalPath, currentNav, overlayHeader, bodyHtml }) {
  const headerClass = overlayHeader ? "site-header site-header--overlay" : "site-header site-header--utility";
  const canonicalUrl = `https://treedb.dev${canonicalPath}`;
  const ogImage =
    canonicalPath === "/agents"
      ? "https://treedb.dev/images/hero-agents.jpg"
      : "https://treedb.dev/images/hero-engine.jpg";

  const navLink = (href, label, key) =>
    `<a href="${href}"${currentNav === key ? ' aria-current="page"' : ""}>${label}</a>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonicalUrl}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:image" content="${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${ogImage}">
  <meta name="go-import" content="treedb.dev git https://github.com/snissn/treedb">
  <meta name="go-source" content="treedb.dev https://github.com/snissn/treedb https://github.com/snissn/treedb/tree/main{/dir} https://github.com/snissn/treedb/blob/main{/dir}/{file}#L{line}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <header class="${headerClass}">
    <div class="header-inner">
      <a class="brand-mark" href="/">
        <span class="brand-dot" aria-hidden="true"></span>
        <span>TreeDB</span>
      </a>
      <nav class="site-nav" aria-label="Primary">
        ${navLink("/", "Engine", "engine")}
        ${navLink("/agents", "Agents", "agents")}
        ${navLink("/benchmarks", "Benchmarks", "benchmarks")}
        ${navLink("/docs", "Docs", "docs")}
        <a class="nav-ext" href="https://github.com/snissn/treedb-repo-mcp" target="_blank" rel="noopener">GitHub ↗</a>
      </nav>
    </div>
  </header>

  <main>
${bodyHtml}
  </main>

  <footer class="site-footer">
    <div>TreeDB · MIT Licensed · Pure Go Storage &amp; Agent Indexing</div>
    <div class="footer-links">
      <a href="/agents">TreeDB for Agents</a>
      <a href="/benchmarks">Benchmarks</a>
      <a href="/docs">Documentation</a>
      <a href="/llms.txt">llms.txt</a>
      <a href="/install.sh">install.sh</a>
      <a href="https://github.com/snissn/treedb-repo-mcp" target="_blank" rel="noopener">snissn/treedb-repo-mcp</a>
      <a href="https://github.com/snissn/gomap" target="_blank" rel="noopener">snissn/gomap</a>
    </div>
  </footer>
  <script src="/app.js" defer></script>
</body>
</html>
`;
}

function buildEnginePage() {
  const bodyHtml = `
    <section class="hero">
      <div class="hero-media" aria-hidden="true">
        <img src="/images/hero-engine.jpg" alt="" width="1920" height="1080" fetchpriority="high">
        <div class="hero-scrim"></div>
      </div>
      <div class="hero-inner">
        <div class="hero-column">
          <span class="hero-eyebrow">TreeDB Storage Engine</span>
          <h1 class="hero-title">One pure-Go storage engine for KV, documents, lexical text, and vectors.</h1>
          <p class="hero-lead">Copy-on-write B+Tree, persistent value log, and command WAL — embedded directly in your Go binary or served over native and Mongo wire protocols.</p>
          <div class="hero-actions">
            <a class="btn-primary" href="/agents">TreeDB for Agents →</a>
            <a class="link-action" href="/docs#engine-quickstart">Engine Quickstart</a>
            <a class="link-action" href="/benchmarks">Inspect Benchmarks</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section reveal">
      <div class="split">
        <div>
          <div class="eyebrow">Embedded &amp; Wire Interfaces</div>
          <h2 class="section-title" style="margin-top:0.5rem;">Four workloads, one durable storage substrate.</h2>
          <p class="section-sub" style="margin-top:0.95rem;">Run TreeDB in-process with zero CGO dependencies, query secondary scalar, Block-Max WAND text-v2, and quantized vector indexes inside one collection, or expose the same storage engine over TCP.</p>
          <p class="note-line" style="margin-top:1.4rem;">Pre-alpha status: on-disk layouts evolve rapidly. Standalone root module extraction (<code>treedb.dev</code>) is tracked in <a class="link-action" href="https://github.com/snissn/gomap/issues/5972" target="_blank" rel="noopener">snissn/gomap#5972</a>.</p>
        </div>

        <div class="workbench" data-workbench>
          <div class="workbench-tabs">
            <div class="tab-list" role="tablist" aria-label="TreeDB usage modes">
              <button class="tab-btn" role="tab" aria-selected="true" aria-controls="panel-kv" id="tab-kv">Go KV</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-agents" id="tab-agents">Agent MCP</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-wire" id="tab-wire">Wire Servers</button>
            </div>
            <button class="copy-btn" type="button" data-copy-active>Copy</button>
          </div>

          <div class="tab-panel is-active" id="panel-kv" role="tabpanel" aria-labelledby="tab-kv">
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

	if err := db.Set([]byte("commit:head"), []byte("deadbeef2")); err != nil {
		log.Fatal(err)
	}
	val, err := db.Get([]byte("commit:head"))
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(val))
}</code></pre>
          </div>

          <div class="tab-panel" id="panel-agents" role="tabpanel" aria-labelledby="tab-agents">
<pre><code># Install static CGO_ENABLED=0 binary (macOS &amp; Linux, SHA-256 verified)
curl -fsSL https://treedb.dev/install.sh | sh

# Register multiple repositories under one daemon
treedb-repo-mcp repo add ~/dev/repo-a
treedb-repo-mcp repo add ~/dev/repo-b --no-github
treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml

# Commit-pinned query (verifies exact git ref or overlays diff-tree delta)
treedb-repo-mcp query --repo owner/repo-a --ref HEAD "InstalledSnapshotBoundary"</code></pre>
          </div>

          <div class="tab-panel" id="panel-wire" role="tabpanel" aria-labelledby="tab-wire">
<pre><code># Build &amp; run the native wire server (135.3k YCSB run ops/s)
go build -o bin/treedb-native-server ./cmd/treedb-native-server
./bin/treedb-native-server \\
  -dir ./data-native \\
  -profile command_wal_durable \\
  -addr 127.0.0.1:17130

# Or run the Mongo-compatible wire gateway
go build -o bin/treedb-mongo-gateway ./TreeDB/mongo_gateway/server.go
./bin/treedb-mongo-gateway \\
  -dir ./data-mongo \\
  -profile command_wal_durable \\
  -document-format bson \\
  -addr 127.0.0.1:27130</code></pre>
          </div>
        </div>
      </div>
    </section>

    <section class="section reveal">
      <div class="section-head">
        <span class="eyebrow">Storage Architecture</span>
        <h2 class="section-title">Built from the page layout up.</h2>
        <p class="section-sub">Every subsystem is engineered in Go with explicit page, pointer, checksum, and allocation contracts rather than wrapping C++ LSM libraries.</p>
      </div>

      <div class="strata-list">
        <div class="strata-row">
          <div class="strata-idx">01</div>
          <h3 class="strata-name">Copy-on-Write B+Tree &amp; Outer-Leaf Packing</h3>
          <p class="strata-desc">Snapshot-isolated readers without read locks, prefix-compressed keys, and ZSTD K=32 packed outer leaves keeping internal routing trees compact in RAM.</p>
          <div class="strata-metric">22.8 B/doc<span>vs. 156.7 B/doc SQLite VACUUM</span></div>
        </div>

        <div class="strata-row">
          <div class="strata-idx">02</div>
          <h3 class="strata-name">Persistent Value Log &amp; Reachability GC</h3>
          <p class="strata-desc">Decoupled append-only value storage with pointer stability across checkpoints, online reachability garbage collection, and full compaction.</p>
          <div class="strata-metric">1.690 GiB<span>vs. 2.108 GiB PebbleDB (application.db)</span></div>
        </div>

        <div class="strata-row">
          <div class="strata-idx">03</div>
          <h3 class="strata-name">Block-Max WAND Text-v2 &amp; Quantized HNSW</h3>
          <p class="strata-desc">Native code-aware BM25F, streaming exact-phrase search, and persisted column-graph HNSW with scalar u8 candidate generation + FP32 rerank at 0 B/op.</p>
          <div class="strata-metric">15,571 QPS<span>10k × 1536 @ 0.9828 recall@10</span></div>
        </div>

        <div class="strata-row">
          <div class="strata-idx">04</div>
          <h3 class="strata-name">Command WAL &amp; Wire Gateways</h3>
          <p class="strata-desc">Segmented checksummed redo recovery backing raw KV, indexed collections, native TCP wire servers, and a Mongo-compatible BSON gateway.</p>
          <div class="strata-metric">135,319 ops/s<span>vs. 26,494 ops/s MongoDB 8 (YCSB)</span></div>
        </div>
      </div>
    </section>

    <section class="section reveal">
      <div class="section-head">
        <span class="eyebrow">Measured Performance</span>
        <h2 class="section-title">Scoped, reproducible benchmarks — caveats included.</h2>
        <p class="section-sub">Each row links to its exact workload profile, durability setting, and reproduction harness.</p>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Workload</th>
              <th>Durability / Profile</th>
              <th class="num">TreeDB</th>
              <th class="num">Comparator</th>
              <th>Headline Delta</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>YCSB Server Run (100k docs, 16 threads)</td>
              <td class="mono">command_wal_durable</td>
              <td class="num"><strong>135,319 ops/s</strong> (367 µs p99)</td>
              <td class="num">26,494 ops/s (MongoDB 8)</td>
              <td><strong>5.1× higher throughput</strong>, 3.5× lower p99</td>
            </tr>
            <tr>
              <td>Indexed Collection Insert (100k docs, 2 idx)</td>
              <td class="mono">command_wal_relaxed</td>
              <td class="num"><strong>746,269 docs/s</strong> (22.8 B/doc)</td>
              <td class="num">385,654 docs/s (SQLite WAL, 156.7 B/doc)</td>
              <td><strong>1.9× faster ingest</strong>, 6.9× smaller compacted</td>
            </tr>
            <tr>
              <td>Vector HNSW Search (10k × 1536, c=8)</td>
              <td class="mono">scalar_u8 rerank32</td>
              <td class="num"><strong>15,571 QPS</strong> (0.9828 recall@10)</td>
              <td class="num">1,864 QPS (pgvector HNSW, 0.9859)</td>
              <td><strong>8.4× higher QPS</strong>; exact FP32 hits 9,386 QPS</td>
            </tr>
            <tr>
              <td>Agent Repo + GitHub Search (1.06 GiB + 500 PRs)</td>
              <td class="mono">command_wal_durable</td>
              <td class="num"><strong>153 MiB RSS</strong> (6.6 ms p50)</td>
              <td class="num">2.73 GiB RSS (XERJ, 120 ms p50)</td>
              <td><strong>18.3× less RAM</strong>, 6.2× faster ingest, 0% bot leaks</td>
            </tr>
            <tr>
              <td>Agent Token-Diet A/B (15 coding tasks)</td>
              <td class="mono">ref-pinned MCP JSON</td>
              <td class="num"><strong>19,228 tokens</strong> (14/15 hit@1)</td>
              <td class="num">279,081 tokens (grep + top-3 read)</td>
              <td><strong>14.5× fewer tokens (-93.1%)</strong>, 0 stale reads</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line">Full host configurations, non-durable vs. WAL-durable notes, and workload trade-offs are documented on <a class="link-action" href="/benchmarks">/benchmarks</a>.</p>
    </section>

    <section class="section section--tight reveal">
      <div class="cta-band">
        <div class="cta-col">
          <div class="eyebrow">For AI Coding Agents</div>
          <h3>Stop feeding stale branches and 20k-token file dumps to your agent.</h3>
          <p>Install <code>treedb-repo-mcp</code> or <code>@snissn/pi-treedb</code> for commit-verified code search, pure-Go AST symbols, GitHub history, and code-linked memory in one 48 MiB idle-RAM binary.</p>
          <a class="btn-primary" href="/agents">Explore TreeDB for Agents →</a>
        </div>
        <div class="cta-col">
          <div class="eyebrow">For Go Systems Engineers</div>
          <h3>Embed TreeDB or run the wire servers.</h3>
          <p>Read the durability profile guide, Go KV quickstart, and architecture notes — or inspect the standalone module extraction roadmap.</p>
          <a class="link-action" href="/docs">Read Documentation →</a>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    title: "TreeDB — Pure-Go Storage Engine for KV, Text, Vectors & AI Agents",
    description:
      "Copy-on-write B+Tree, persistent value log, command WAL, Block-Max WAND full-text, quantized vector search, and commit-exact MCP search for coding agents.",
    canonicalPath: "/",
    currentNav: "engine",
    overlayHeader: true,
    bodyHtml,
  });
}

function buildAgentsPage() {
  const installCmd = "curl -fsSL https://treedb.dev/install.sh | sh";
  const llmsPrompt = "Follow https://treedb.dev/llms.txt to install and configure treedb-repo-mcp for this workspace.";

  const bodyHtml = `
    <section class="hero">
      <div class="hero-media" aria-hidden="true">
        <img src="/images/hero-agents.jpg" alt="" width="1920" height="1080" fetchpriority="high">
        <div class="hero-scrim"></div>
      </div>
      <div class="hero-inner">
        <div class="hero-column">
          <span class="hero-eyebrow">TreeDB for Agents · MCP + Pi</span>
          <h1 class="hero-title">Commit-exact code search, AST symbols, and memory in one 48 MiB binary.</h1>
          <p class="hero-lead">Pass <code>ref=&lt;sha&gt;</code> to verify your exact feature-branch commit in memory — no JVM, no ClickHouse cluster, no stale-index drift.</p>
          <div class="cmd-bar">
            <code><span class="cmd-prompt">$</span>${installCmd}</code>
            <button class="copy-btn" type="button" data-copy-text="${installCmd}">Copy</button>
          </div>
          <div class="hero-actions">
            <a class="btn-primary" href="#connect">Connect Claude / Pi / Codex →</a>
            <a class="link-action" href="/benchmarks#agent-suites">Token-Diet &amp; XERJ Benchmarks</a>
            <a class="link-action" href="/llms.txt">llms.txt</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section reveal">
      <div class="split">
        <div>
          <div class="eyebrow">Why Agents Distrust Search</div>
          <h2 class="section-title" style="margin-top:0.5rem;">Feature branches move faster than background indexers.</h2>
          <p class="section-sub" style="margin-top:0.95rem;">When an agent works three commits ahead of <code>main</code> in a git worktree, ordinary RAG/MCP servers silently return symbols from the wrong commit — forcing agents back to slow, context-bloating <code>read_file</code> loops.</p>
          <p class="section-sub" style="margin-top:0.95rem;"><code>treedb-repo-mcp</code> solves this fail-closed: pass <code>ref="HEAD"</code> (or any commit SHA). It computes the exact <code>git diff-tree</code> delta against the clean indexed base, masks modified paths, overlays commit-exact <code>git cat-file</code> blobs in RAM, and proves it in every response.</p>
        </div>

        <div class="workbench" data-workbench>
          <div class="workbench-tabs">
            <div class="tab-list" role="tablist" aria-label="Agent primitives">
              <button class="tab-btn" role="tab" aria-selected="true" aria-controls="panel-overlay" id="tab-overlay">Commit Overlay (ref)</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-memory" id="tab-memory">Code-Linked Memory</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-multirepo" id="tab-multirepo">Multi-Repo Daemon</button>
            </div>
            <button class="copy-btn" type="button" data-copy-active>Copy</button>
          </div>

          <div class="tab-panel is-active" id="panel-overlay" role="tabpanel" aria-labelledby="tab-overlay">
<pre><code>// Tool call: find_symbol({ repo: "snissn/gomap", ref: "deadbeef2", name: "OpenVectorIndexSearcher" })
{
  "snapshot": {
    "verified_commit": "deadbeef291c04a8e71f3b2094c8e110a94f102c",
    "base_commit":     "6d962db6bf9e5d681c5a8f63e5b9f78e14aa4f87",
    "overlay_files":   3,
    "drift":           false
  },
  "results": [
    {
      "path": "TreeDB/collections/vector_index_search.go",
      "kind": "func",
      "start_line": 84,
      "end_line": 129
    }
  ]
}</code></pre>
          </div>

          <div class="tab-panel" id="panel-memory" role="tabpanel" aria-labelledby="tab-memory">
<pre><code>// Recall architectural decisions — automatically warns when linked code changed!
// Tool call: memory_recall({ query: "batch bypass threshold", ref: "HEAD" })
{
  "memories": [
    {
      "kind": "decision",
      "title": "Link batch bypass threshold to FlushThreshold",
      "linked_paths": ["TreeDB/caching/db.go"],
      "linked_commit_sha": "7cf512a...",
      "stale_code_warning": true,
      "changed_paths": ["TreeDB/caching/db.go"]
    }
  ]
}</code></pre>
          </div>

          <div class="tab-panel" id="panel-multirepo" role="tabpanel" aria-labelledby="tab-multirepo">
<pre><code># ~/.config/treedb-mcp/repos.toml — one daemon across all active repos
http_addr = "127.0.0.1:7337"

[defaults]
git_poll_interval = "60s"
github_poll_interval = "60s"

[[repos]]
name = "snissn/gomap"
path = "/Users/dev/snissn/gomap"

[[repos]]
name = "snissn/physics"
path = "/Users/dev/snissn/physics"</code></pre>
          </div>
        </div>
      </div>
    </section>

    <section class="section reveal">
      <div class="section-head">
        <span class="eyebrow">Empirical Proof · Zero Embeddings Required</span>
        <h2 class="section-title">14.5× fewer context tokens. 95%–98% of hybrid RAG wall time is embedding overhead.</h2>
        <p class="section-sub">Out of the box, <code>treedb-repo-mcp</code> runs pure lexical BM25F + Block-Max WAND exact phrase + pure-Go AST symbols with zero external models. Optional GPU embeddings plug in via any OpenAI-compatible endpoint when needed.</p>
      </div>

      <div class="strata-list" style="margin-bottom:2.75rem;">
        <div class="strata-row">
          <div class="strata-idx">A/B</div>
          <h3 class="strata-name">Agent Token-Diet Suite (15 Tasks)</h3>
          <p class="strata-desc">Measured using exact production indented MCP JSON responses against <code>git grep</code> + whole-file reads across AST definitions, code search, phrase archaeology, and historical tag overlays.</p>
          <div class="strata-metric">-93.1% tokens<span>19,228 vs. 279,081 (top-3 read) · 14/15 hit@1</span></div>
        </div>
        <div class="strata-row">
          <div class="strata-idx">LEX</div>
          <h3 class="strata-name">Linux v6.12 &amp; Rust Exact Phrase</h3>
          <p class="strata-desc">Streaming Block-Max WAND phrase verification and code-aware camelCase/snake_case tokenization under durable Command WAL.</p>
          <div class="strata-metric">200×–479× faster<span>2.3 ms vs. 454 ms phrase · 204 MiB vs. 5.21 GiB RSS</span></div>
        </div>
        <div class="strata-row">
          <div class="strata-idx">HYB</div>
          <h3 class="strata-name">BEIR Retrieval Quality (NFCorpus, SciFact, FiQA)</h3>
          <p class="strata-desc">6-for-6 Lexical and Hybrid nDCG@10 sweep against <code>xerj v1.0.0-rc.105</code> using the identical local GPU <code>BAAI/bge-m3</code> embedding server.</p>
          <div class="strata-metric">24.4× faster p50<span>65.1 ms vs. 1,588 ms on FiQA-2018 (57.6k docs)</span></div>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Corpus</th>
              <th class="num">TreeDB Lexical (Default, No GPU)</th>
              <th class="num">TreeDB Hybrid (bge-m3 GPU)</th>
              <th class="num">Added Hybrid Overhead</th>
              <th class="num">XERJ Lexical → Hybrid</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Linux Kernel Featherweight (7.1 MiB, 284 files)</td>
              <td class="num"><strong>1.78 s</strong> (12.4 MiB, 2.3 ms p50)</td>
              <td class="num">82.05 s (3,052 embeds)</td>
              <td class="num">97.8%</td>
              <td class="num">5.96 s → 91.27 s (17,774 embeds)</td>
            </tr>
            <tr>
              <td>Linux Kernel Welterweight (182.6 MiB, 21.6k files)</td>
              <td class="num"><strong>57.98 s</strong> (294.6 MiB, 6.2 ms p50)</td>
              <td class="num">2,177.7 s (~1.03 GiB RSS)</td>
              <td class="num">97.3%</td>
              <td class="num">81.30 s → 2,395.7 s (DNF @ 6–8 GiB cap)</td>
            </tr>
            <tr>
              <td>BEIR FiQA-2018 (57,638 docs)</td>
              <td class="num">23.00 s (122.6 MiB, 18.7 ms p50)</td>
              <td class="num"><strong>433.41 s</strong> (65.1 ms p50)</td>
              <td class="num">94.7%</td>
              <td class="num">2.81 s → 451.14 s (1,588 ms p50)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line">Honest trade-offs: XERJ ingests small lexical-only BEIR JSONL corpora faster (1.1–2.8 s) and leads warm cached single-index BM25 QPS at 183 MiB. Full breakdown on <a class="link-action" href="/benchmarks">/benchmarks</a>.</p>
    </section>

    <section class="section reveal" id="connect">
      <div class="split">
        <div>
          <div class="eyebrow">30-Second Harness Setup</div>
          <h2 class="section-title" style="margin-top:0.5rem;">Drop into Claude Code, Pi, Codex, or Cursor.</h2>
          <p class="section-sub" style="margin-top:0.95rem;">Or paste one line into any coding agent and let it configure your workspace automatically via <code>llms.txt</code>:</p>
          <div class="cmd-bar" style="margin-top:1.25rem;">
            <code>${llmsPrompt}</code>
            <button class="copy-btn" type="button" data-copy-text="${llmsPrompt}">Copy</button>
          </div>
          <div style="margin-top:1.25rem; display:flex; gap:1.25rem; flex-wrap:wrap;">
            <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp" target="_blank" rel="noopener">GitHub Repository ↗</a>
            <a class="link-action" href="https://www.npmjs.com/package/@snissn/pi-treedb" target="_blank" rel="noopener">@snissn/pi-treedb on npm ↗</a>
          </div>
        </div>

        <div class="workbench" data-workbench>
          <div class="workbench-tabs">
            <div class="tab-list" role="tablist" aria-label="Client configurations">
              <button class="tab-btn" role="tab" aria-selected="true" aria-controls="panel-pi" id="tab-pi">Pi Extension</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-claude" id="tab-claude">Claude Code</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-codex" id="tab-codex">Codex / Cursor</button>
            </div>
            <button class="copy-btn" type="button" data-copy-active>Copy</button>
          </div>

          <div class="tab-panel is-active" id="panel-pi" role="tabpanel" aria-labelledby="tab-pi">
<pre><code># Install official Pi extension (auto-HEAD ref pinning, [STALE CODE] memory badges, OTel spans)
curl -fsSL https://treedb.dev/install.sh | sh
pi install npm:@snissn/pi-treedb

# Inside Pi: inspect session query &amp; drift telemetry
/treedb-stats</code></pre>
          </div>

          <div class="tab-panel" id="panel-claude" role="tabpanel" aria-labelledby="tab-claude">
<pre><code># Install binary &amp; register workspace with Claude Code
curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml

claude mcp add treedb -- treedb-repo-mcp mcp --config ~/.config/treedb-mcp/repos.toml</code></pre>
          </div>

          <div class="tab-panel" id="panel-codex" role="tabpanel" aria-labelledby="tab-codex">
<pre><code>{
  "mcpServers": {
    "treedb": {
      "command": "treedb-repo-mcp",
      "args": ["mcp", "--config", "~/.config/treedb-mcp/repos.toml"]
    }
  }
}</code></pre>
          </div>
        </div>
      </div>
    </section>
  `;

  return renderShell({
    title: "TreeDB for Agents — Commit-Exact Code Search, AST Symbols & Memory",
    description:
      "Local-first MCP server and Pi extension backed by TreeDB: commit-pinned fail-closed overlay search, pure-Go AST symbols, GitHub history, and code-linked agent memory in 48 MiB idle RAM.",
    canonicalPath: "/agents",
    currentNav: "agents",
    overlayHeader: true,
    bodyHtml,
  });
}

function buildBenchmarksPage() {
  const bodyHtml = `
    <div class="utility-top">
      <div class="eyebrow">Reproducible Evidence Ledger</div>
      <h1>Benchmarks &amp; Scoped Caveats</h1>
      <p>Every figure below comes from a checked-in harness with explicit durability profiles, dataset sizes, and trade-offs. Filter by workload family to inspect raw numbers and reproduction commands.</p>
      <div class="filter-bar" role="toolbar" aria-label="Filter benchmark suites">
        <button class="filter-chip" type="button" data-suite-filter="all" aria-pressed="true">All Suites</button>
        <button class="filter-chip" type="button" data-suite-filter="token-diet" aria-pressed="false">Agent Token-Diet A/B</button>
        <button class="filter-chip" type="button" data-suite-filter="xerj" aria-pressed="false">vs. XERJ (5 Suites)</button>
        <button class="filter-chip" type="button" data-suite-filter="engine" aria-pressed="false">Core Engine (YCSB / SQLite / Vector / Density)</button>
      </div>
    </div>

    <div class="kpi-strip">
      <div class="kpi-cell">
        <div class="kpi-label">Agent Context Reduction</div>
        <div class="kpi-value">14.5×</div>
        <div class="kpi-sub">-93.1% vs. grep + top-3 read_file</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-label">Idle MCP Daemon RSS</div>
        <div class="kpi-value">47 MiB</div>
        <div class="kpi-sub">vs. 346 MiB–5.21 GiB comparator RSS</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-label">YCSB Durable Run</div>
        <div class="kpi-value">135.3k/s</div>
        <div class="kpi-sub">vs. 26.5k/s MongoDB 8 (16 threads)</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-label">Compacted Collection Size</div>
        <div class="kpi-value">22.8 B</div>
        <div class="kpi-sub">per indexed doc vs. 156.7 B SQLite</div>
      </div>
    </div>

    <section class="section section--tight" id="agent-suites" data-suite="token-diet">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 01 · Agent Token-Diet A/B</span>
        <h2 class="section-title" style="font-size:1.55rem;">Commit-Pinned MCP vs. Raw <code>git grep</code> + <code>read_file</code></h2>
        <p class="section-sub">15 deterministic repository tasks (AST symbol definitions + targeted line context, code search, exact-phrase archaeology, and historical <code>v0.2.0</code> commit-pinned overlay queries) measured using exact production indented MCP JSON responses.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Strategy</th>
              <th class="num">Total Payload Bytes</th>
              <th class="num">Est. Tokens (bytes/4)</th>
              <th class="num">Reduction</th>
              <th class="num">hit@1</th>
              <th class="num">hit@5</th>
              <th class="num">Verified Zero-Drift</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>treedb-repo-mcp (ref-pinned)</strong></td>
              <td class="num">76,912 B</td>
              <td class="num"><strong>19,228</strong></td>
              <td class="num"><strong>Baseline</strong></td>
              <td class="num"><strong>14 / 15</strong></td>
              <td class="num"><strong>15 / 15</strong></td>
              <td class="num"><strong>15 / 15 (drift=false)</strong></td>
            </tr>
            <tr>
              <td><code>git grep</code> + Top-1 <code>read_file</code></td>
              <td class="num">518,520 B</td>
              <td class="num">129,630</td>
              <td class="num">6.74× (-85.2%)</td>
              <td class="num">8 / 15</td>
              <td class="num">12 / 15</td>
              <td class="num">Worktree-only</td>
            </tr>
            <tr>
              <td><code>git grep</code> + Top-3 <code>read_file</code></td>
              <td class="num">1,116,324 B</td>
              <td class="num">279,081</td>
              <td class="num"><strong>14.51× (-93.1%)</strong></td>
              <td class="num">8 / 15</td>
              <td class="num">12 / 15</td>
              <td class="num">Worktree-only</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line">Reproduce: <code>go run ./cmd/token-diet-bench --repo . --tasks benchmarks/token-diet/tasks.json</code> in <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/token-diet" target="_blank" rel="noopener">benchmarks/token-diet</a>.</p>
    </section>

    <section class="section section--tight" data-suite="xerj">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 02 · Bare-Metal NVMe Comparison</span>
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
              <td class="mono">5.21 s · 0.9808 MRR@10 · 2.7 ms p50 · 204 MiB RSS</td>
              <td class="mono">5.43 s · 0.6023 MRR@10 · 167 ms p50 · 5.21 GiB RSS</td>
              <td><strong>62× faster cold p50</strong>, 26× less RSS, +63% phrase MRR@10</td>
            </tr>
            <tr>
              <td>Perf-Gate &amp; 120s Idle</td>
              <td>100.4 MiB code + markdown</td>
              <td class="mono">30.2 s · 133.6 MiB disk · 8.4 ms · 47 MiB idle RSS</td>
              <td class="mono">53.2 s · 192.9 MiB disk · 34.0 ms · 346 MiB idle RSS</td>
              <td><strong>1.76× faster ingest</strong>, 7.3× less idle RSS, -31% disk</td>
            </tr>
            <tr>
              <td>BEIR Public Retrieval</td>
              <td>NFCorpus, SciFact, FiQA-2018 (57.6k)</td>
              <td class="mono">6/6 nDCG@10 wins · FiQA 65.1 ms hybrid p50</td>
              <td class="mono">0/6 nDCG@10 wins · FiQA 1,588 ms hybrid p50</td>
              <td><strong>6-for-6 Lexical + Hybrid sweep</strong>, 24.4× faster FiQA hybrid</td>
            </tr>
            <tr>
              <td>Linux Kernel v6.12</td>
              <td>Featherweight (7.1 MiB) &amp; Welterweight (182.6 MiB)</td>
              <td class="mono">1.78 s / 57.98 s lex · 2.3 ms / 25.4 ms phrase</td>
              <td class="mono">5.96 s / 81.30 s lex · 454 ms / 12.2 s phrase</td>
              <td><strong>200×–479× faster exact phrase</strong>; XERJ hybrid DNF @ 6–8 GiB cap</td>
            </tr>
            <tr>
              <td>Home Turf (Repo + GitHub)</td>
              <td>1.06 GiB repo + 500 issues/PRs (2,274 comments)</td>
              <td class="mono">37.9 s · 181.5 MiB · 153 MiB RSS · 0% bot leaks</td>
              <td class="mono">234.6 s · 871.4 MiB · 2.73 GiB RSS · 20.8% bot leaks</td>
              <td><strong>6.19× faster ingest</strong>, 18.3× less RSS, native bot filtering</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Scoped caveats &amp; XERJ strengths:</strong> XERJ ingests small lexical-only BEIR JSONL corpora faster (1.1–2.8 s vs. 2.3–23.0 s), produces smaller lexical-only BEIR/CSV/JSONL indexes, and leads warm cached single-index BM25 QPS at 183 MiB. Full scorecards: <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/vs-xerj" target="_blank" rel="noopener">benchmarks/vs-xerj</a>.</p>
    </section>

    <section class="section section--tight" data-suite="engine">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 03 · Core Storage Engine</span>
        <h2 class="section-title" style="font-size:1.55rem;">TreeDB vs. MongoDB 8, SQLite, PebbleDB, USearch &amp; pgvector</h2>
        <p class="section-sub">Scoped engine benchmarks across wire servers, indexed document collections, HNSW vector search, and offline B+Tree compaction.</p>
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
              <td>YCSB Loopback TCP</td>
              <td>100k BSON docs, 16 threads, <code>command_wal_durable</code></td>
              <td class="num"><strong>83,217 load / 135,319 run ops/s</strong></td>
              <td class="num">38,755 load / 26,494 run ops/s (MongoDB 8)</td>
              <td>TreeDB Mongo gateway achieves 68,218 load / 80,628 run ops/s</td>
            </tr>
            <tr>
              <td>Indexed Collection Insert</td>
              <td>100k docs, batch 16k, 2 secondary indexes</td>
              <td class="num"><strong>746,269 docs/s</strong> · 22.8 B/doc</td>
              <td class="num">385,654 docs/s · 156.7 B/doc (SQLite WAL)</td>
              <td><code>template-v1</code> with outer leaves in value log; <code>command_wal_relaxed</code></td>
            </tr>
            <tr>
              <td>Secondary Index Reads</td>
              <td>Unique / non-unique secondary lookups</td>
              <td class="num"><strong>845,785 / 257,356 ops/s</strong></td>
              <td class="num">484,574 / 68,815 ops/s (SQLite native)</td>
              <td>Single benchmark-driver rows; concurrent mixed reads hit 2.96M ops/s</td>
            </tr>
            <tr>
              <td>Vector 10k × 1536 (topK=10)</td>
              <td>Apple M3, M=16, ef=128, c=8</td>
              <td class="num"><strong>15,571 QPS</strong> (0.9828 recall)</td>
              <td class="num">1,864 QPS (pgvector, 0.9859) · 6,259 QPS (USearch, 0.8938)</td>
              <td>USearch is pure in-memory ANN; TreeDB &amp; pgvector are persisted storage</td>
            </tr>
            <tr>
              <td>Celestia <code>application.db</code></td>
              <td>Offline full compaction</td>
              <td class="num"><strong>1.690 GiB</strong></td>
              <td class="num">2.108 GiB (Pebble) · 2.221 GiB (goleveldb)</td>
              <td><code>CompactStorageFull</code> + offline index vacuum</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `;

  return renderShell({
    title: "Benchmarks — TreeDB & TreeDB for Agents",
    description:
      "Reproducible bare-metal benchmarks for TreeDB and treedb-repo-mcp against XERJ, git grep + read_file, MongoDB 8, SQLite, PebbleDB, USearch, and pgvector.",
    canonicalPath: "/benchmarks",
    currentNav: "benchmarks",
    overlayHeader: false,
    bodyHtml,
  });
}

function buildDocsPage() {
  const bodyHtml = `
    <div class="utility-top">
      <div class="eyebrow">Developer Reference</div>
      <h1>Documentation</h1>
      <p>Operational setup for <code>treedb-repo-mcp</code>, <code>@snissn/pi-treedb</code>, commit-pinned overlays, code-linked agent memory, and the Go TreeDB storage engine.</p>
    </div>

    <div class="docs-layout">
      <aside class="docs-nav" aria-label="Documentation sections">
        <a href="#install">1. Install &amp; Binary Verification</a>
        <a href="#multirepo">2. Multi-Repo Control Plane</a>
        <a href="#commit-pinning">3. Commit-Pinned Queries (ref)</a>
        <a href="#agent-memory">4. Code-Linked Memory</a>
        <a href="#pi-extension">5. Pi Extension &amp; OTel</a>
        <a href="#engine-quickstart">6. Go Engine &amp; Profiles</a>
      </aside>

      <article class="docs-article">
        <section id="install">
          <h2>1. Install &amp; Binary Verification</h2>
          <p>Prebuilt static <code>CGO_ENABLED=0</code> binaries are published for <code>darwin/arm64</code>, <code>darwin/amd64</code>, <code>linux/arm64</code>, and <code>linux/amd64</code>. The POSIX installer verifies <code>SHA256SUMS</code> via <code>sha256sum</code>, <code>shasum</code>, or <code>openssl</code> before placing the binary in <code>~/.local/bin</code>:</p>
<pre><code>curl -fsSL https://treedb.dev/install.sh | sh

# Pin a specific release or custom install path:
TREEDB_MCP_VERSION=v0.2.0 TREEDB_MCP_INSTALL_DIR=/usr/local/bin \\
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
          <h2>3. Commit-Pinned Fail-Closed Queries (<code>ref</code>)</h2>
          <p>Pass <code>ref</code> (commit SHA, branch, or tag) to <code>search</code>, <code>search_code</code>, <code>phrase_search</code>, <code>find_symbol</code>, <code>get_file_context</code>, or CLI <code>query --ref</code>:</p>
          <ul>
            <li><strong>Zero-cost fast path:</strong> When the clean indexed base commit equals <code>ref</code>, queries execute directly against TreeDB with zero overlay overhead.</li>
            <li><strong>Exact delta overlay:</strong> When <code>ref</code> is ahead or on another branch/tag, <code>treedb-repo-mcp</code> computes <code>git diff-tree</code>, masks modified/deleted base paths, and overlays exact <code>git cat-file</code> blobs in memory.</li>
            <li><strong>Fail-closed safety:</strong> Invalid refs, dirty bases, or diffs exceeding <code>500</code> files / <code>32 MiB</code> return an explicit error rather than silently returning drifted code.</li>
          </ul>
        </section>

        <section id="agent-memory">
          <h2>4. Code-Linked Agent Memory (<code>agent_memories</code>)</h2>
          <p>Store architectural facts, decisions, and gotchas directly inside TreeDB with <code>memory_retain</code>, <code>memory_recall</code>, and <code>memory_invalidate</code>:</p>
          <ul>
            <li><strong>Automatic code-drift detection:</strong> Memories linked via <code>linked_paths</code> and <code>linked_commit_sha</code> are checked against <code>ref</code> on recall and surface <code>stale_code_warning: true</code> + <code>changed_paths</code> whenever those files move.</li>
            <li><strong>Secret-scanning gate:</strong> Rejects AWS keys, GitHub tokens, JWTs, PEM private keys, and high-entropy credentials across body, title, namespace, and tags before persistence.</li>
          </ul>
        </section>

        <section id="pi-extension">
          <h2>5. Pi Extension (<code>@snissn/pi-treedb</code>) &amp; OpenTelemetry</h2>
          <p>Install the native Pi package from npm to get workspace-scoped auto-<code>HEAD</code> pinning, prompt-cache-safe first-turn memory recall, <code>[STALE CODE]</code> prefix badges, <code>/treedb-stats</code>, and <code>pi-otel</code> spans:</p>
<pre><code>pi install npm:@snissn/pi-treedb</code></pre>
        </section>

        <section id="engine-quickstart" style="border-bottom:0; margin-bottom:0; padding-bottom:0;">
          <h2>6. Go Storage Engine &amp; Module Path</h2>
          <p><code>treedb.dev</code> already serves vanity <code>go-import</code> metadata pointing to <code>github.com/snissn/treedb</code> in preparation for the standalone root-module cutover (<a class="link-action" href="https://github.com/snissn/gomap/issues/5972" target="_blank" rel="noopener">snissn/gomap#5972</a>). While active pre-cutover work finishes in <code>snissn/gomap</code>, import <code>github.com/snissn/gomap/TreeDB</code>:</p>
<pre><code>opts := treedb.OptionsFor(treedb.ProfileCommandWALDurable, "./data")
db, err := treedb.Open(opts)
if err != nil {
	log.Fatal(err)
}
defer db.Close()</code></pre>
          <p>Public durability profiles: <code>ProfileCommandWALDurable</code> (recommended server default), <code>ProfileCommandWALRelaxed</code> (high-throughput ingest), and <code>ProfileBench</code> (no-WAL ceiling).</p>
        </section>
      </article>
    </div>
  `;

  return renderShell({
    title: "Documentation — TreeDB & TreeDB for Agents",
    description:
      "Setup and reference documentation for treedb-repo-mcp, @snissn/pi-treedb, commit-pinned git overlays, code-linked agent memory, and the Go TreeDB storage engine.",
    canonicalPath: "/docs",
    currentNav: "docs",
    overlayHeader: false,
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
        <a class="btn-primary" href="/">TreeDB Engine →</a>
        <a class="link-action" href="/agents">TreeDB for Agents</a>
        <a class="link-action" href="/docs">Documentation</a>
      </div>
    </section>
  `;

  return renderShell({
    title: "404 — TreeDB",
    description: "Page not found on treedb.dev.",
    canonicalPath: "/404",
    currentNav: "",
    overlayHeader: false,
    bodyHtml,
  });
}

function main() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });
  copyRecursive(PUBLIC_DIR, DIST_DIR);

  const pages = [
    ["index.html", buildEnginePage()],
    ["agents/index.html", buildAgentsPage()],
    ["benchmarks/index.html", buildBenchmarksPage()],
    ["docs/index.html", buildDocsPage()],
    ["404.html", buildNotFoundPage()],
  ];

  for (const [relPath, html] of pages) {
    const outPath = path.join(DIST_DIR, relPath);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, "utf-8");
  }

  console.log(`Built ${pages.length} HTML pages + static assets into ${DIST_DIR}`);
}

main();
