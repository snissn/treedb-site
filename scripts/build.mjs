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

function btreeIcon(size = 28) {
  const disk3 = (cx, y0, rx, ry, h, gap) => {
    const x1 = cx - rx;
    const x2 = cx + rx;
    const p = (y) =>
      `<path d="M${x1} ${y}V${y + h}A${rx} ${ry} 0 0 0 ${x2} ${y + h}V${y}A${rx} ${ry} 0 0 1 ${x1} ${y}Z" class="mk-leaf"/>`;
    return `<ellipse cx="${cx}" cy="${y0}" rx="${rx}" ry="${ry}" class="mk-leaf"/>${p(y0 + gap)}${p(y0 + h + gap * 2)}`;
  };
  return `<svg class="brand-icon" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">` +
    `<path d="M14 53C18.5 56 24.8 57.2 32 57.2C39.2 57.2 45.5 56 50 53" class="mk-trunk" stroke-width="4.4" stroke-linecap="round"/>` +
    `<path d="M19 59C22.6 60.8 27 61.5 32 61.5C37 61.5 41.4 60.8 45 59" class="mk-branch" stroke-width="3.2" stroke-linecap="round"/>` +
    `<path d="M32 53V22" class="mk-trunk" stroke-width="4.4" stroke-linecap="round"/>` +
    `<path d="M32 44C32 37.5 15.5 39 14.5 34" class="mk-branch" stroke-width="3.8" stroke-linecap="round"/>` +
    `<path d="M32 44C32 37.5 48.5 39 49.5 34" class="mk-branch" stroke-width="3.8" stroke-linecap="round"/>` +
    disk3(32, 8, 12.8, 3.0, 3.7, 2.2) +
    disk3(14.5, 22.5, 10.6, 2.5, 3.3, 2.0) +
    disk3(49.5, 22.5, 10.6, 2.5, 3.3, 2.0) +
    `</svg>`;
}

