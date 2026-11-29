#!/usr/bin/env node
// Static site generator for treedb.dev — Direction A ("Datasheet").
// See BRAND_GUIDE.md for the design system these pages implement.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE, ENGINE_LEDGER, AGENTS_LEDGER, COMPRESSION_PAIRS, ENGINE_PAIRS, TOKEN_PAIRS, XERJ_PAIRS } from "./site-data.mjs";
import { markM1, wordmark, heroFigure, writePathFigure, compressionFigure, overlayFigure, OVERLAY_REFS, missingLeafMark, esc } from "./figures.mjs";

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

const code = (s) => esc(s.replace(/^\n/, "").replace(/\s+$/, ""));

// ---------------------------------------------------------------------------
// Shell
// ---------------------------------------------------------------------------

function renderShell({ title, description, canonicalPath, currentNav, theme = "engine", bodyHtml }) {
  const canonicalUrl = `${SITE.origin}${canonicalPath}`;
  const ogImage = `${SITE.origin}/${theme === "agents" ? "og-agents.png" : "og-engine.png"}`;
  const ghHref = theme === "agents" ? SITE.agentsRepo : SITE.engineRepo;
  const navLink = (href, label, key, cls = "") =>
    `<a href="${href}"${cls ? ` class="${cls}"` : ""}${currentNav === key ? ' aria-current="page"' : ""}>${label}</a>`;

  return `<!doctype html>
<html lang="en" data-theme="${theme}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="${theme === "agents" ? "#0E0F11" : "#F2F0EA"}">
  <link rel="canonical" href="${canonicalUrl}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="treedb">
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
  <link rel="preload" href="/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/ibm-plex-mono-400-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="hdr">
    <div class="hdr-in">
      <a class="brand" href="/" aria-label="treedb home">${markM1({ size: 24, pin: theme === "agents", title: "" })}${wordmark()}</a>
      <nav class="nav" aria-label="Primary">
        ${navLink("/", "Engine", "engine", "nav-engine")}
        ${navLink("/agents", "Agents", "agents")}
        ${navLink("/benchmarks", "Benchmarks", "benchmarks")}
        ${navLink("/docs", "Docs", "docs")}
        <a class="nav-gh" href="${ghHref}" rel="noopener">GitHub&nbsp;↗</a>
      </nav>
    </div>
  </header>

  <main id="main">
${bodyHtml}
  </main>

  <footer class="ftr">
    <div class="ftr-in wrap">
      <div class="ftr-brand">
        <a class="brand" href="/" aria-label="treedb home">${markM1({ size: 22, title: "" })}${wordmark()}</a>
        <p>Compressed copy-on-write B+Tree storage engine. MIT licensed · pre-alpha.</p>
      </div>
      <nav class="ftr-cols" aria-label="Footer">
        <div><h3>Engine</h3><a href="/">Overview</a><a href="/benchmarks">Benchmarks</a><a href="/docs">Documentation</a><a href="${SITE.engineRepo}" rel="noopener">snissn/gomap ↗</a></div>
        <div><h3>Agents</h3><a href="/agents">TreeDB for Agents</a><a href="/llms.txt">llms.txt</a><a href="/install.sh">install.sh</a><a href="${SITE.agentsRepo}" rel="noopener">treedb-repo-mcp ↗</a></div>
        <div><h3>Packages</h3><a href="${SITE.piPackage}" rel="noopener">@snissn/pi-treedb ↗</a><a href="${SITE.extractionIssue}" rel="noopener">treedb.dev module · #5972 ↗</a></div>
      </nav>
    </div>
  </footer>
  <script src="/app.js" defer></script>
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// Shared components
// ---------------------------------------------------------------------------

function ledger(items, label) {
  const cells = items
    .map((it) => {
      const max = Math.max(it.us.v, it.them.v);
      const w = (v) => Math.max(1.2, (v / max) * 100).toFixed(1);
      return `
        <div class="lcell" role="listitem">
          <div class="lc-top"><b>${it.vs}</b><span>${it.scope}</span></div>
          <div class="lc-ratio"><b>${it.ratio}</b><span>${it.unit}</span></div>
          <div class="lc-bars">
            <div class="lbar us"><i style="--w:${w(it.us.v)}"></i><span>${it.us.label}</span></div>
            <div class="lbar them"><i style="--w:${w(it.them.v)}"></i><span>${it.them.label}</span></div>
          </div>
          <div class="lc-foot">${it.foot}</div>
        </div>`;
    })
    .join("");
  return `
      <div class="ledger" aria-label="${label}">
        <div class="ledger-in wrap" role="list">${cells}
        </div>
      </div>`;
}

function workbench(label, tabs) {
  const id = label.toLowerCase().replace(/[^a-z]+/g, "-");
  const btns = tabs
    .map((t, i) => `<button class="wb-tab" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t.name}</button>`)
    .join("");
  const panels = tabs
    .map((t, i) => `<div class="wb-panel" role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}"${i === 0 ? "" : " hidden"}><pre><code>${code(t.code)}</code></pre></div>`)
    .join("");
  return `
        <div class="wb" data-workbench>
          <div class="wb-bar">
            <div class="wb-tabs" role="tablist" aria-label="${label}">${btns}</div>
            <button class="copy wb-copy" type="button" data-copy-active>Copy</button>
          </div>
          ${panels}
        </div>`;
}

function cmdBar(text, { prompt = true, label } = {}) {
  return `
          <div class="cmd${label ? " cmd-labeled" : ""}">
            ${label ? `<span class="cmd-label">${label}</span>` : ""}
            <div class="cmd-row"><code>${prompt ? '<span class="cmd-ps" aria-hidden="true">$</span>' : ""}${esc(text)}</code><button class="copy" type="button" data-copy-text="${esc(text)}">Copy</button></div>
          </div>`;
}

function pairsFigure(rows, themLabel = (r) => r.them) {
  return `
        <div class="pairs" role="list">${rows
          .map((row) => {
            const max = Math.max(row.us, row.ref);
            const w = (v) => Math.max(0.6, (v / max) * 100).toFixed(1);
            const fmt = (v) => v.toLocaleString("en-US");
            return `
          <div class="pair" role="listitem">
            <div class="pair-l"><b>${row.label}</b><span>vs ${themLabel(row)} · ${row.better} is better</span></div>
            <div class="pair-b">
              <div class="pb us"><i style="--w:${w(row.us)}"></i><span>TreeDB ${fmt(row.us)} ${row.unit}</span></div>
              <div class="pb them"><i style="--w:${w(row.ref)}"></i><span>${themLabel(row)} ${fmt(row.ref)} ${row.unit}</span></div>
            </div>
            <div class="pair-r">${row.ratio}</div>
          </div>`;
          })
          .join("")}
        </div>`;
}

// ---------------------------------------------------------------------------
// "/" — Engine
// ---------------------------------------------------------------------------

