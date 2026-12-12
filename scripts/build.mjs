import { CLICKBENCH_HOT_COLUMNS, CLICKBENCH_ROWS } from "../src/data/clickbench.mjs";
import { agentResults } from "../src/data/agents.mjs";
import { blues as blueScale, greens as greenScale, reds as crimsonScale, papers as ivoryScale, brandGreen, oklch, collections, defaultCollection } from "../public/palette-colors.js";
import { measureHarmony, patterns } from "../public/palette.js";

import { clickhouseQueries, autoReadings, scanReadings } from "../src/data/queries.mjs";
import { searchBenchMarkdown } from "../src/data/searchbench.mjs";

function guideScans() {
  return scanReadings.map(({ title, warm, cold }, i) => {
    const last = i === scanReadings.length - 1;
    return `${last ? "and " : ""}${title} \`${warm.ms} ms\`${i === 0 ? " warm" : ""} / \`${cold.ms} ms\`` +
      `${i === 0 ? " cold" : ""} (\`${warm.ratio}x\` / \`${cold.ratio}x\`)`;
  }).join(", ");
}

function guideAuto() {
  return autoReadings.map(({ title, warm, cold, compacted }, i) =>
    `${title} to \`${warm.ms} ms\` warm / \`${cold.ms} ms\` cold (\`${warm.ratio}x\` / \`${cold.ratio}x\`` +
    `${i === 0 ? " vs. ClickHouse" : ""}; \`${compacted.ms} ms\` / \`${compacted.ratio}x\` cold after ZSTD compaction)`
  ).join(" and ");
}

function queryMarkdown(query) {
  const reading = ({ clickhouse, postLoad: { auto, scan } }, baselineLabel) => {
    const time = (ms) => ms ? `\`${ms} ms\`` : "Unavailable";
    const ratio = (result) => result?.ratio ? `**\`${result.ratio}x\`**` : "Not comparable";
    return `**${time(auto?.ms)}** auto / **${time(scan?.ms)}** pure vs. ${time(clickhouse)}` +
      `${baselineLabel} (${ratio(auto)} auto · ${ratio(scan)} pure)`;
  };
  const sql = query.sql.replace(/\s*\n\s*/g, " ").replace(/;$/, "");
  return `    - **${query.title}** (\`${sql}\`): Warm ${reading(query.warm, " ClickHouse")}; Cold ${reading(query.cold, "")}.`;
}

function compactedMarkdown(query, cache) {
  const { auto, scan } = query[cache].compacted;
  const timings = `\`${auto?.ms ?? "—"} | ${scan?.ms ?? "—"} ms\``;
  const ratios = `\`${auto?.ratio ?? "—"}${auto?.ratio ? "x" : ""} | ${scan?.ratio ?? "—"}${scan?.ratio ? "x" : ""}\``;
  const emphasis = cache === "cold" && ["Q1", "Q3", "Q4"].includes(query.id) ? "**" : "";
  return `${query.compactionLabel} ${emphasis}${timings}${emphasis} (${ratios})`;
}

// The first option in each group is the preview default.
const lighterFirst = ([original, lighter, ...rest]) => [lighter, original, ...rest];
const studioDefault = collections[defaultCollection];
const studioBrand = brandGreen(studioDefault.green[2].split(" ")[0]);
const [darkGreen, darkBright] = studioDefault.green[3].split(" ");
const studioDarkBrand = brandGreen(darkGreen, "dark", darkBright);
const greens = [studioDefault.green, ...greenScale];
const blues = [studioDefault.blue, ...blueScale];
const reds = [studioDefault.red, ...lighterFirst(crimsonScale)];
const papers = [studioDefault.paper, collections.Sunrise.paper, ...lighterFirst(ivoryScale)];