function renderShell({ title, description, canonicalPath, currentNav, bodyHtml }) {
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

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#f7f7ea">
  <link rel="canonical" href="${canonicalUrl}">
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
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand-mark" href="/">
        ${btreeIcon(28)}
        <span>TreeDB</span>
      </a>
      <nav class="site-nav" aria-label="Primary">
        ${navLink("/", "Engine", "engine")}
        ${navLink("/agents", "Agents", "agents")}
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
    <div>TreeDB · MIT Licensed · Compressed B+Tree Storage &amp; Agent Indexing</div>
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
      <div class="hero-inner">
        <div class="hero-grid">
          <div class="hero-column">
            <span class="hero-eyebrow">TreeDB · Next-Generation B+Tree Engine</span>
            <h1 class="hero-title">Compressed copy-on-write B+Tree engine built for speed, durability, and RAM and disk efficiency.</h1>
            <p class="hero-lead hero-lead--top">The TreeDB compression engine gets more out of every machine. Documents, key-value data, and secondary, natural language text, and HNSW vector indexes are highly compressed, stretching capacity and making the most of your I/O bandwidth.</p>
            <p class="hero-lead">Set TreeDB up as a multi-node Raft cluster, a Mongo-compatible gateway, a faster native wire API, or an embedded Go engine.</p>
            <div class="hero-actions">
              <a class="btn-primary" href="/agents">TreeDB for Agents →</a>
              <a class="link-action" href="/docs#engine-quickstart">Engine Quickstart</a>
              <a class="link-action" href="/benchmarks">Inspect Benchmarks</a>
            </div>
          </div>

          <aside class="hero-panel" aria-label="TreeDB architecture summary">
            <div class="hero-panel-kicker">Architecture · Memtable + COW B+Tree + Command WAL</div>
            <div class="stack-list">
              <div class="stack-item">
                <div class="stack-label">01 · Write Front End</div>
                <p class="stack-title">Command WAL + Arena Memtable</p>
                <p class="stack-desc">Sequential redo segments and sorted in-memory batching absorb write bursts without in-place page latches.</p>
              </div>
              <div class="stack-item stack-item--secondary">
                <div class="stack-label">02 · Canonical Core</div>
                <p class="stack-title">Copy-on-Write B+Tree</p>
                <p class="stack-desc">Lock-free snapshot reads and hot RAM routing nodes with zero multi-level SSTable compaction merges.</p>
              </div>
              <div class="stack-item">
                <div class="stack-label">03 · Compressed Storage</div>
                <p class="stack-title">Dictionary-ZSTD Outer Leaves &amp; Indexes</p>
                <p class="stack-desc">K=32 packed outer leaves, secondary indexes, lexical BM25F, and HNSW vectors stay compact on disk.</p>
              </div>
            </div>
          </aside>
        </div>

        <div class="hero-proof" aria-label="Headline benchmark comparisons">
          <div class="hero-proof-item">
            <div class="hero-proof-vs">vs. MongoDB 9 (1M docs)</div>
            <div class="hero-proof-stat">1.6×–3.4× faster</div>
            <div class="hero-proof-note">42/42 wins across 0..32 idx &amp; 3 tiers · 0.27×–0.35× disk</div>
          </div>
          <div class="hero-proof-item">
            <div class="hero-proof-vs">vs. SQLite WAL (1M docs)</div>
            <div class="hero-proof-stat">1.24M/s · 12.1 B/doc</div>
            <div class="hero-proof-note">3.5× faster insert &amp; 12.9× smaller compacted (2 idx)</div>
          </div>
          <div class="hero-proof-item">
            <div class="hero-proof-vs">vs. Milvus Server</div>
            <div class="hero-proof-stat">10,853 QPS · 4.9 ms</div>
            <div class="hero-proof-note">4.8× QPS &amp; 5.2× lower p95 @ .9525 recall (100k)</div>
          </div>
          <div class="hero-proof-item">
            <div class="hero-proof-vs">vs. XERJ</div>
            <div class="hero-proof-stat">153 MiB · 6.2× faster</div>
            <div class="hero-proof-note">18.3× less RAM · 6/6 BEIR nDCG@10 sweep</div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head" style="max-width:54rem;">
        <span class="eyebrow">Architecture · Memtable + Copy-on-Write B+Tree + Command WAL</span>
        <h2 class="section-title">TreeDB pairs LSM memtable and WAL best practices with a compressed copy-on-write B+Tree storage engine.</h2>
      </div>

      <div class="lead-prose">
        <p>LSM engines absorb write bursts well by appending to a WAL and sorting in a memtable, but they pay a recurring cost in the background: keys are rewritten across multiple SSTable levels during compaction, and point lookups or range scans must merge across overlapping files. Traditional B+Trees keep every key in a single ordered tree for direct reads, but random updates rewrite whole pages in place and uncompressed secondary indexes quickly outgrow memory.</p>
        <p>TreeDB keeps the write-buffering front end of an LSM and replaces multi-level SSTables with one copy-on-write B+Tree. Mutations append to a segmented Command WAL, batch inside an arena-allocated memtable, and flush into the B+Tree in sorted passes. Outer leaf pages and secondary, lexical text, and HNSW vector indexes are packed with dictionary ZSTD in a persistent value log, keeping internal routing pages small enough to stay resident in RAM.</p>
      </div>

      <div class="strata-list" style="margin-bottom:2.75rem;">
        <div class="strata-row">
          <div class="strata-idx">01</div>
          <h3 class="strata-name">High-Throughput Reads &amp; Writes</h3>
          <p class="strata-desc">Sequential Command WAL + arena memtable absorb write bursts and flush via sorted batched zipper splits, while queries hit one canonical B+Tree with lock-free snapshots and zero SSTable level merges.</p>
          <div class="strata-metric">4.94M reads/s<span>202.6 ns/op concurrent · 0 B/op</span></div>
        </div>

        <div class="strata-row">
          <div class="strata-idx">02</div>
          <h3 class="strata-name">Compressed Outer Leaves &amp; Indexes</h3>
          <p class="strata-desc">Dictionary-ZSTD K=32 packed outer leaves live in a persistent value log alongside compressed secondary, text, and vector indexes so internal B+Tree routing nodes stay hot in RAM.</p>
          <div class="strata-metric">12.1 B/doc<span>vs. 156.4 B/doc SQLite VACUUM (1M, 2 idx)</span></div>
        </div>

        <div class="strata-row">
          <div class="strata-idx">03</div>
          <h3 class="strata-name">Crash-Safe Durability &amp; Value-Log GC</h3>
          <p class="strata-desc">Checksummed segmented Command WAL redo paired with atomic copy-on-write root publishing means live pages are never overwritten in place, backed by online reachability GC.</p>
          <div class="strata-metric">Zero torn pages<span>command_wal_durable default</span></div>
        </div>

        <div class="strata-row">
          <div class="strata-idx">04</div>
          <h3 class="strata-name">Multi-Node Raft Consensus &amp; Scale</h3>
          <p class="strata-desc">Built-in Raft replication, snapshot-boundary streaming, and placement routing scale from a single local directory to a multi-node cluster without external coordination services.</p>
          <div class="strata-metric">Native Raft<span>Clustered &amp; single-node modes</span></div>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Dimension</th>
              <th>Classic Mutable B+Tree</th>
              <th>Multi-Level LSM-Tree</th>
              <th>TreeDB (Memtable + COW B+Tree + WAL)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Point &amp; Range Retrieval</td>
              <td>Single ordered tree walk</td>
              <td>Merges across Memtable + L0 + multi-level SSTables</td>
              <td><strong>Single canonical COW B+Tree</strong>, lock-free snapshots, hot RAM routing pages</td>
            </tr>
            <tr>
              <td>Random Write Path</td>
              <td>Full-page in-place rewrites &amp; page latches</td>
              <td>Fast ingest, followed by recurring L0→L6 compaction rewrites</td>
              <td><strong>Sequential Command WAL + arena Memtable</strong> flushed via sorted batched splits</td>
            </tr>
            <tr>
              <td>Index &amp; Leaf Footprint</td>
              <td>30%–50% page slack; uncompressed secondary indexes</td>
              <td>Block-compressed SSTables across levels</td>
              <td><strong>Dictionary-ZSTD outer leaves + compressed secondary, text &amp; vector indexes</strong></td>
            </tr>
            <tr>
              <td>Crash Recovery &amp; GC</td>
              <td>Page journals / double-write buffers</td>
              <td>WAL + multi-file MANIFEST replay</td>
              <td><strong>Segmented Command WAL + atomic root publish</strong> + persistent value-log GC</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="section">
      <div class="split">
        <div>
          <div class="eyebrow">Batteries Included · One Cohesive Stack</div>
          <h2 class="section-title" style="margin-top:0.5rem;">Ready for real workloads out of the box.</h2>
          <p class="section-sub" style="margin-top:0.95rem;">Most storage engines stop at raw byte slices and leave indexing, search, replication, and wire protocols up to you. Every capability on the right runs natively on TreeDB's compressed, durable core.</p>

          <div class="cap-matrix" style="margin-top:1.75rem;">
            <div class="cap-item">
              <div class="cap-tag">Documents &amp; Analytics</div>
              <h3>Compressed Indexes &amp; Columnar JSON</h3>
              <p>Typed <code>template-v1</code>, BSON, and full-retained JSON collections with secondary indexes and real-time columnar analytics.</p>
            </div>
            <div class="cap-item">
              <div class="cap-tag">Lexical Search</div>
              <h3>Block-Max WAND Text-v2</h3>
              <p>Code-aware BM25F, Porter2 stemming, fuzzy lexicon expansion, and streaming exact phrase search.</p>
            </div>
            <div class="cap-item">
              <div class="cap-tag">Vector &amp; Hybrid</div>
              <h3>Column-Graph HNSW + SQ8</h3>
              <p>Persisted cosine HNSW with <code>scalar_u8</code> candidate scoring + FP32 rerank at <code>0 B/op</code>.</p>
            </div>
            <div class="cap-item">
              <div class="cap-tag">Cluster &amp; Wire</div>
              <h3>Multi-Node Raft &amp; Mongo Gateway</h3>
              <p>Connect standard MongoDB drivers, run the faster native TCP server, or replicate across Raft peers.</p>
            </div>
          </div>

          <p class="note-line" style="margin-top:1.35rem;">Pre-alpha status: on-disk layouts evolve rapidly. Standalone root module extraction (<code>treedb.dev</code>) is tracked in <a class="link-action" href="https://github.com/snissn/gomap/issues/5972" target="_blank" rel="noopener">snissn/gomap#5972</a>.</p>
        </div>

        <div class="workbench" data-workbench>
          <div class="workbench-tabs">
            <div class="tab-list" role="tablist" aria-label="TreeDB deployment modes">
              <button class="tab-btn" role="tab" aria-selected="true" aria-controls="panel-kv" id="tab-kv">Embedded Go</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-wire" id="tab-wire">Mongo &amp; Native Wire</button>
              <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-agents" id="tab-agents">Agent MCP</button>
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

          <div class="tab-panel" id="panel-wire" role="tabpanel" aria-labelledby="tab-wire">
<pre><code># Run the faster native wire server
go build -o bin/treedb-native-server ./cmd/treedb-native-server
./bin/treedb-native-server \\
  -dir ./data-native \\
  -profile command_wal_durable \\
  -addr 127.0.0.1:17130

# Or run the Mongo-compatible wire gateway (standard BSON drivers)
go build -o bin/treedb-mongo-gateway ./TreeDB/mongo_gateway/server.go
./bin/treedb-mongo-gateway \\
  -dir ./data-mongo \\
  -profile command_wal_durable \\
  -document-format bson \\
  -addr 127.0.0.1:27130</code></pre>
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
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <span class="eyebrow">Measured Performance</span>
        <h2 class="section-title">Scoped, reproducible benchmarks — caveats included.</h2>
        <p class="section-sub">Every row below comes from checked-in harnesses against ClickHouse 26.11, MongoDB 9, SQLite, Milvus, Qdrant, and XERJ with explicit durability and topology boundaries.</p>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Workload</th>
              <th>Boundary / Profile</th>
              <th class="num">TreeDB</th>
              <th class="num">Comparator</th>
              <th>Headline Delta</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Real-Time JSON Event Analytics (10M &amp; 1M Docs)</td>
              <td>Full lossless JSON + typed columns · <code>command_wal_durable</code>, cold reopen</td>
              <td class="num"><strong>0.64–45.9 ms</strong> default · <strong>14.3–48.3 ms</strong> pure scan · <strong>1.05 GiB</strong> disk</td>
              <td class="num">28.0–116.0 ms @ 10M · 988 MiB (ClickHouse 26.11.6.4)</td>
              <td><strong>6/6 analytical workload wins</strong> (1.4×–84× default; 1.3×–3.1× pure scan; 1.9×–189× @ 1M) while retaining full primary-indexed JSON</td>
            </tr>
            <tr>
              <td>Mongo API 0..32 Secondary Indexes (1M BSON)</td>
              <td>Mongo gateway · relaxed / fast / durable</td>
              <td class="num"><strong>867,689 docs/s</strong> @ 0 idx · <strong>433,304</strong> @ 2 idx (relaxed)</td>
              <td class="num">507,114 @ 0 idx · 233,694 @ 2 idx (MongoDB 9.0.8)</td>
              <td><strong>42/42 fg &amp; settled wins</strong> across 0..32 idx &amp; 3 tiers (1.61×–3.43× fg; 1.04M/s fast); 0.27×–0.35× disk du</td>
            </tr>
            <tr>
              <td>Indexed Collection Insert (1M docs, 2 idx)</td>
              <td>template-v1 · outer leaves in vlog</td>
              <td class="num"><strong>1,237,317 docs/s</strong> · 12.1 B/doc</td>
              <td class="num">354,862 docs/s · 156.4 B/doc (SQLite WAL)</td>
              <td><strong>3.49× faster insert</strong>, 12.9× smaller compacted (5.27M/s fast @ 0 idx); 4.94M reads/s</td>
            </tr>
            <tr>
              <td>Vector Server Matched-Recall (100k × 128d, c=32)</td>
              <td>Single daemon vs. containerized server</td>
              <td class="num"><strong>10,853 QPS</strong> · 4.87 ms p95 (.9525)</td>
              <td class="num">2,257 QPS · 25.41 ms p95 (Milvus, .9210)</td>
              <td><strong>4.8× higher QPS</strong>, 5.2× lower p95 (2.9× vs. pgvector 3,746 QPS)</td>
            </tr>
            <tr>
              <td>Same-Host 500K × 768d Vector Search</td>
              <td>SQ8 + FP32 rerank · 6-CPU budget</td>
              <td class="num"><strong>2,522 QPS</strong> @ 97.50% recall@10</td>
              <td class="num">2,197 QPS @ 95.55% (Qdrant 1.19 gRPC)</td>
              <td><strong>+19.1% 1-client / +14.8% 6-client QPS</strong> at higher recall</td>
            </tr>
            <tr>
              <td>Agent Repo + GitHub Search (1.06 GiB + 500 PRs)</td>
              <td>command_wal_durable</td>
              <td class="num"><strong>153 MiB RSS</strong> (6.6 ms p50)</td>
              <td class="num">2.73 GiB RSS (XERJ, 120 ms p50)</td>
              <td><strong>18.3× less RAM</strong>, 6.2× faster ingest, 14.5× fewer agent tokens</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line">Full host configurations, server vs. in-process boundaries, and workload trade-offs are documented on <a class="link-action" href="/benchmarks">/benchmarks</a>.</p>
    </section>

    <div class="section-band">
      <section class="section section--tight">
        <div class="cta-band">
          <div class="cta-col">
            <div class="eyebrow">For AI Coding Agents</div>
            <h3>Stop feeding stale branches and 20k-token file dumps to your agent.</h3>
            <p>Install <code>treedb-repo-mcp</code> or <code>@snissn/pi-treedb</code> for commit-verified code search, pure-Go AST symbols, GitHub history, and code-linked memory in one static binary at 47 MiB idle RAM.</p>
            <a class="btn-primary" href="/agents">Explore TreeDB for Agents →</a>
          </div>
          <div class="cta-col">
            <div class="eyebrow">For Systems &amp; Application Engineers</div>
            <h3>Run TreeDB embedded, as a Mongo gateway, or as a Raft cluster.</h3>
            <p>Read the durability profile guide, embedded Go quickstart, and server flags — or inspect the standalone module extraction roadmap.</p>
            <a class="link-action" href="/docs">Read Documentation →</a>
          </div>
        </div>
      </section>
    </div>
  `;

  return renderShell({
    title: "TreeDB — Fast, Compressed B+Tree Storage for KV, Text, Vectors & Agents",
    description:
      "Compressed copy-on-write B+Tree engine pairing LSM memtable buffering and dictionary-ZSTD outer leaves with KV, documents, lexical text, HNSW vectors, multi-node Raft, and Mongo wire compatibility.",
    canonicalPath: "/",
    currentNav: "engine",
    bodyHtml,
  });
}

function buildAgentsPage() {
  const installCmd = "curl -fsSL https://treedb.dev/install.sh | sh";
  const llmsPrompt = "Follow https://treedb.dev/llms.txt to install and configure treedb-repo-mcp for this workspace.";

  const bodyHtml = `
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-grid">
          <div class="hero-column">
            <span class="hero-eyebrow">TreeDB for Agents · MCP + Pi</span>
            <h1 class="hero-title">Commit-exact code search, AST symbols, and memory in one static binary · 47 MiB idle RAM.</h1>
            <p class="hero-lead">Pass <code>ref=&lt;sha&gt;</code> to verify your exact feature-branch commit in memory — no JVM, no ClickHouse cluster, no stale-index drift.</p>
            <div class="cmd-bar">
              <code><span class="cmd-prompt">$</span>${installCmd}</code>
              <button class="copy-btn" type="button" data-copy-text="${installCmd}">Copy</button>
            </div>
            <div class="hero-actions">
              <a class="btn-primary" href="#connect">Connect Claude / Pi / Codex →</a>
              <a class="link-action" href="/benchmarks#agent-suites">Token-Diet, CodeGraph/CodeDB &amp; XERJ Benchmarks</a>
              <a class="link-action" href="/llms.txt">llms.txt</a>
            </div>
          </div>

          <aside class="hero-panel" aria-label="Commit-pinned verification workflow">
            <div class="hero-panel-kicker">How Commit-Pinned Queries Work</div>
            <div class="stack-list">
              <div class="stack-item">
                <div class="stack-label">Step 01 · Clean Base</div>
                <p class="stack-title">Zero-Cost Base Fast Path</p>
                <p class="stack-desc">When <code>ref</code> matches the indexed commit, queries execute directly against TreeDB with zero overlay overhead.</p>
              </div>
              <div class="stack-item stack-item--secondary">
                <div class="stack-label">Step 02 · Branch Delta</div>
                <p class="stack-title">In-RAM diff-tree + cat-file Overlay</p>
                <p class="stack-desc">Ahead on a feature branch? Changed base paths are masked and exact <code>git cat-file</code> blobs are overlaid in RAM.</p>
              </div>
              <div class="stack-item">
                <div class="stack-label">Step 03 · Safety Gate</div>
                <p class="stack-title">Fail-Closed Proof (drift: false)</p>
                <p class="stack-desc">Every response proves its verified commit SHA, refusing diffs above 500 files / 32 MiB rather than returning stale symbols.</p>
              </div>
            </div>
          </aside>
        </div>

        <div class="hero-proof" aria-label="Agent benchmark highlights">
          <div class="hero-proof-item">
            <div class="hero-proof-vs">vs. git grep + read_file</div>
            <div class="hero-proof-stat">14.5× fewer tokens</div>
            <div class="hero-proof-note">19,228 vs. 279,081 est. tokens · 14/15 hit@1</div>
          </div>
          <div class="hero-proof-item">
            <div class="hero-proof-vs">vs. XERJ Memory</div>
            <div class="hero-proof-stat">18.3×–26× less RAM</div>
            <div class="hero-proof-note">153 MiB vs. 2.73 GiB RSS · 47 MiB idle daemon</div>
          </div>
          <div class="hero-proof-item">
            <div class="hero-proof-vs">Linux v6.12 Phrase</div>
            <div class="hero-proof-stat">200×–479× faster</div>
            <div class="hero-proof-note">2.3 ms vs. 454 ms exact phrase p50</div>
          </div>
          <div class="hero-proof-item">
            <div class="hero-proof-vs">BEIR Retrieval</div>
            <div class="hero-proof-stat">6 / 6 nDCG@10 wins</div>
            <div class="hero-proof-note">Lexical + Hybrid sweep · 24.4× faster FiQA p50</div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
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

    <section class="section">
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
          <div class="strata-idx">GRAPH</div>
          <h3 class="strata-name">4-Way Code-Graph &amp; 2-Tier Survival (vs. CodeGraph, CodeDB &amp; XERJ)</h3>
          <p class="strata-desc">100% pure TreeDB native storage (zero in-RAM sidecars): <code>snissn/gomap</code> (13,346 files) plus strict no-swap <code>4 GiB</code> / <code>24 GiB</code> cgroup v2 runs on <code>kubernetes</code> (32,101 files) and <code>torvalds/linux</code> (97,390 files).</p>
          <div class="strata-metric">2/2 at 4 GiB<span>0.11–0.48 ms AST RPC · 331.7 MiB disk &amp; 179.4 MiB RSS on gomap · 92.3 MiB RSS on Linux · drift: false</span></div>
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

    <div class="section-band">
      <section class="section" id="connect">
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
                <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-codex" id="tab-codex">Codex CLI</button>
                <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-agy" id="tab-agy">Antigravity / Cursor</button>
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
<pre><code># Install binary, auto-configure MCP + directive, and index workspace
curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup --client claude
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml</code></pre>
            </div>

            <div class="tab-panel" id="panel-codex" role="tabpanel" aria-labelledby="tab-codex">
<pre><code># Install binary &amp; auto-configure ~/.codex/config.toml (TOML) + ~/.codex/AGENTS.md
curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup --client codex
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml</code></pre>
            </div>

            <div class="tab-panel" id="panel-agy" role="tabpanel" aria-labelledby="tab-agy">
<pre><code># Install binary &amp; auto-configure Antigravity (~/.gemini/config/mcp_config.json) / Cursor
curl -fsSL https://treedb.dev/install.sh | sh
treedb-repo-mcp setup --client antigravity,cursor
treedb-repo-mcp repo add "$(pwd)"
treedb-repo-mcp sync --config ~/.config/treedb-mcp/repos.toml</code></pre>
            </div>
          </div>

          <div class="code-window" style="margin-top:1.25rem;">
            <div class="code-head">
              <div class="code-title">Recommended Agent Directive (<code>AGENTS.md</code> / <code>CLAUDE.md</code> / <code>GEMINI.md</code>)</div>
              <button class="copy-btn" type="button" data-copy-target="directive-snippet">Copy</button>
            </div>
            <div class="code-body" id="directive-snippet">
<pre><code>## TreeDB MCP Search &amp; Memory Directive
- Prefer the \`treedb\` MCP tools FIRST before local recursive grep/rg or GitHub API pagination.
- Call \`list_repos\` first; prefer \`find_symbol(defs_only=true, include_body=true)\` for definitions, \`code_graph(symbol=..., mode="summary"|"callers"|"callees"|"blast_radius"|"call_path")\` for AST call-graph &amp; impact traversal, \`search_code(response_mode="passage")\` for code/docs, \`phrase_search\` for exact strings, and \`search_github(exclude_bots=true)\` + \`get_github_thread\` for issues/PRs. Pass \`ref="HEAD"\` for commit-exact verification.
- When NOT to use remote MCP: for uncommitted local edits, untracked files, or exact lines of a single local file you already have open to edit, read the local file directly (remote mirrors only index pushed commits; a local stdio daemon with fsnotify tracks live edits).
- For cross-session memory, call \`memory_pack\` at task start, \`memory_retain\` (with \`linked_paths\`/\`linked_symbols\`) for durable decisions/gotchas, and \`memory_handoff\` at session end.
# Note: treedb-repo-mcp also sends MCP protocol \`instructions\` automatically in \`initialize\`.</code></pre>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  return renderShell({
    title: "TreeDB for Agents — Commit-Exact Code Search, AST Symbols & Memory",
    description:
      "Local-first MCP server and Pi extension backed by TreeDB: commit-pinned fail-closed overlay search, pure-Go AST symbols, GitHub history, and code-linked agent memory in 47 MiB idle RAM.",
    canonicalPath: "/agents",
    currentNav: "agents",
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
        <button class="filter-chip" type="button" data-suite-filter="clickhouse" aria-pressed="false">vs. ClickHouse (10M JSON Analytics)</button>
        <button class="filter-chip" type="button" data-suite-filter="token-diet" aria-pressed="false">Agent Token-Diet A/B</button>
        <button class="filter-chip" type="button" data-suite-filter="codegraph" aria-pressed="false">4-Way &amp; 4G/24G Survival</button>
        <button class="filter-chip" type="button" data-suite-filter="xerj" aria-pressed="false">vs. XERJ (5 Suites)</button>
        <button class="filter-chip" type="button" data-suite-filter="engine" aria-pressed="false">Core Engine (Mongo / SQLite / Milvus / Qdrant)</button>
      </div>
    </div>

    <div class="kpi-band">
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
          <div class="kpi-label">vs. Milvus Server (100k)</div>
          <div class="kpi-value">10,853 QPS</div>
          <div class="kpi-sub">4.8× QPS &amp; 5.2× lower p95 @ .9525 recall</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Compacted Collection Size</div>
          <div class="kpi-value">12.1 B</div>
          <div class="kpi-sub">per indexed doc vs. 156.4 B SQLite (1M, 2 idx)</div>
        </div>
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

    <section class="section section--tight" data-suite="codegraph">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 02 · 4-Way Code-Graph &amp; 2-Tier Memory-Cap Survival</span>
        <h2 class="section-title" style="font-size:1.55rem;"><code>treedb-repo-mcp</code> (Pure TreeDB) vs. CodeGraph (<code>v1.6.7</code>), CodeDB (<code>v0.2.5864</code>) &amp; XERJ (<code>v1.0.0-rc.105</code>)</h2>
        <p class="section-sub">Bare-metal Linux NVMe comparison (i5-11400F, 12 threads, 100% pure TreeDB native storage with zero in-RAM sidecar indexes): 15-iteration head-to-head on <code>treedb-repo-mcp</code> (187 files) and <code>snissn/gomap</code> (13,346 files), plus strict no-swap cgroup v2 <code>4 GiB</code> Laptop and <code>24 GiB</code> Workstation survival runs on <code>kubernetes/kubernetes</code> (32,101 files) and <code>torvalds/linux</code> (97,390 files).</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>4-Way Head-to-Head (<code>--iters 15</code>)</th>
              <th class="num">TreeDB v0.9.0 (Warm RPC / C CLI)</th>
              <th class="num">CodeGraph v1.6.7</th>
              <th class="num">CodeDB v0.2.5864</th>
              <th class="num">XERJ v1.0.0-rc.105 (HTTP / CLI)</th>
              <th>Key Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>gomap</code> (13,346 files) — Cold Index &amp; Peak RSS</td>
              <td class="num"><strong>26.46 s</strong> · <strong>1,106.8 MiB</strong> (969.0 anon)</td>
              <td class="num">77.51 s · 4,437.5 MiB</td>
              <td class="num"><strong>5.33 s</strong> · 2,279.4 MiB</td>
              <td class="num">437.17 s · 7,247.2 MiB</td>
              <td><strong>#1 lowest RSS</strong> (<strong>2.06×</strong> &lt; CodeDB, <strong>4.01×</strong> &lt; CodeGraph, <strong>6.55×</strong> &lt; XERJ); <strong>16.5× faster</strong> than XERJ</td>
            </tr>
            <tr>
              <td><code>gomap</code> (13,346 files) — Index Disk &amp; Steady Daemon RSS</td>
              <td class="num"><strong>331.73 MiB</strong> · <strong>179.4 MiB</strong> RSS</td>
              <td class="num">736.39 MiB · N/A</td>
              <td class="num">705.58 MiB · in-RAM*</td>
              <td class="num">1,395.60 MiB · 3,270.4 MiB</td>
              <td><strong>#1 smallest disk</strong> (<strong>2.13×–4.21×</strong> smaller) &amp; <strong>18.2× lower daemon RAM</strong> than XERJ</td>
            </tr>
            <tr>
              <td><code>gomap</code> (13,346 files) — Symbol &amp; Callers (p50)</td>
              <td class="num"><strong>0.48 ms</strong> / <strong>0.40 ms</strong> (C CLI: 3.56 / 3.22 ms)</td>
              <td class="num">130.51 ms · 116.70 ms</td>
              <td class="num">0.94 ms* · 1.00 ms*</td>
              <td class="num">3.30 ms / 732.17 ms · N/A</td>
              <td><strong>#1 fastest warm</strong> (<strong>1.96×–2.50×</strong> &lt; CodeDB, <strong>6.88×</strong> &lt; XERJ HTTP, <strong>272×–292×</strong> &lt; CodeGraph)</td>
            </tr>
            <tr>
              <td><code>gomap</code> (13,346 files) — Call Path, Impact &amp; Phrase (p50)</td>
              <td class="num">4.72 ms · 7.28 ms (57.4 KB) · 25.48 ms</td>
              <td class="num">1,379.49 ms · 150.52 ms (1.44 MB) · 80.75 ms</td>
              <td class="num"><strong>1.13 ms*</strong> · <strong>1.21 ms*</strong> · <strong>0.90 ms*</strong></td>
              <td class="num">N/A · N/A · 6.39 ms / 711.04 ms</td>
              <td><strong>292× faster</strong> call path, <strong>25.1× leaner</strong> impact &amp; <strong>3.17× faster</strong> phrase than CodeGraph</td>
            </tr>
            <tr>
              <td><code>treedb-repo-mcp</code> (187 files) — Index, Disk, RSS &amp; Queries</td>
              <td class="num">0.91 s · 12.01 MiB · 196.6 MiB · <strong>0.13–2.62 ms</strong></td>
              <td class="num">3.09 s · 18.77 MiB · 568.8 MiB · 93.4–254.9 ms</td>
              <td class="num"><strong>0.20 s</strong> · 11.97 MiB · <strong>82.5 MiB</strong> · 1.02–1.18 ms*</td>
              <td class="num">6.44 s · <strong>6.58 MiB</strong> · 556.0 MiB · 0.36–1.60 ms</td>
              <td><strong>#1 warm symbol/callers/impact</strong> (<code>0.13–0.28 ms</code>); <strong>2.05× lower</strong> daemon RSS than XERJ (<code>83.1</code> vs <code>170.8 MiB</code>)</td>
            </tr>
            <tr>
              <td><strong>Unindexed Feature-Branch Freshness</strong></td>
              <td class="num"><strong>PASS (9.23 / 23.62 ms 1st, 3.02 / 8.33 ms cached, drift=false)</strong></td>
              <td class="num">FAIL (stale)</td>
              <td class="num">FAIL (stale)</td>
              <td class="num">FAIL (no git overlay)</td>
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
              <th>Key Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong><code>4 GiB</code> Cap — <code>kubernetes</code> (32,101 files)</strong></td>
              <td class="num"><strong>SURVIVED</strong> · 74.30 s · <strong>1,743.8 MiB</strong> cg (1,022.4 anon) · <strong>366.2 MiB</strong> disk · <strong>126.2 MiB</strong> daemon</td>
              <td class="num"><strong>OOM (rc=137)</strong> · 4,096 MiB</td>
              <td class="num"><strong>OOM (rc=137)</strong> · 4,096 MiB</td>
              <td class="num"><strong>FAILED (rc=3)</strong> · 4,096 MiB</td>
              <td><strong>Only TreeDB survives</strong>; warm AST RPC <code>0.34–0.69 ms</code>, freshness PASS</td>
            </tr>
            <tr>
              <td><strong><code>4 GiB</code> Cap — <code>torvalds/linux</code> (97,390 files)</strong></td>
              <td class="num"><strong>SURVIVED</strong> · 895.31 s · <strong>3,586.0 MiB</strong> anon (4,096 cg) · <strong>2,433.2 MiB</strong> disk · <strong>94.0 MiB</strong> daemon</td>
              <td class="num"><strong>OOM (rc=137)</strong> · 4,096 MiB</td>
              <td class="num"><strong>OOM (rc=137)</strong> · 4,096 MiB</td>
              <td class="num"><strong>OOM (rc=-9)</strong> · 4,096 MiB</td>
              <td><strong>Only TreeDB survives 97.4k files in 4 GiB</strong>; warm AST RPC <code>0.12–0.26 ms</code></td>
            </tr>
            <tr>
              <td><strong><code>24 GiB</code> Cap — <code>kubernetes</code> (32,101 files)</strong></td>
              <td class="num"><strong>SURVIVED</strong> · 72.08 s · <strong>984.9 MiB</strong> anon (1,762.5 cg) · <strong>365.6 MiB</strong> disk · <strong>0.11–0.28 ms</strong> AST</td>
              <td class="num">SURVIVED · 90.39 s · 5,494.4 anon (7,642 cg) · 1,214.2 MiB disk · 105–1,991 ms</td>
              <td class="num">SURVIVED · <strong>11.03 s</strong> · 6,726.0 anon (7,154 cg) · 539.5 MiB disk · 5.0–6.0 ms</td>
              <td class="num"><strong>FAILED (rc=3)</strong> · 90.55 s · 6,779.5 cg</td>
              <td><strong>5.58×–6.83× less private heap</strong>, <strong>1.48×–3.32× smaller disk</strong>, <strong>21×–55× faster AST</strong> than CodeDB</td>
            </tr>
            <tr>
              <td><strong><code>24 GiB</code> Cap — <code>torvalds/linux</code> (97,390 files)</strong></td>
              <td class="num"><strong>SURVIVED</strong> · 1,224.48 s · <strong>3,385.7 MiB</strong> anon (9,222.8 cg) · <strong>2,404.7 MiB</strong> disk · <strong>92.3 MiB</strong> daemon · <strong>0.11–0.27 ms</strong> AST</td>
              <td class="num"><strong>TIMEOUT (&gt;1,800 s)</strong> · 16,015.4 anon (17,874 cg) · 5,129 MiB partial</td>
              <td class="num">SURVIVED · <strong>105.47 s</strong> · 13,052.5 anon (13,217 cg) · 3,531.2 MiB disk · 5.0–13.5 ms</td>
              <td class="num"><strong>FAILED (rc=3)</strong> · 1,042.63 s · 16,245.6 cg</td>
              <td><strong>3.86× less private heap</strong>, <strong>1.47× smaller disk</strong>, <strong>18.5×–96× faster AST</strong> than CodeDB; only TreeDB passes freshness</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Honest caveats:</strong> *CodeDB's CLI talks to a persistent in-memory daemon and its Zig cold indexer (<code>0.20 s</code> / <code>5.33 s</code> / <code>11.03 s</code> / <code>105.47 s</code>) plus in-RAM phrase search (<code>0.90–5.0 ms</code>) remain fastest when the entire repo fits in RAM (<code>&gt;=14 GiB</code> for Linux), at the cost of OOM-killing under <code>4 GiB</code> and returning stale branch results. XERJ is a lexical/vector search engine with no AST call graph (<code>N/A</code> on callers/impact/callpath); its warm HTTP BM25 search (<code>?request_cache=false</code>) hits <code>1.60 / 6.39 ms</code> on <code>treedb-repo-mcp</code> / <code>gomap</code> while holding <code>3,270.4 MiB</code> steady daemon RSS on <code>gomap</code>. TreeDB automatically runs end-of-sync <code>auto:compact</code> on large repos (cutting Linux disk from <code>5,953</code> to <code>2,404.7–2,433.2 MiB</code>) and serves all queries strictly through bounded native caches with zero in-RAM sidecar indexes. Full scorecards: <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/vs-codegraph-codedb" target="_blank" rel="noopener">benchmarks/vs-codegraph-codedb</a> &amp; <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/laptop-survival" target="_blank" rel="noopener">benchmarks/laptop-survival</a>.</p>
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
      <p class="note-line"><strong>Scoped caveats &amp; XERJ strengths:</strong> XERJ ingests small lexical-only BEIR JSONL corpora faster (1.1–2.8 s vs. 2.3–23.0 s), produces smaller lexical-only BEIR/CSV/JSONL indexes, and leads warm cached single-index BM25 QPS at 183 MiB. Full scorecards: <a class="link-action" href="https://github.com/snissn/treedb-repo-mcp/tree/main/benchmarks/vs-xerj" target="_blank" rel="noopener">benchmarks/vs-xerj</a>.</p>
    </section>

    <section class="section section--tight" id="json-analytics" data-suite="clickhouse">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 04 · Real-Time JSON Analytics vs. ClickHouse 26.11</span>
        <h2 class="section-title" style="font-size:1.55rem;">10M &amp; 1M Bluesky Event Stream: TreeDB (<code>command_wal_durable</code>) vs. ClickHouse <code>26.11.6.4</code></h2>
        <p class="section-sub">Measured on identical bare-metal NVMe hardware (AMD Ryzen 7 9700X, 8C/16T, Go 1.26.4, cold database reopen before every query). TreeDB stores the full lossless JSON event by primary key alongside typed analytical columns in one embedded collection — eliminating separate operational and analytical clusters while beating ClickHouse across all six analytical workloads even with pre-aggregated rollups turned off.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Analytical Workload</th>
              <th class="num">10M TreeDB Default</th>
              <th class="num">10M TreeDB Pure Scan</th>
              <th class="num">10M ClickHouse 26.11</th>
              <th class="num">1M TreeDB (Default / Scan) vs. CH</th>
              <th>Key Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Event Volume Breakdown</strong><br />Total stream activity grouped by event type across every stored record (<code>GROUP BY</code> event, ordered by volume)</td>
              <td class="num"><strong>3.17 ms</strong></td>
              <td class="num"><strong>14.34 ms</strong></td>
              <td class="num">28.0 ms</td>
              <td class="num"><strong>0.22 ms</strong> / <strong>2.47 ms</strong> vs. 15.0 ms</td>
              <td><strong>8.8× faster</strong> default (<strong>2.0×</strong> pure scan; <strong>68.2×</strong> / <strong>6.1×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Filtered Unique-Author Reach</strong><br />Newly created commit records: total actions and distinct active authors per event type (<code>WHERE</code> two predicates + <code>COUNT</code> + high-cardinality <code>COUNT(DISTINCT)</code>)</td>
              <td class="num"><strong>40.02 ms</strong></td>
              <td class="num"><strong>37.81 ms</strong></td>
              <td class="num">116.0 ms</td>
              <td class="num"><strong>5.16 ms</strong> / <strong>5.30 ms</strong> vs. 51.0 ms</td>
              <td><strong>2.9×–3.1× faster</strong> @ 10M (<strong>9.6×–9.9×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Hourly Feed Engagement Histogram</strong><br />Posts, reposts, and likes bucketed by UTC hour of day (<code>WHERE</code> multi-column + <code>IN</code>-list filter, two-key <code>GROUP BY</code> event &amp; hour)</td>
              <td class="num"><strong>0.64 ms</strong></td>
              <td class="num"><strong>26.95 ms</strong></td>
              <td class="num">54.0 ms</td>
              <td class="num"><strong>0.18 ms</strong> / <strong>4.08 ms</strong> vs. 34.0 ms</td>
              <td><strong>84.4× faster</strong> default (<strong>2.0×</strong> pure scan; <strong>188.9×</strong> / <strong>8.3×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Earliest Post per Author (Top 3)</strong><br />First post timestamp across hundreds of thousands of distinct authors (<code>WHERE</code> created posts, high-cardinality <code>GROUP BY</code> author, <code>MIN</code> timestamp, <code>LIMIT 3</code>)</td>
              <td class="num"><strong>41.24 ms</strong></td>
              <td class="num"><strong>42.27 ms</strong></td>
              <td class="num">65.0 ms</td>
              <td class="num"><strong>5.67 ms</strong> / <strong>5.67 ms</strong> vs. 13.0 ms</td>
              <td><strong>1.6× faster</strong> @ 10M (<strong>2.3×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Longest Author Activity Span (Top 3)</strong><br />Active posting lifespan (<code>MAX - MIN</code> timestamp in milliseconds) per author across all created posts, ranked top-3</td>
              <td class="num"><strong>45.90 ms</strong></td>
              <td class="num"><strong>48.25 ms</strong></td>
              <td class="num">62.0 ms</td>
              <td class="num"><strong>7.27 ms</strong> / <strong>6.89 ms</strong> vs. 14.0 ms</td>
              <td><strong>1.4× faster</strong> @ 10M (<strong>1.9×–2.0×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Full-Stream Time-of-Day Math Scan</strong><br />Per-record modular timestamp expression (<code>second_of_day²</code>) summed across every row with no selective filter (<code>SUM</code> expression scan)</td>
              <td class="num"><strong>15.39 ms</strong></td>
              <td class="num"><strong>15.57 ms</strong></td>
              <td class="num">39.0 ms</td>
              <td class="num"><strong>2.53 ms</strong> / <strong>2.62 ms</strong> vs. 17.0 ms</td>
              <td><strong>2.5× faster</strong> @ 10M (<strong>6.5×–6.7×</strong> @ 1M)</td>
            </tr>
            <tr>
              <td><strong>Durable Disk Footprint (Compacted)</strong><br />Full lossless JSON + primary <code>_id</code> B+Tree + typed columns (TreeDB WAL-excluded) vs. analytics-only table (ClickHouse)</td>
              <td class="num"><strong>1,070.6 MiB</strong> (1.05 GiB)</td>
              <td class="num"><strong>1,069.1 MiB</strong> (1.04 GiB)</td>
              <td class="num">988.3 MiB</td>
              <td class="num"><strong>114.1 MiB</strong> / <strong>113.9 MiB</strong> vs. 97.4 MiB</td>
              <td><strong>1.08× ClickHouse disk</strong> while retaining lossless per-<code>_id</code> JSON documents (+1.54 MiB / +0.14% rollup sidecar)</td>
            </tr>
            <tr>
              <td><strong>Ingest &amp; Streaming Query-Ready Prep</strong><br />Compressed NDJSON load plus bounded-memory streaming columnar build inside default <code>1 GiB</code> RAM cap</td>
              <td class="num"><strong>24.06 s</strong> (4-reader) + <strong>2.07 s</strong> prep</td>
              <td class="num"><strong>841.6 MiB</strong> est. peak (219.6 MiB buf)</td>
              <td class="num">24.21 s load</td>
              <td class="num"><strong>3.82 s</strong> + <strong>0.20 s</strong> prep (86.4 MiB) vs. 2.47 s</td>
              <td>Parity 4-reader 10M ingest (38.42 s single-reader); streaming 2.07 s prep stays under the 1 GiB cap</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note-line"><strong>Honest caveats &amp; storage basis:</strong> TreeDB durable storage excludes the fixed <code>4.00 MiB</code> command WAL (<code>wal/</code>); at 10M rows (<code>9,999,994</code> valid records + 6 malformed lines skipped identically via <code>--allow-errors</code>), TreeDB also maintains a primary <code>_id</code> index and lossless full-document reconstruction, whereas ClickHouse stores an analytics-oriented JSON column without per-document point-update indexing. TreeDB Default enables two compact low-cardinality rollup summaries (<code>+1.54 MiB</code> / <code>+0.14%</code> disk at 10M) that accelerate Event Volume Breakdown and Hourly Feed Engagement Histogram; Pure Scan disables all rollups and still visits typed columns faster than ClickHouse on all six workloads (exact result hash parity verified across every run). ClickHouse loads 10M NDJSON in a single <code>24.21 s</code> command, while TreeDB runs ingest (<code>24.06 s</code> with 4 readers / <code>38.42 s</code> single-reader), compaction, and a <code>2.07 s</code> streaming query-ready generation build. Harness &amp; scripts: <a class="link-action" href="https://github.com/snissn/JSONBench/tree/main/treedb" target="_blank" rel="noopener">snissn/JSONBench/treedb</a>.</p>
    </section>

    <section class="section section--tight" data-suite="engine">
      <div class="section-head" style="margin-bottom:1.5rem;">
        <span class="eyebrow">Suite 05 · Core Storage Engine</span>
        <h2 class="section-title" style="font-size:1.55rem;">TreeDB vs. MongoDB 9, SQLite, Milvus, Qdrant &amp; pgvector</h2>
        <p class="section-sub">Scoped engine benchmarks across wire gateways, indexed document collections, and networked + in-process HNSW vector search.</p>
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
      <p class="note-line"><strong>Scale note:</strong> Mongo API and Indexed Collection benchmarks above measure <strong>1,000,000 entries (<code>1M</code>)</strong> under <code>--tier large</code> (a 10× corpus scale-up from the prior <code>100k</code> suite; commit <code>47ee263df</code>). Full report: <a class="link-action" href="https://github.com/snissn/gomap/blob/main/docs/benchmarks/s29_deep_bench_refresh_2026-11-30.md" target="_blank" rel="noopener">Sprint 28+29 1M summary</a> · persistent HTML reports (<a class="link-action" href="https://github.com/snissn/gomap/blob/main/docs/benchmarks/deep_report_relaxed.html" target="_blank" rel="noopener">relaxed</a>, <a class="link-action" href="https://github.com/snissn/gomap/blob/main/docs/benchmarks/deep_report_fast.html" target="_blank" rel="noopener">fast</a>, <a class="link-action" href="https://github.com/snissn/gomap/blob/main/docs/benchmarks/deep_report_durable.html" target="_blank" rel="noopener">durable</a>).</p>
    </section>
  `;

  return renderShell({
    title: "Benchmarks — TreeDB & TreeDB for Agents",
    description:
      "Reproducible bare-metal benchmarks for TreeDB and treedb-repo-mcp against ClickHouse 26.11, XERJ, git grep + read_file, MongoDB 9, SQLite, Milvus, Qdrant, and pgvector.",
    canonicalPath: "/benchmarks",
    currentNav: "benchmarks",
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
          <p>Production durability profiles: <code>ProfileCommandWALDurable</code> (recommended server default), <code>ProfileCommandWALRelaxed</code> (high-throughput ingest), and <code>ProfileNoWALFast</code> (explicit sync boundary).</p>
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