const ENGINE_CODE = [
  {
    name: "Embedded Go",
    code: `
package main

import (
\t"fmt"
\t"log"

\ttreedb "github.com/snissn/gomap/TreeDB"
)

func main() {
\topts := treedb.OptionsFor(treedb.ProfileCommandWALDurable, "./my-db")
\tdb, err := treedb.Open(opts)
\tif err != nil {
\t\tlog.Fatal(err)
\t}
\tdefer db.Close()

\tif err := db.Set([]byte("commit:head"), []byte("deadbeef2")); err != nil {
\t\tlog.Fatal(err)
\t}
\tval, err := db.Get([]byte("commit:head"))
\tif err != nil {
\t\tlog.Fatal(err)
\t}
\tfmt.Println(string(val))
}`,
  },
  {
    name: "Mongo &amp; native wire",
    code: `
# Faster native wire server
go build -o bin/treedb-native-server ./cmd/treedb-native-server
./bin/treedb-native-server \\
  -dir ./data-native \\
  -profile command_wal_durable \\
  -addr 127.0.0.1:17130

# Mongo-compatible wire gateway (standard BSON drivers)
go build -o bin/treedb-mongo-gateway ./TreeDB/mongo_gateway/server.go
./bin/treedb-mongo-gateway \\
  -dir ./data-mongo \\
  -profile command_wal_durable \\
  -document-format bson \\
  -addr 127.0.0.1:27130`,
  },
  {
    name: "Collections",
    code: `
# Standard MongoDB tooling against the TreeDB gateway:
# secondary indexes are stored compressed in the value log.
mongosh "mongodb://127.0.0.1:27130/app" --eval '
  db.events.createIndex({ user: 1, ts: -1 })
  db.events.insertMany([
    { user: "u1", ts: 1, kind: "push" },
    { user: "u2", ts: 2, kind: "review" }
  ])
  db.events.find({ user: "u1" }).sort({ ts: -1 })
'`,
  },
  {
    name: "Agent MCP",
    code: `
# Static CGO_ENABLED=0 binary (macOS & Linux, SHA-256 verified)
curl -fsSL https://treedb.dev/install.sh | sh

# One daemon across repositories
treedb-repo-mcp repo add ~/dev/repo-a
treedb-repo-mcp repo add ~/dev/repo-b --no-github
treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml

# Commit-pinned query: exact ref or diff-tree overlay
treedb-repo-mcp query --repo owner/repo-a --ref HEAD "InstalledSnapshotBoundary"`,
  },
];

const WP_STEPS = [
  ["① WAL append", "WAL append"],
  ["② Arena memtable", "Arena memtable"],
  ["③ The zipper", "Zipper merge"],
  ["④ Root publish", "Root publish"],
  ["⑤ K=32 frame", "K=32 frame"],
  ["⑥ One-hop read", "One-hop read"],
];

const WP_CAPTIONS = [
  ["0", "Overview", "Mutations append to a segmented Command WAL, batch in an arena memtable, and flush into one copy-on-write B+Tree in sorted passes. Outer leaf pages pack into dictionary-ZSTD frames below the RAM line; routing pages stay above it."],
  ["1", "① WAL append", "Each mutation appends a checksummed record to the active Command WAL segment. Under <code>command_wal_durable</code> the write is acknowledged once a durable, dependency-closed prefix covers it."],
  ["2", "② Arena memtable", "The record lands, sorted, in an arena-allocated memtable. Write bursts batch here instead of touching tree pages one at a time."],
  ["3", "③ The zipper", "On flush, the zipper merges the sorted batch down the tree. Only the touched root-to-leaf paths are copied; live pages are never overwritten in place."],
  ["4", "④ Atomic root publish", "One root-pointer swap publishes the new version. Readers still on the old snapshot keep their pages until they release them; then those pages are reclaimed."],
  ["5", "⑤ K=32 dictionary-ZSTD frame", "Outer leaf pages are packed 32 at a time into dictionary-ZSTD frames in the persistent value log (collection / semantic layouts). Internal routing pages stay small enough to remain in RAM."],
  ["6", "⑥ One-hop read", "A point lookup walks routing pages in RAM and reads exactly one leaf frame below the line. No merging across SSTable levels."],
  ["classic", "Classic mutable B+Tree", "One ordered tree and direct reads, but random updates rewrite whole pages in place under latches, pages carry 30–50% slack, and secondary indexes stay uncompressed. Crash safety leans on page journals or double-write buffers."],
  ["lsm", "Multi-level LSM", "WAL and memtable absorb write bursts, but compaction rewrites keys again at each level, and point lookups or range scans may merge across the memtable, L0, and several SSTable levels."],
];