function buildMarkdownPages() {
  const indexMd = `# TreeDB

> TreeDB is a new B+Tree database engine built for speed, durability, and RAM/disk efficiency.

> **Pre-Alpha Developer Preview:** TreeDB is in Pre-Alpha Developer Preview — APIs & on-disk formats may evolve. Test it out & share feedback on GitHub: https://github.com/snissn/gomap

TreeDB has insane performance. Check out our [benchmarks](https://treedb.dev/benchmarks).

## Start with TreeDB-Powered Code Search and Memory for Your Agents

On SWE-bench Verified, TreeDB lifts pass rate from **10/20 to 15/20** with **${agentResults.swe.tokens} fewer tokens per solved issue** (78.2k vs. 107.5k). On ORCA-Bench SRE incidents, root-cause accuracy jumps from **52% to 87%** with **0 hallucinations**.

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

- **ORCA-Bench (N=23 SRE incidents):** \`${agentResults.orca.after.replace(" / ", "/")}\` vs. \`${agentResults.orca.before.replace(" / ", "/")}\` Vanilla (\`8/8 = 100%\` on Hard; \`0\` hallucinations vs. \`4\` Vanilla).
- **SWE-bench Verified (N=20 GitHub issues):** \`${agentResults.swe.after.replace(" / ", "/")}\` vs. \`${agentResults.swe.before.replace(" / ", "/")}\` Vanilla (\`0\` regressions; \`${agentResults.swe.tokens}\` tokens per solved issue: \`78,184\` vs. \`107,524\`).
- **Token-Diet v2 (N=8 multi-hop, Gemini):** \`${agentResults.tokenDiet.after.replace(" / ", "/")}\` vs. \`${agentResults.tokenDiet.before.replace(" / ", "/")}\` Vanilla (\`${agentResults.tokenDiet.tokens}\` tokens/solve; on the 6 tasks both solved: \`8.3\` vs. \`10.2\` turns, \`18.7 s\` vs. \`22.4 s\`).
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
- **Strict pure column scan (\`no_aggregate_metadata\`) at 1B (MinLZ):** Sweeps all \`5/5\` official JSONBench queries warm and cold vs. ClickHouse 26.12 — ${guideScans()}.
- **Default automatic aggregate metadata (\`auto_aggregate_metadata\`):** Maintains a \`1,834 B\` consolidated generation-level rollup on 1B rows — accelerating ${guideAuto()} with 5/5 bit-exact SHA-256 parity.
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

${searchBenchMarkdown("object-storage")}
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

- **ORCA-Bench (N=23 SRE incidents):** \`${agentResults.orca.after.replace(" / ", "/")}\` vs. \`${agentResults.orca.before.replace(" / ", "/")}\` Vanilla (\`8/8 = 100%\` Hard; \`0\` hallucinations vs. \`4\` Vanilla).
- **SWE-bench Verified (N=20 GitHub issues):** \`${agentResults.swe.after.replace(" / ", "/")}\` (with scoped handoff) vs. \`${agentResults.swe.before.replace(" / ", "/")}\` Vanilla (\`0\` regressions; \`78,184\` vs. \`107,524\` tokens/solve, \`${agentResults.swe.tokens}\`).
- **Token-Diet v2 (N=8 multi-hop, Gemini):** \`${agentResults.tokenDiet.after.replace(" / ", "/")}\` vs. \`${agentResults.tokenDiet.before.replace(" / ", "/")}\` Vanilla (\`0\` regressions; \`71,331\` vs. \`84,280\` tokens/solve, \`${agentResults.tokenDiet.tokens}\`; on the 6 tasks both solved: \`8.3\` vs. \`10.2\` turns, \`18.7 s\` vs. \`22.4 s\`).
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
${clickhouseQueries.map(queryMarkdown).join("\n")}
  - **Post-ZSTD Compaction (\`94.80 GiB\`, 518 x 2M-row parts, 5/5 exact SHA-256 parity):**
    - Warm (Auto | Pure): ${clickhouseQueries.map(query => compactedMarkdown(query, "warm")).join(", ")}.
    - True OS-Cold (\`drop_caches=3\`, Auto | Pure): ${clickhouseQueries.map(query => compactedMarkdown(query, "cold")).join(", ")}.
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

${searchBenchMarkdown("benchmarks")}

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

  function paletteLine(role, [, name, light, dark], labels = ["", "bright ", "soft ", "tint "]) {
    const format = (scale) => scale.split(" ").map((hex, i) => labels[i] + "`" + hex + "`").join(" / ");
    const hue = (scale) => Math.round(oklch(scale.split(" ")[0]).hue) % 360 + "°";
    const angles = hue(light) === hue(dark) ? hue(light) : hue(light) + " light / " + hue(dark) + " dark";
    return `- **${role} (${name} · OKLCH ${angles}):** Light ${format(light)} · Dark ${format(dark)}`;
  }

  function harmonyLine(theme, column) {
    const { best, points } = measureHarmony([greens, blues, reds].map((options) =>
      oklch(options[0][column].split(" ")[0]).hue,
    ));
    const gaps = points.map((p) => p.gap.toFixed(1) + "°").join(" / ");
    return `- **${theme}** · ${gaps} · ${best.name} · ${best.error.toFixed(1)}° average gap difference`;
  }

  const palletteMd = `# TreeDB Palette Studio & Component Kit

> **Pre-Alpha Developer Preview:** TreeDB is in Pre-Alpha Developer Preview — APIs & on-disk formats may evolve. Test it out & share feedback on GitHub: https://github.com/snissn/gomap

## ${defaultCollection} · Default palette

${paletteLine("Paper & Ink", papers[0], ["canvas ", "recessed ", "surface ", "text "])}
${paletteLine("Primary Green", greens[0])}
${paletteLine("Secondary Blue", blues[0])}
${paletteLine("Warm / Semantic Red", reds[0])}

The Sunrise palettes keep Base and Bright the same in both themes. Soft and Tint adapt to the background. Button hovers and notice icons share Bright. For example, \`--accent-hover\` and \`--accent-icon\` both reference \`--accent-bright\`. Badges use Soft.

The logo nodes and “DB” use \`--brand-green\` (\`${studioBrand}\`). In light mode, the mark keeps 70% of the primary green’s HSL lightness. In dark mode, brand green (\`${studioDarkBrand}\`) sits 8 OKLCH lightness points above Bright, capped at white. Buttons and benchmark headings use the primary green.

Paper & Ink starts in Harmonized mode. It keeps Canvas fixed and derives Recessed, Surface and Text in OKLab. On light paper, Recessed combines the canvas tint with green, red and the complement of blue. Surface is white at 99% canvas lightness or higher. On dark paper, Recessed and Surface share a faint tint of canvas, green and blue, with Recessed slightly lighter. Text takes its hue from blue. The studio checks for at least 4.5∶1 text contrast on all three backgrounds. [Manual mode](https://treedb.dev/palette/?paper=manual) lets you edit each swatch independently.

## Color harmony

The default OKLCH hue gaps run from green to blue to red and back to green. The closest of the triadic, split-complementary and analogous patterns has the smallest mean absolute difference between sorted gaps. The canvas also appears on the wheel and contributes to the area-weighted lightness and chroma estimates.

${harmonyLine("Light", 2)}
${harmonyLine("Dark", 3)}

[Preview the palette](https://treedb.dev/pallette) to edit swatches, lock rows, compare ${Object.keys(collections).join(", ")} and copy the current CSS.

- Blue presets include ${blues.map(([, name]) => name).join(", ")}.
- Green presets include ${greens.map(([, name]) => name).join(", ")}.
- Red presets include ${reds.map(([, name]) => name).join(", ")}.
- Paper & Ink presets include ${papers.map(([, name]) => name).join(", ")}.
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

export { buildMarkdownPages, studioDefault, studioBrand, studioDarkBrand };

export function checkRoutes(routes, reserved) {
  const owned = new Set(reserved);
  for (const route of routes) {
    if (owned.has(route)) throw new Error(`Duplicate static route /${route}`);
    owned.add(route);
  }
}