function buildEnginePage() {
  const steps = WP_STEPS.map(([label, short], i) => `<button type="button" class="wp-step" data-wp-step="${i + 1}" aria-pressed="false" aria-label="Step ${i + 1}: ${short}">${label}</button>`).join("");
  const caps = WP_CAPTIONS.map(([k, h, p]) => `<div class="wp-capitem" data-cap="${k}"${k === "0" ? "" : " hidden"}><p class="wp-cap-h">${h}</p><p>${p}</p></div>`).join("");
  const notes = COMPRESSION_PAIRS.map((p) => `<p class="sn"><span class="sn-n">[${p.id}]</span> ${p.note}</p>`).join("");

  const bodyHtml = `
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-main wrap">
        <div class="hero-copy">
          <p class="kicker">00 — Storage engine · pre-alpha · MIT</p>
          <p class="wm-hero"><span class="sr-only">TreeDB</span><span aria-hidden="true">tr<span class="ee">ee</span>db</span></p>
          <h1 id="hero-title">Compressed copy-on-write B+Tree engine built for speed, durability, and RAM and disk efficiency.</h1>
          <p class="beat">The TreeDB compression engine gets more out of every machine. Documents, key-value data, and secondary, natural language text, and HNSW vector indexes are highly compressed, stretching capacity and making the most of your I/O bandwidth.</p>
          <p class="beat beat-2">Set TreeDB up as a multi-node Raft cluster, a Mongo-compatible gateway, a faster native wire API, or an embedded Go engine.</p>
          <div class="ctas">
            <a class="btn" href="#write-path">See the write path ↓</a>
            <a class="lnk" href="/agents">TreeDB for Agents →</a>
            <a class="lnk" href="/benchmarks">Benchmarks →</a>
          </div>
        </div>
        <div class="hero-fig">${heroFigure()}</div>
      </div>
      ${ledger(ENGINE_LEDGER, "Measured results against MongoDB 9, SQLite, Milvus, and Qdrant")}
    </section>

    <section class="sec" id="write-path" aria-labelledby="wp-title">
      <div class="wrap">
        <div class="sec-head">
          <p class="secno">01 — Architecture</p>
          <h2 id="wp-title">TreeDB pairs LSM memtable and WAL best practices with a compressed copy-on-write B+Tree storage engine.</h2>
        </div>
        <div class="lead2 reveal">
          <p>LSM engines absorb write bursts well by appending to a WAL and sorting in a memtable, but they pay a recurring cost in the background: keys are rewritten across multiple SSTable levels during compaction, and point lookups or range scans must merge across overlapping files. Traditional B+Trees keep every key in a single ordered tree for direct reads, but random updates rewrite whole pages in place and uncompressed secondary indexes quickly outgrow memory.</p>
          <p>TreeDB keeps the write-buffering front end of an LSM and replaces multi-level SSTables with one copy-on-write B+Tree. Mutations append to a segmented Command WAL, batch inside an arena-allocated memtable, and flush into the B+Tree in sorted passes. Outer leaf pages and secondary, lexical text, and HNSW vector indexes are packed with dictionary ZSTD in a persistent value log, keeping internal routing pages small enough to stay resident in RAM.</p>
        </div>

        <div class="wp" data-step="0" data-mode="treedb">
          <div class="wp-bar">
            <p class="fig-label">FIG. 2 — Follow a write</p>
            <div class="seg" role="group" aria-label="Architecture">
              <button type="button" data-wp-mode="treedb" aria-pressed="true">TreeDB</button>
              <button type="button" data-wp-mode="classic" aria-pressed="false">Classic B+Tree</button>
              <button type="button" data-wp-mode="lsm" aria-pressed="false">Multi-level LSM</button>
            </div>
          </div>
          <div class="wp-steps" role="group" aria-label="Write path steps">
            <button type="button" class="wp-nav" data-wp-prev aria-label="Previous step">←</button>
            <button type="button" class="wp-step" data-wp-step="0" aria-pressed="true">Overview</button>${steps}
            <button type="button" class="wp-nav" data-wp-next aria-label="Next step">→</button>
          </div>
          <div class="wp-body">
            <div class="wp-figwrap">${writePathFigure()}</div>
            <div class="wp-cap" aria-live="polite">${caps}<p class="wp-hint">Use ← → keys or the step buttons. Schematic, not to scale.</p></div>
          </div>
        </div>

        <details class="cmp">
          <summary>Compare as a table</summary>
          <div class="tbl-wrap">
            <table class="tbl">
              <thead><tr><th>Dimension</th><th>Classic mutable B+Tree</th><th>Multi-level LSM</th><th>TreeDB</th></tr></thead>
              <tbody>
                <tr><td>Point &amp; range reads</td><td>Single ordered tree walk</td><td>Merges across memtable, L0, and SSTable levels</td><td><strong>One canonical COW B+Tree</strong>, lock-free snapshots, routing pages in RAM</td></tr>
                <tr><td>Random writes</td><td>Full-page in-place rewrites &amp; page latches</td><td>Fast ingest, then recurring compaction rewrites</td><td><strong>Command WAL + arena memtable</strong>, flushed via sorted batched merges</td></tr>
                <tr><td>Index &amp; leaf footprint</td><td>30–50% page slack; uncompressed secondary indexes</td><td>Block-compressed SSTables across levels</td><td><strong>Dictionary-ZSTD outer leaves</strong> + compressed secondary, text &amp; vector indexes</td></tr>
                <tr><td>Crash recovery &amp; GC</td><td>Page journals / double-write buffers</td><td>WAL + multi-file MANIFEST replay</td><td><strong>Command WAL + atomic root publish</strong> + persistent value-log GC</td></tr>
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>

    <section class="sec" id="compression" aria-labelledby="cmp-title">
      <div class="wrap">
        <div class="sec-head">
          <p class="secno">02 — Compression</p>
          <h2 id="cmp-title">Drawn to scale: bytes on disk per indexed document.</h2>
          <p class="sec-sub">Each column's height is proportional to measured bytes. Scope for every pair sits in the margin.</p>
        </div>
        <div class="bytes reveal">
          <div class="bytes-fig">${compressionFigure(COMPRESSION_PAIRS)}</div>
          <aside class="sidenotes" aria-label="Scope notes">${notes}
            <p class="sn sn-more">Hardware, durability profiles, and harness commands: <a class="lnk-inline" href="/benchmarks">/benchmarks</a>.</p>
          </aside>
        </div>
      </div>
    </section>

    <section class="sec" id="batteries" aria-labelledby="bat-title">
      <div class="wrap">
        <div class="sec-head">
          <p class="secno">03 — Batteries included</p>
          <h2 id="bat-title">One compressed, durable core. Four ways to run it.</h2>
        </div>
        <div class="split">
          <dl class="spec reveal">
            <div><dt>Documents &amp; KV</dt><dd><b>Compressed secondary indexes.</b> Typed <code>template-v1</code>, BSON, and JSON collections with unique and non-unique secondary indexes.</dd></div>
            <div><dt>Lexical search</dt><dd><b>Block-Max WAND text-v2.</b> Code-aware BM25F, Porter2 stemming, fuzzy lexicon expansion, and streaming exact phrase search.</dd></div>
            <div><dt>Vector &amp; hybrid</dt><dd><b>Column-graph HNSW + SQ8.</b> Persisted cosine HNSW with <code>scalar_u8</code> candidate scoring and FP32 rerank at <code>0 B/op</code>.</dd></div>
            <div><dt>Cluster &amp; wire</dt><dd><b>Multi-node Raft &amp; Mongo gateway.</b> Connect standard MongoDB drivers, run the faster native TCP server, or replicate across Raft peers.</dd></div>
            <div><dt>Durability</dt><dd><b>Checksummed Command WAL + atomic root publish.</b> Live pages are never overwritten in place; online reachability GC reclaims the value log.</dd></div>
            <div><dt>Reads</dt><dd><b>4.94M reads/s</b> concurrent primary lookups · 202.6 ns/op · 0 B/op.</dd></div>
          </dl>
          ${workbench("TreeDB deployment modes", ENGINE_CODE)}
        </div>
        <p class="note">Pre-alpha: on-disk formats change between releases. Standalone module extraction (<code>treedb.dev</code>) is tracked in <a class="lnk-inline" href="${SITE.extractionIssue}" rel="noopener">snissn/gomap#5972</a>.</p>
      </div>
    </section>

    <section class="sec sec-end" aria-label="Next steps">
      <div class="wrap tracks">
        <div class="track">
          <p class="secno">For AI coding agents</p>
          <h3>Stop feeding stale branches and 20k-token file dumps to your agent.</h3>
          <p>Commit-verified code search, pure-Go AST symbols, GitHub history, and code-linked memory in one static binary at ${SITE.idleRam} idle RAM.</p>
          <a class="btn" href="/agents">TreeDB for Agents →</a>
        </div>
        <div class="track">
          <p class="secno">For systems engineers</p>
          <h3>Run TreeDB embedded, as a Mongo gateway, or as a Raft cluster.</h3>
          <p>Durability profiles, the embedded Go quickstart, server flags, and every benchmark with its scope.</p>
          <div class="ctas"><a class="lnk" href="/docs">Documentation →</a><a class="lnk" href="/benchmarks">Benchmarks →</a></div>
        </div>
      </div>
    </section>`;

  return renderShell({
    title: "TreeDB — Compressed Copy-on-Write B+Tree Storage Engine",
    description: "Compressed copy-on-write B+Tree engine pairing LSM memtable and WAL buffering with dictionary-ZSTD outer leaves, compressed secondary, text, and HNSW vector indexes, multi-node Raft, and Mongo wire compatibility.",
    canonicalPath: "/",
    currentNav: "engine",
    theme: "engine",
    bodyHtml,
  });
}

// ---------------------------------------------------------------------------
// "/agents"
// ---------------------------------------------------------------------------

const OV_RESPONSES = {
  mcp: [
    `// find_symbol(name: "OpenVectorIndexSearcher", ref: "6d962db")
"snapshot": {
  "verified_commit": "6d962db", "base_commit": "6d962db",
  "overlay_files": 0, "drift": @@okfalse@@
}
// ref == indexed base → fast path, zero overlay`,
    ...[1, 2, 3].map((n) => `// find_symbol(name: "OpenVectorIndexSearcher", ref: "${OVERLAY_REFS[n].sha}")
"snapshot": {
  "verified_commit": "${OVERLAY_REFS[n].sha}", "base_commit": "6d962db",
  "overlay_files": ${n}, "drift": @@okfalse@@
},
"results": [{ "path": "TreeDB/collections/vector_index_search.go",
              "start_line": 84 }]`),
    `// find_symbol(name: "OpenVectorIndexSearcher", ref: "9e1ab77")
@@bad"error": "ref diff exceeds overlay budget (500 files / 32 MiB)"@@
// fail-closed: no results instead of a silently drifted answer`,
  ],
  idx: [
    `// typical background indexer, last indexed @ 6d962db
// ref 6d962db matches the index → the answer is current`,
    ...[1, 2, 3, 4].map((n) => `// typical background indexer, last indexed @ 6d962db
// asked about ${OVERLAY_REFS[n].sha} (${n === 4 ? "612 files changed" : `${n} commit${n > 1 ? "s" : ""} ahead`})
"results": [{ "path": "TreeDB/collections/vector_index_search.go",
              "start_line": "<line numbers from 6d962db>" }]
@@bad"drift": true ✕  (never reported to the agent)@@`),
  ],
};

function ovResp(lane, i, hidden) {
  const body = esc(OV_RESPONSES[lane][i]).replace(/@@ok(.*?)@@/g, '<span class="ok">$1</span>').replace(/@@bad(.*?)@@/g, '<span class="bad">$1</span>');
  return `<pre class="ov-resp" data-resp="${lane}-${i}"${hidden ? " hidden" : ""}><code>${body}</code></pre>`;
}

const AGENT_TABS = [
  {
    name: "Commit overlay (ref)",
    code: `
// find_symbol({ repo: "snissn/gomap", ref: "deadbeef2", name: "OpenVectorIndexSearcher" })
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
}`,
  },
  {
    name: "Code-linked memory",
    code: `
// memory_recall({ query: "batch bypass threshold", ref: "HEAD" })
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
}`,
  },
  {
    name: "Multi-repo daemon",
    code: `
# ~/.config/treedb-mcp/repos.toml — one daemon across all active repos
http_addr = "127.0.0.1:7337"

[defaults]
git_poll_interval = "60s"
github_poll_interval = "60s"

[[repos]]
name = "snissn/gomap"
path = "/Users/dev/snissn/gomap"

[[repos]]
name = "snissn/physics"
path = "/Users/dev/snissn/physics"`,
  },
];

const CLIENT_TABS = [
  {
    name: "Pi",
    code: `
# Official Pi extension: auto-HEAD ref pinning, [STALE CODE] memory badges, OTel spans
curl -fsSL https://treedb.dev/install.sh | sh
pi install npm:@snissn/pi-treedb

# Inside Pi: session query & drift telemetry
/treedb-stats`,
  },
  {
    name: "Claude Code",
    code: `
curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml

claude mcp add treedb -- treedb-repo-mcp mcp --config ~/.config/treedb-mcp/repos.toml`,
  },
  {
    name: "Codex / Cursor",
    code: `
{
  "mcpServers": {
    "treedb": {
      "command": "treedb-repo-mcp",
      "args": ["mcp", "--config", "~/.config/treedb-mcp/repos.toml"]
    }
  }
}`,
  },
];

function buildAgentsPage() {
  const refBtns = OVERLAY_REFS.map((r, i) => `<button type="button" data-ov-ref="${i}" aria-pressed="${i === 3}"><b>${r.sha}</b><span>${i === 0 ? "base · fast path" : i === 3 ? "HEAD · 3 ahead" : i === 4 ? "612 files" : `+${i}`}</span></button>`).join("");
  const resps = ["mcp", "idx"].flatMap((lane) => OV_RESPONSES[lane].map((_, i) => ovResp(lane, i, !(lane === "mcp" && i === 3)))).join("");

  const bodyHtml = `
    <section class="hero hero-agents" aria-labelledby="hero-title">
      <div class="hero-main wrap">
        <div class="hero-copy">
          <p class="kicker">00 — TreeDB for Agents · MCP server + Pi extension</p>
          <p class="wm-hero wm-lockup"><span class="sr-only">TreeDB for Agents</span><span aria-hidden="true">tr<span class="ee">ee</span>db</span><span class="wm-for" aria-hidden="true">for agents</span></p>
          <h1 id="hero-title">Commit-exact code search, AST symbols, and memory in one static binary. <span class="h1-k">${SITE.idleRam} idle RAM.</span></h1>
          <p class="beat">Pass <code>ref=&lt;sha&gt;</code> to verify your exact feature-branch commit in memory — no JVM, no ClickHouse cluster, no stale-index drift.</p>
          ${cmdBar(SITE.installCmd)}
          ${cmdBar(SITE.llmsPrompt, { prompt: false, label: "Or paste one line into your agent" })}
          <div class="ctas">
            <a class="btn" href="#connect">Connect Claude, Pi, Codex ↓</a>
            <a class="lnk" href="/benchmarks#agent-suites">Benchmarks →</a>
            <a class="lnk" href="/llms.txt">llms.txt</a>
          </div>
        </div>
        <div class="hero-fig">
          <div class="ov is-sheet" data-ref="3" data-lane="mcp">
            <div class="ov-bar">
              <div class="seg" role="group" aria-label="Search backend">
                <button type="button" data-ov-lane="mcp" aria-pressed="true">treedb-repo-mcp</button>
                <button type="button" data-ov-lane="idx" aria-pressed="false">Typical background indexer</button>
              </div>
            </div>
            <div class="ov-figwrap">${overlayFigure(3)}</div>
            <div class="ov-refs" role="group" aria-label="Query ref">${refBtns}</div>
            <div class="ov-resps" aria-live="polite">${resps}</div>
          </div>
        </div>
      </div>
      ${ledger(AGENTS_LEDGER, "Measured results against git grep + read_file and XERJ")}
    </section>

    <section class="sec" id="why" aria-labelledby="why-title">
      <div class="wrap split">
        <div>
          <div class="sec-head">
            <p class="secno">01 — Why agents distrust search</p>
            <h2 id="why-title">Feature branches move faster than background indexers.</h2>
          </div>
          <p class="sec-sub">When an agent works three commits ahead of <code>main</code> in a git worktree, ordinary RAG and MCP servers silently return symbols from the wrong commit, forcing agents back to slow, context-bloating <code>read_file</code> loops.</p>
          <p class="sec-sub"><code>treedb-repo-mcp</code> fails closed instead: pass <code>ref="HEAD"</code> or any commit SHA. It computes the exact <code>git diff-tree</code> delta against the clean indexed base, masks modified paths, overlays commit-exact <code>git cat-file</code> blobs in RAM, and proves it in every response.</p>
        </div>
        ${workbench("Agent primitives", AGENT_TABS)}
      </div>
    </section>

    <section class="sec" id="proof" aria-labelledby="proof-title">
      <div class="wrap">
        <div class="sec-head">
          <p class="secno">02 — Measured · zero embeddings required</p>
          <h2 id="proof-title">14.5× fewer context tokens. 95%–98% of hybrid RAG wall time is embedding overhead.</h2>
          <p class="sec-sub">Out of the box, <code>treedb-repo-mcp</code> runs lexical BM25F, Block-Max WAND exact phrase, and pure-Go AST symbols with zero external models. Optional GPU embeddings plug in through any OpenAI-compatible endpoint.</p>
        </div>
        <div class="rows reveal">
          <div class="row"><span class="row-k">A/B</span><h3>Agent token-diet suite (15 tasks)</h3><p>Exact production MCP JSON responses vs <code>git grep</code> + whole-file reads across AST definitions, code search, phrase archaeology, and historical tag overlays.</p><div class="row-m"><b>−93.1% tokens</b><span>19,228 vs 279,081 · hit@1 14/15</span></div></div>
          <div class="row"><span class="row-k">LEX</span><h3>Linux v6.12 &amp; Rust exact phrase</h3><p>Streaming Block-Max WAND phrase verification and code-aware camelCase / snake_case tokenization under durable Command WAL.</p><div class="row-m"><b>200–479× faster</b><span>2.3 ms vs 454 ms · 204 MiB vs 5.21 GiB RSS</span></div></div>
          <div class="row"><span class="row-k">HYB</span><h3>BEIR retrieval quality</h3><p>6-for-6 lexical and hybrid nDCG@10 sweep against <code>xerj v1.0.0-rc.105</code> on NFCorpus, SciFact, and FiQA, sharing the same local GPU <code>BAAI/bge-m3</code> server.</p><div class="row-m"><b>24.4× faster p50</b><span>65.1 ms vs 1,588 ms · FiQA-2018</span></div></div>
        </div>
        <div class="tbl-wrap">
          <table class="tbl">
            <thead><tr><th>Corpus</th><th class="num">TreeDB lexical (default, no GPU)</th><th class="num">TreeDB hybrid (bge-m3 GPU)</th><th class="num">Hybrid overhead</th><th class="num">XERJ lexical → hybrid</th></tr></thead>
            <tbody>
              <tr><td>Linux kernel featherweight (7.1 MiB, 284 files)</td><td class="num"><strong>1.78 s</strong> · 12.4 MiB · 2.3 ms p50</td><td class="num">82.05 s · 3,052 embeds</td><td class="num">97.8%</td><td class="num">5.96 s → 91.27 s · 17,774 embeds</td></tr>
              <tr><td>Linux kernel welterweight (182.6 MiB, 21.6k files)</td><td class="num"><strong>57.98 s</strong> · 294.6 MiB · 6.2 ms p50</td><td class="num">2,177.7 s · ~1.03 GiB RSS</td><td class="num">97.3%</td><td class="num">81.30 s → 2,395.7 s · DNF at 6–8 GiB cap</td></tr>
              <tr><td>BEIR FiQA-2018 (57,638 docs)</td><td class="num">23.00 s · 122.6 MiB · 18.7 ms p50</td><td class="num"><strong>433.41 s</strong> · 65.1 ms p50</td><td class="num">94.7%</td><td class="num">2.81 s → 451.14 s · 1,588 ms p50</td></tr>
            </tbody>
          </table>
        </div>
        <div class="caveat">
          <p class="caveat-h">Where XERJ wins</p>
          <ul>
            <li>XERJ ingests small lexical-only BEIR JSONL corpora faster: 1.1–2.8 s vs 2.3–23.0 s.</li>
            <li>XERJ produces smaller lexical-only BEIR / CSV / JSONL indexes.</li>
            <li>XERJ leads warm, cached, single-index BM25 QPS at 183 MiB.</li>
          </ul>
          <p class="caveat-more">Full breakdown and scorecards on <a class="lnk-inline" href="/benchmarks#xerj-suite">/benchmarks</a>.</p>
        </div>
      </div>
    </section>

    <section class="sec" id="connect" aria-labelledby="connect-title">
      <div class="wrap split">
        <div>
          <div class="sec-head">
            <p class="secno">03 — 30-second setup</p>
            <h2 id="connect-title">Drop into Claude Code, Pi, Codex, or Cursor.</h2>
          </div>
          <p class="sec-sub">Or paste one line into any coding agent and let it configure your workspace through <code>llms.txt</code>:</p>
          ${cmdBar(SITE.llmsPrompt, { prompt: false })}
          <div class="ctas">
            <a class="lnk" href="${SITE.agentsRepo}" rel="noopener">GitHub repository ↗</a>
            <a class="lnk" href="${SITE.piPackage}" rel="noopener">@snissn/pi-treedb on npm ↗</a>
          </div>
        </div>
        ${workbench("Client configurations", CLIENT_TABS)}
      </div>
    </section>`;

  return renderShell({
    title: "TreeDB for Agents — Commit-Exact Code Search, AST Symbols & Memory",
    description: `Local-first MCP server and Pi extension backed by TreeDB: commit-pinned fail-closed overlay search, pure-Go AST symbols, GitHub history, and code-linked agent memory in one static binary at ${SITE.idleRam} idle RAM.`,
    canonicalPath: "/agents",
    currentNav: "agents",
    theme: "agents",
    bodyHtml,
  });
}

// ---------------------------------------------------------------------------
// "/benchmarks"
// ---------------------------------------------------------------------------

function buildBenchmarksPage() {
  const tokenMax = Math.max(...TOKEN_PAIRS.map((t) => t.v));
  const tokenFig = `
        <div class="pairs pairs-tokens" role="list">${TOKEN_PAIRS.map(
          (t) => `
          <div class="pair" role="listitem">
            <div class="pair-l"><b>${t.label}</b><span>${t.note}</span></div>
            <div class="pair-b"><div class="pb ${t.us ? "us" : "them"}"><i style="--w:${((t.v / tokenMax) * 100).toFixed(1)}"></i><span>${t.v.toLocaleString("en-US")} est. tokens</span></div></div>
            <div class="pair-r">${t.us ? "1×" : `${(t.v / TOKEN_PAIRS[0].v).toFixed(2)}×`}</div>
          </div>`,
        ).join("")}
        </div>`;

  const bodyHtml = `
    <section class="util-top">
      <div class="wrap">
        <p class="kicker">Reproducible evidence ledger</p>
        <h1>Benchmarks &amp; scoped caveats</h1>
        <p class="sec-sub">Every figure comes from a checked-in harness with an explicit durability profile, dataset size, and topology. Bars are drawn to scale within each row; TreeDB is the only colored series. Where a comparator wins, it says so with the same weight.</p>
        <div class="chips" role="toolbar" aria-label="Filter benchmark suites">
          <button class="chip" type="button" data-suite-filter="all" aria-pressed="true">All suites</button>
          <button class="chip" type="button" data-suite-filter="engine" aria-pressed="false">Core engine</button>
          <button class="chip" type="button" data-suite-filter="token-diet" aria-pressed="false">Agent token-diet</button>
          <button class="chip" type="button" data-suite-filter="xerj" aria-pressed="false">vs. XERJ</button>
        </div>
      </div>
    </section>

    <section class="sec suite" data-suite="engine" id="engine-suite" aria-labelledby="s1-title">
      <div class="wrap">
        <div class="sec-head">
          <p class="secno">Suite 01 · Core storage engine</p>
          <h2 id="s1-title">TreeDB vs. MongoDB 9, SQLite, Milvus &amp; Qdrant</h2>
          <p class="sec-sub">Wire gateways, indexed document collections, and networked plus same-host HNSW vector search.</p>
        </div>
        ${pairsFigure(ENGINE_PAIRS)}
        <div class="tbl-wrap">
          <table class="tbl">
            <thead><tr><th>Suite</th><th>Configuration</th><th class="num">TreeDB</th><th class="num">Comparator</th><th>Scope</th></tr></thead>
            <tbody>
              <tr><td>Mongo API, 0..32 secondary indexes</td><td>100k BSON docs (~988 B), 8 producers, standalone COW</td><td class="num"><strong>607,941 docs/s</strong> @ 2 idx (1.03M/s @ 0 idx)</td><td class="num">219,095 docs/s (MongoDB 9.0.8)</td><td>Faster at every 0, 1, 2, 4, 8, 16, 32 idx count; 200k gateway post-load du 81 vs 1,148 B/doc</td></tr>
              <tr><td>YCSB, loopback Mongo BSON API</td><td>100k records, 16 workers, 95% read / 5% update</td><td class="num"><strong>74,649 relaxed / 35,471 durable ops/s</strong></td><td class="num">27,333 relaxed / 21,382 durable ops/s (MongoDB 8.2.7)</td><td>2.73× relaxed (<code>w:1</code>), 1.66× durable (<code>command_wal_durable</code> vs <code>w:1,j:true</code>)</td></tr>
              <tr><td>Indexed collection insert &amp; density</td><td>100k docs, batch 16k, 2 secondary indexes</td><td class="num"><strong>983,445 docs/s</strong> · 15.5 B/doc compacted</td><td class="num">370,370 docs/s · 156.7 B/doc (SQLite WAL)</td><td><code>template-v1</code>; JSON hits 987,069 docs/s / 100.2 B/doc vs SQLite JSON 334,747 / 231.7 B/doc</td></tr>
              <tr><td>Collection reads &amp; concurrency</td><td>2 secondary indexes, <code>GOMAXPROCS=12</code></td><td class="num"><strong>4.94M ops/s</strong> concurrent primary (0 B/op)</td><td class="num">242,014 single-driver ops/s (SQLite native)</td><td>Single-driver primary 1,098,780 vs 242,014 ops/s; non-unique secondary 214,961 vs 45,455 ops/s</td></tr>
              <tr><td>Vector server, matched recall (networked)</td><td>100k × 128d cosine, topK=10, c=32</td><td class="num"><strong>10,853 QPS</strong> · 4.87 ms p95 (.9525)</td><td class="num">2,257 QPS · 25.41 ms p95 (Milvus, .9210) · 3,746 QPS (pgvector)</td><td>Single TreeDB daemon vs Milvus Standalone + etcd + MinIO; in-process hits 42,183 QPS / 0.37 ms</td></tr>
              <tr><td>Same machine, 500K × 768d vectors</td><td>Shared 6-CPU budget, SQ8 + FP32 rerank, topK=10</td><td class="num"><strong>1,041 (1c) / 2,522 (6c) QPS</strong> @ 97.50%</td><td class="num">874 (1c) / 2,197 (6c) QPS @ 95.55% (Qdrant 1.19 gRPC)</td><td>End-to-end Python clients across 36 counterbalanced warm windows</td></tr>
            </tbody>
          </table>
        </div>
        <div class="caveat">
          <p class="caveat-h">Scope &amp; caveats</p>
          <ul>
            <li>The Qdrant margin is modest: +19.1% at 1 client and +14.8% at 6 clients, at higher recall.</li>
            <li>YCSB ran against MongoDB 8.2.7; the 0..32-index insert sweep ran against MongoDB 9.0.8.</li>
            <li>Milvus ran as Standalone + etcd + MinIO containers; TreeDB ran as one daemon. In-process vector numbers are not comparable to networked servers.</li>
            <li>Reads at 4.94M ops/s are concurrent in-process lookups; the SQLite figure is a single driver.</li>
            <li>Pre-alpha: on-disk formats change between releases.</li>
          </ul>
          <p class="caveat-more">Harnesses &amp; reports: <a class="lnk-inline" href="${SITE.engineRepo}/tree/main/cmd/mongo_gateway_bench" rel="noopener">cmd/mongo_gateway_bench</a> · <a class="lnk-inline" href="${SITE.engineRepo}/tree/main/docs/benchmarks" rel="noopener">docs/benchmarks</a></p>
        </div>
      </div>
    </section>

    <section class="sec suite" data-suite="token-diet" id="agent-suites" aria-labelledby="s2-title">
      <div class="wrap">
        <div class="sec-head">
          <p class="secno">Suite 02 · Agent token-diet A/B</p>
          <h2 id="s2-title">Commit-pinned MCP vs raw <code>git grep</code> + <code>read_file</code></h2>
          <p class="sec-sub">15 deterministic repository tasks (AST symbol definitions with targeted context, code search, exact-phrase archaeology, and historical <code>v0.2.0</code> commit-pinned overlay queries), measured with exact production MCP JSON responses.</p>
        </div>
        ${tokenFig}
        <div class="tbl-wrap">
          <table class="tbl">
            <thead><tr><th>Strategy</th><th class="num">Payload bytes</th><th class="num">Est. tokens (bytes/4)</th><th class="num">Reduction</th><th class="num">hit@1</th><th class="num">hit@5</th><th class="num">Verified zero-drift</th></tr></thead>
            <tbody>
              <tr><td><strong>treedb-repo-mcp (ref-pinned)</strong></td><td class="num">76,912 B</td><td class="num"><strong>19,228</strong></td><td class="num">Baseline</td><td class="num"><strong>14 / 15</strong></td><td class="num"><strong>15 / 15</strong></td><td class="num"><strong>15 / 15</strong></td></tr>
              <tr><td><code>git grep</code> + top-1 <code>read_file</code></td><td class="num">518,520 B</td><td class="num">129,630</td><td class="num">6.74× (−85.2%)</td><td class="num">8 / 15</td><td class="num">12 / 15</td><td class="num">Worktree only</td></tr>
              <tr><td><code>git grep</code> + top-3 <code>read_file</code></td><td class="num">1,116,324 B</td><td class="num">279,081</td><td class="num">14.51× (−93.1%)</td><td class="num">8 / 15</td><td class="num">12 / 15</td><td class="num">Worktree only</td></tr>
            </tbody>
          </table>
        </div>
        <div class="caveat">
          <p class="caveat-h">Scope &amp; caveats</p>
          <ul>
            <li>Tokens are estimated as payload bytes / 4, not counted by a specific tokenizer.</li>
            <li>15 tasks on one repository; treedb-repo-mcp misses one hit@1 (14/15).</li>
          </ul>
        </div>
        ${cmdBar("go run ./cmd/token-diet-bench --repo . --tasks benchmarks/token-diet/tasks.json", { label: "Reproduce in snissn/treedb-repo-mcp" })}
      </div>
    </section>

    <section class="sec suite" data-suite="xerj" id="xerj-suite" aria-labelledby="s3-title">
      <div class="wrap">
        <div class="sec-head">
          <p class="secno">Suite 03 · Bare-metal NVMe</p>
          <h2 id="s3-title"><code>treedb-repo-mcp</code> (WAL-durable) vs <code>xerj v1.0.0-rc.105</code></h2>
          <p class="sec-sub">Identical bare-metal NVMe hardware; hybrid runs share the same local GPU <code>BAAI/bge-m3</code> server.</p>
        </div>
        ${pairsFigure(XERJ_PAIRS, () => "XERJ")}
        <div class="tbl-wrap">
          <table class="tbl">
            <thead><tr><th>Suite</th><th>Corpus</th><th>TreeDB (command_wal_durable)</th><th>XERJ v1.0.0-rc.105</th><th>Key outcome</th></tr></thead>
            <tbody>
              <tr><td>Exact phrase &amp; Rust code</td><td>537 <code>.rs</code> files (21.4 MiB), 300 queries</td><td class="mono">5.21 s · 0.9808 MRR@10 · 2.7 ms p50 · 204 MiB RSS</td><td class="mono">5.43 s · 0.6023 MRR@10 · 167 ms p50 · 5.21 GiB RSS</td><td><strong>62× faster cold p50</strong>, 26× less RSS, +63% phrase MRR@10</td></tr>
              <tr><td>Perf gate &amp; 120 s idle</td><td>100.4 MiB code + markdown</td><td class="mono">30.2 s · 133.6 MiB disk · 8.4 ms · 47 MiB idle RSS</td><td class="mono">53.2 s · 192.9 MiB disk · 34.0 ms · 346 MiB idle RSS</td><td><strong>1.76× faster ingest</strong>, 7.3× less idle RSS, −31% disk</td></tr>
              <tr><td>BEIR public retrieval</td><td>NFCorpus, SciFact, FiQA-2018 (57.6k)</td><td class="mono">6/6 nDCG@10 wins · FiQA 65.1 ms hybrid p50</td><td class="mono">0/6 nDCG@10 wins · FiQA 1,588 ms hybrid p50</td><td><strong>6-for-6 lexical + hybrid</strong>, 24.4× faster FiQA hybrid</td></tr>
              <tr><td>Linux kernel v6.12</td><td>Featherweight (7.1 MiB) &amp; welterweight (182.6 MiB)</td><td class="mono">1.78 s / 57.98 s lex · 2.3 ms / 25.4 ms phrase</td><td class="mono">5.96 s / 81.30 s lex · 454 ms / 12.2 s phrase</td><td><strong>200–479× faster exact phrase</strong>; XERJ hybrid DNF at 6–8 GiB cap</td></tr>
              <tr><td>Home turf (repo + GitHub)</td><td>1.06 GiB repo + 500 issues/PRs (2,274 comments)</td><td class="mono">37.9 s · 181.5 MiB · 153 MiB RSS · 0% bot leaks</td><td class="mono">234.6 s · 871.4 MiB · 2.73 GiB RSS · 20.8% bot leaks</td><td><strong>6.19× faster ingest</strong>, 18.3× less RSS, native bot filtering</td></tr>
            </tbody>
          </table>
        </div>
        <div class="caveat">
          <p class="caveat-h">Where XERJ wins</p>
          <ul>
            <li>XERJ ingests small lexical-only BEIR JSONL corpora faster: 1.1–2.8 s vs 2.3–23.0 s.</li>
            <li>XERJ produces smaller lexical-only BEIR / CSV / JSONL indexes.</li>
            <li>XERJ leads warm, cached, single-index BM25 QPS at 183 MiB.</li>
          </ul>
          <p class="caveat-more">Full scorecards: <a class="lnk-inline" href="${SITE.agentsRepo}/tree/main/benchmarks/vs-xerj" rel="noopener">benchmarks/vs-xerj</a></p>
        </div>
      </div>
    </section>`;

  return renderShell({
    title: "Benchmarks — TreeDB & TreeDB for Agents",
    description: "Reproducible benchmarks for TreeDB and treedb-repo-mcp against MongoDB 9, SQLite, Milvus, Qdrant, XERJ, and git grep + read_file, with scoped caveats.",
    canonicalPath: "/benchmarks",
    currentNav: "benchmarks",
    theme: "engine",
    bodyHtml,
  });
}

// ---------------------------------------------------------------------------
// "/docs"
// ---------------------------------------------------------------------------

function buildDocsPage() {
  const bodyHtml = `
    <section class="util-top">
      <div class="wrap">
        <p class="kicker">Developer reference</p>
        <h1>Documentation</h1>
        <p class="sec-sub">Operational setup for <code>treedb-repo-mcp</code>, <code>@snissn/pi-treedb</code>, commit-pinned overlays, code-linked agent memory, and the Go TreeDB storage engine.</p>
      </div>
    </section>

    <div class="docs wrap">
      <nav class="docs-toc" aria-label="On this page">
        <p class="toc-h">On this page</p>
        <a href="#install">1 · Install &amp; verify</a>
        <a href="#multirepo">2 · Multi-repo control plane</a>
        <a href="#commit-pinning">3 · Commit-pinned queries</a>
        <a href="#agent-memory">4 · Code-linked memory</a>
        <a href="#pi-extension">5 · Pi extension &amp; OTel</a>
        <a href="#engine-quickstart">6 · Go engine &amp; profiles</a>
      </nav>

      <article class="docs-body">
        <section id="install">
          <h2>1 · Install &amp; binary verification</h2>
          <p>Prebuilt static <code>CGO_ENABLED=0</code> binaries are published for <code>darwin/arm64</code>, <code>darwin/amd64</code>, <code>linux/arm64</code>, and <code>linux/amd64</code>. The POSIX installer verifies <code>SHA256SUMS</code> with <code>sha256sum</code>, <code>shasum</code>, or <code>openssl</code> before placing the binary in <code>~/.local/bin</code>:</p>
<pre><code>${code(`
curl -fsSL https://treedb.dev/install.sh | sh

# Pin a specific release or install path:
TREEDB_MCP_VERSION=v0.2.0 TREEDB_MCP_INSTALL_DIR=/usr/local/bin \\
  sh -c "$(curl -fsSL https://treedb.dev/install.sh)"`)}</code></pre>
        </section>

        <section id="multirepo">
          <h2>2 · Multi-repo control plane (<code>repos.toml</code>)</h2>
          <p>Run one multiplexed daemon across local repositories with unified health, watcher telemetry, and safe fast-forward git polling. <code>--git-poll 60s</code> skips dirty, detached, or diverged worktrees automatically.</p>
<pre><code>${code(`
treedb-repo-mcp repo add ~/dev/project-a
treedb-repo-mcp repo add ~/dev/project-b --no-github
treedb-repo-mcp repos status
treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml
treedb-repo-mcp daemon --config ~/.config/treedb-mcp/repos.toml --http 127.0.0.1:7337`)}</code></pre>
        </section>

        <section id="commit-pinning">
          <h2>3 · Commit-pinned, fail-closed queries (<code>ref</code>)</h2>
          <p>Pass <code>ref</code> (commit SHA, branch, or tag) to <code>search</code>, <code>search_code</code>, <code>phrase_search</code>, <code>find_symbol</code>, <code>get_file_context</code>, or CLI <code>query --ref</code>:</p>
          <ul>
            <li><strong>Zero-cost fast path.</strong> When the clean indexed base commit equals <code>ref</code>, queries run directly against TreeDB with no overlay.</li>
            <li><strong>Exact delta overlay.</strong> When <code>ref</code> is ahead or on another branch or tag, <code>treedb-repo-mcp</code> computes <code>git diff-tree</code>, masks modified and deleted base paths, and overlays exact <code>git cat-file</code> blobs in memory.</li>
            <li><strong>Fail-closed safety.</strong> Invalid refs, dirty bases, or diffs over 500 files / 32 MiB return an explicit error instead of silently drifted code.</li>
          </ul>
        </section>

        <section id="agent-memory">
          <h2>4 · Code-linked agent memory (<code>agent_memories</code>)</h2>
          <p>Store architectural facts, decisions, and gotchas in TreeDB with <code>memory_retain</code>, <code>memory_recall</code>, and <code>memory_invalidate</code>:</p>
          <ul>
            <li><strong>Automatic code-drift detection.</strong> Memories linked through <code>linked_paths</code> and <code>linked_commit_sha</code> are checked against <code>ref</code> on recall and surface <code>stale_code_warning: true</code> plus <code>changed_paths</code> when those files move.</li>
            <li><strong>Secret-scanning gate.</strong> Rejects AWS keys, GitHub tokens, JWTs, PEM private keys, and high-entropy credentials across body, title, namespace, and tags before persistence.</li>
          </ul>
        </section>

        <section id="pi-extension">
          <h2>5 · Pi extension (<code>@snissn/pi-treedb</code>) &amp; OpenTelemetry</h2>
          <p>Install the Pi package from npm for workspace-scoped auto-<code>HEAD</code> pinning, prompt-cache-safe first-turn memory recall, <code>[STALE CODE]</code> badges, <code>/treedb-stats</code>, and <code>pi-otel</code> spans:</p>
<pre><code>pi install npm:@snissn/pi-treedb</code></pre>
        </section>

        <section id="engine-quickstart">
          <h2>6 · Go storage engine &amp; module path</h2>
          <p><code>treedb.dev</code> already serves vanity <code>go-import</code> metadata pointing at <code>github.com/snissn/treedb</code> ahead of the standalone root-module cutover (<a class="lnk-inline" href="${SITE.extractionIssue}" rel="noopener">snissn/gomap#5972</a>). Until then, import <code>github.com/snissn/gomap/TreeDB</code>:</p>
<pre><code>${code(`
opts := treedb.OptionsFor(treedb.ProfileCommandWALDurable, "./data")
db, err := treedb.Open(opts)
if err != nil {
\tlog.Fatal(err)
}
defer db.Close()`)}</code></pre>
          <p>Production durability profiles:</p>
          <ul>
            <li><code>ProfileCommandWALDurable</code>: acknowledgements wait for a durable, dependency-closed command-WAL prefix. The default server profile.</li>
            <li><code>ProfileCommandWALRelaxed</code>: relaxed acknowledgements; explicit <code>*Sync</code> calls wait for a durable prefix.</li>
            <li><code>ProfileNoWALFast</code>: no command WAL; explicit <code>*Sync</code> calls wait for a sealed durable root.</li>
          </ul>
          <p><code>ProfileBenchUnsafe</code> is a benchmark-only ceiling with no durability promise, selected only through <code>OptionsForBenchmark</code>. The value log is persistent storage in every profile.</p>
        </section>
      </article>
    </div>`;

  return renderShell({
    title: "Documentation — TreeDB & TreeDB for Agents",
    description: "Setup and reference documentation for treedb-repo-mcp, @snissn/pi-treedb, commit-pinned git overlays, code-linked agent memory, and the Go TreeDB storage engine.",
    canonicalPath: "/docs",
    currentNav: "docs",
    theme: "engine",
    bodyHtml,
  });
}

// ---------------------------------------------------------------------------
// 404
// ---------------------------------------------------------------------------

function buildNotFoundPage() {
  const bodyHtml = `
    <section class="nf wrap">
      <div class="nf-mark">${missingLeafMark(132)}</div>
      <div>
        <p class="kicker">HTTP 404</p>
        <h1>This leaf isn't in the tree.</h1>
        <p class="sec-sub">The requested path doesn't exist on <code>treedb.dev</code>.</p>
        <div class="ctas">
          <a class="btn" href="/">TreeDB engine →</a>
          <a class="lnk" href="/agents">TreeDB for Agents</a>
          <a class="lnk" href="/docs">Documentation</a>
        </div>
      </div>
    </section>`;

  return renderShell({
    title: "404 — TreeDB",
    description: "Page not found on treedb.dev.",
    canonicalPath: "/404",
    currentNav: "",
    theme: "engine",
    bodyHtml,
  });
}

// ---------------------------------------------------------------------------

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
