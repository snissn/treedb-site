import { readFileSync } from "node:fs";
import { benchmarkReport, jsonTimings } from "./benchmark-report.mjs";
import { layoutMarkdown } from "./markdown-table.mjs";
import { agentGuide, agentInstall, codeTrial, databaseGuide, databaseIntro, localDemo } from "./reader-guides.mjs";
import {
  comparisonSource, layouts, layoutColumns, layoutRows, loadColumns, loadRows,
  matrixSource, measurements, queryColumns, queryResults,
} from "../src/content/analytics-tables.ts";
import { packInstall, publicPacks, templates } from "../src/content/object-storage-examples.ts";
import { snapshotPackage, snapshotReads, snapshotRevision, snapshotRun, snapshotSetup, snapshotZip } from "../src/data/snapshot.mjs";
import { browserBuild, browserSource } from "../src/data/browser.mjs";
import { atlasBlockCommand, atlasBuild, atlasPipeline, atlasReads, atlasRequests, atlasResult, atlasRevision, atlasSearch, atlasSources } from "../src/data/atlas.mjs";
import { engineSummary } from "../src/data/engine.mjs";
import { baselines, distribution } from "../src/content/clickbench-tables.ts";
import { CLICKBENCH_HOT_COLUMNS, best as bestTimes, first, grouped, groupedPct, queries } from "../src/data/clickbench.mjs";
import { examples as engineExamples, engineLinks } from "../src/content/engine-examples.ts";
import { eventsOutput, eventsSteps, eventsZip } from "../src/data/events.mjs";
import { goApi, goVersion } from "../src/data/go-package.ts";
import { goOpen, goQuickstart, goResult, keyZip, rangeZip, scanProgram, scanOutput } from "../src/data/go.mjs";
import { agentResults, evaluationSource, example } from "../src/data/agents.mjs";
import { cases } from "../src/data/use-cases.mjs";
import { footprintNotes, footprints } from "../src/content/use-cases-tables.ts";
import { demoCheckout, demos, traceCommand } from "../src/content/use-cases-examples.ts";
import { addRepo, dashboards, indexFolder, serveFolder, okfSource, examples as parquetExamples, parquetSource } from "../src/content/docs-examples.ts";
import { servers, prompts } from "../src/content/agent-examples.ts";
import { autoSetup, piExtension } from "../src/data/setup.ts";
import { blues as blueScale, greens as greenScale, reds as crimsonScale, papers as ivoryScale, brandGreen, oklch, collections, defaultCollection } from "../public/palette-colors.js";
import { measureHarmony, patterns } from "../public/palette.js";
import { jsonStudy } from "../src/data/jsonbench.mjs";
import { searchBenchMarkdown } from "../src/data/searchbench.mjs";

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
  const pilot = `[Agent pilot and grading scripts](${evaluationSource}). Each comparison lists grep and file reads first. The Gemini runs used gemini-3-flash-preview.

- **SWE-bench Verified (20 issues)**. The agent named a file from the reference patch in ${agentResults.swe.before} vs. ${agentResults.swe.after} with a scoped handoff. The grader checked filenames only. It did not evaluate issue resolution. Mean tokens per attempt rose (${agentResults.swe.meanTokens}). Total tokens divided by file hits fell (${agentResults.swe.perHit}, ${agentResults.swe.tokens}).
- **ORCA-Bench (23 incidents)**. The agent identified the active fault in ${agentResults.orca.before} vs. ${agentResults.orca.after} with the search skill.
- **Token-Diet v2 (8 multi-hop tasks, Gemini)**. ${agentResults.tokenDiet.before} vs. ${agentResults.tokenDiet.after} with the search skill.
- **Token-Diet v2 (3 valid pairs, Claude Code CLI)**. ${agentResults.claude.before} vs. ${agentResults.claude.after} with the search skill.`;

  const tryEvents = `[Try JSON in Go](https://treedb.dev/analytics#json-example) to read one event and count three. [Download the Go project](https://treedb.dev${eventsZip}).`;

  const goLinks = (example) => [
    `Go API · ${goVersion}`, ...goApi(example).map(({ name, href }) => `[${name}](${href})`),
  ].join(" · ");
  const goGuide = `[Download the key example](https://treedb.dev${keyZip}) for Go 1.26. Unzip it and run \`go run .\` in \`treedb-key\`. It prints \`Honolulu\` and leaves the database in \`./data\`.

${goLinks("key")}

To build from scratch, create a module in an empty directory and add TreeDB.

\`\`\`sh
${goQuickstart[0].code}
\`\`\`

Save this as \`main.go\`. The program opens \`./data\`, writes the key \`city:hnl\` and reads it back.

\`\`\`go
${goOpen}
\`\`\`

\`\`\`sh
${goQuickstart[2].code}
\`\`\`

Expected output: \`${goResult}\`.`;

  const indexMd = `${databaseIntro}

## Write and read a key

${goGuide}

${tryEvents}

[Compare all five queries on one billion Bluesky events](https://treedb.dev/benchmarks#json-analytics), including column scans and default aggregate metadata.

## Explore TreeDB

- [Use cases](https://treedb.dev/use-cases.md) with example workloads and commands
- [Storage engine](https://treedb.dev/engine.md) with a Go range scan and durability settings
- [Object storage](https://treedb.dev/object-storage.md) with remote reads in a browser and CLI
- [JSON analytics](https://treedb.dev/analytics.md) comparing reads and disk use on ten million events
- [Benchmarks](https://treedb.dev/benchmarks.md) with measurements, sources and test conditions
- [ClickBench](https://treedb.dev/clickbench.md) with SQL and timings for all 43 queries
- [Documentation](https://treedb.dev/docs.md) for the Go library and local servers
- [TreeDB for Agents](https://treedb.ai/agents.md) for repository search and agent setup
`;

  const serverGuide = `## Local server commands

Install the TreeDB CLI first. Choose one integration.

${Object.values(servers).map(({ label, detail, code }) =>
  `### ${label}

${detail}

\`\`\`sh
${code}
\`\`\``).join("\n\n")}`;

  const agentsMd = `# TreeDB for Agents (\`treedb-repo-mcp\`)

> Local code search, AST call graphs, GitHub PR history, and git-drift-checked memory in one static MIT-licensed Go binary.

## ${example.title}

${example.steps.map(step => `- **${step.label}** [${step.code}](${step.href}). ${step.detail}`).join("\n")}

${codeTrial}

## Install

${agentInstall}

${serverGuide}

## Four Core Capabilities

1. **Commit-exact code search (\`ref="HEAD"\`):** When \`ref\` matches the clean indexed base commit, queries hit TreeDB directly. When ahead on a feature branch, TreeDB computes \`git diff-tree\` and overlays \`git cat-file\` blobs in memory, proving \`drift: false\` (failing closed instead of returning stale code). Scaffold repo directives with \`treedb-repo-mcp setup --emit-templates <dir>\` (\`.cursor/rules/treedb.mdc\`, \`CLAUDE.md\`, \`AGENTS.md\`).
2. **AST call graphs, O(1) depth-3 blast radius & pure-Go HTTP API contracts (\`code_graph\`):** Persistent compressed adjacency lists across Go, C, C++, Rust, Python, TypeScript, JavaScript, and Java answer \`callers\`, \`callees\`, \`blast_radius\`, and \`call_path\` in sub-millisecond warm RPC without holding uncompressed graphs in RAM. Precomputed depth-3 reach indexes (upcoming on \`main\`) answer \`blast_radius(depth=3, summary_only=true)\` with compact impact counts in **\`9.17 us\`** (**\`19.8x\` faster** than live BFS, **\`97.6%\` smaller payload**; use full traversal without \`summary_only=true\` for caller file lists), while pure-Go (\`CGO_ENABLED=0\`) HTTP API contract detection & bridge matching links server routes and client HTTP calls across repositories — powering the vendor-neutral PR Review Bot (\`examples/pr-review-demo/\`, \`ref=<pr_sha>\` AST blast radius + \`[STALE CODE]\` drift).
3. **Local PDF & rich-document corpora, citation graphs, live Federated Pack Catalog & ES-compat HTTP (\`--dir\`, \`--profile=docs\`, \`doc_graph\`, \`--enable-es-compat\`):** Indexes local PDFs (pinned LiteParse \`lit\` + selective local GPU \`LightOnOCR-3-0.8B\`, \`~1.19 GiB\` peak VRAM auto-sleeping to \`0 MB\` after \`5m\`), pure-Go DOCX/XLSX/PPTX/HTML/EPUB with zero external deps, O(1) outline & figure/table caption anchors (\`172.8 us\` on 200-page PDFs), TreeDB-native \`doc_graph\` citation traversal (\`54.8 us/op\` \`cited_by\`), pre-built zero-clone public HTTP \`Range\` packs (\`snissn/treedb-repo-mcp@treedb-pack-ietf-rfcs\` and \`@treedb-pack-arxiv-classics\`), the live GitHub Pages Federated Pack Catalog (\`https://snissn.github.io/treedb-repo-mcp/v1/registry.json\`, \`treedb-repo-mcp hub\`, \`resolve --registry\`), pure-Go structured facts (\`--facts\` / \`query_facts\` over CSV/TSV/JSONL/XLSX/SQL dumps), opt-in zero-dependency Elasticsearch-compatible \`/_search\` & \`/_bulk\` (\`--enable-es-compat\`, \`--enable-es-write\`), and the Ontology-Grounded Sales RAG demo kit (\`examples/customer-rag-demo/\`: Postgres SQL + DOCX/XLSX/PDF/MD -> TreeDB tenant MCP, ${demos[0].result} [Evaluation](${demos[0].report})).
4. **Self-healing, incident-scoped agent memory (\`agent_memories\`):** Attach timeless invariants to \`linked_paths\` / \`linked_symbols\` (or PDF/doc SHA-256 anchors \`paper.pdf#p4\`) and scope task handoffs with \`namespace="incident:<id>"\` (or \`branch\`). When a linked file changes, recall emits \`stale_code_warning: true\` (\`[STALE CODE]\` / \`[STALE_DOC_DRIFT]\`) and blocks secrets before persistence. Includes drop-in \`treedb-repo-mcp memory-serve --compat=server-memory\` (all 9 \`@modelcontextprotocol/server-memory\` tools) and pure-stdlib \`integrations/mem0-treedb/\`.

## Agent Benchmarks

${pilot}
- **Mixed-Format Document Retrieval (\`benchmarks/doc-retrieval/RESULTS.md\`, 22 docs across PDF/DOCX/XLSX/PPTX/HTML/EPUB/MD/TEX):** \`20/20\` Recall@1 (\`1.0000\`, \`1.06 ms\` p50), \`4/4\` PDF page ground truth, \`3/3\` caption ground truth, \`2/2\` O(1) outline captions (\`0.80 ms\`), \`4/4\` \`doc_graph\` (\`0.26 ms\`), \`0\` local \`.log\`/\`.tca\` segments and \`0\` warm Range GETs.
- **Native Open Knowledge Format (OKF v0.3) Consumer (\`snissn/treedb-repo-mcp\` \`main@745a9bcc\`, \`#397\`, source build, unavailable in \`v0.18.1\`, 4 upstream bundles — \`acme_retail\`, \`ga4\`, \`stackoverflow\`, \`crypto_bitcoin\`, 78 \`.md\` files, 53 concepts):** \`314.89 ms\` cold sync (\`1,402,948 B\` disk), \`4,500 B\` \`--profile=docs\` \`tools/list\` (\`+11 B\` delta, zero new top-level MCP tools), \`0.39 ms\` p50 / \`0.46 ms\` p95 \`doc_graph(mode="okf")\` (4/4 conformant, \`0\` broken links), \`4/4\` 2-hop lineage (\`0.39 ms\`), and 21-query competency eval **\`Recall@1 = 0.9524\` (\`+0.4762\`), \`Recall@5 = 1.0000\` (\`+0.0952\`), \`MRR@10 = 0.9762\` (\`+0.3095\`)** vs. Raw Markdown FTS5 (TreeDB search p50 \`0.83 ms\`). Supports collision-free inline qualifiers (\`okf:type=\`, \`okf:tag=\`, \`okf:trust=\`, \`okf:status=\`, \`okf:fresh\`, \`okf:bundle=\`) and commit-overlay parity.
- **Infrastructure & laptop survival:** \`14.5x\` smaller search payloads (\`-93.1%\`), the only engine of five (vs. CodeGraph, CodeDB, XERJ, codebase-memory-mcp) to finish indexing both \`kubernetes/kubernetes\` (32k files) and \`torvalds/linux\` (97k files) inside a strict \`4 GiB\` no-swap cap, #1 smallest disk (\`331.73 MiB\`), #1 lowest peak RAM (\`1,106.8 MiB\`), and \`0.48 ms\` / \`0.40 ms\` warm symbol/callers RPC on \`snissn/gomap\`.

## Multi-Agent Coordination & Peer Overlap Handshake

Coordinate parallel coding agents with human-legible live status on \`/dashboard\` (\`Goal | Repos | Owned Paths | Non-Overlap\`):

1. Check \`agent_activity\` to inspect active peer sessions, recent turns, and path leases.
2. Confirm non-overlap and gather quick plan feedback via \`agent_message\`.
3. Acquire a scoped heartbeat \`agent_lease\` on \`owned_paths\` (with TTL staleness checks and monotonic fence tokens).
4. Broadcast structured \`register_turn\` updates (\`Goal | Repos | Owned Paths | Non-Overlap\`) visible at a glance on \`/dashboard\`.

Full benchmarks and caveats: https://treedb.dev/benchmarks.md · MCP tool reference: https://treedb.ai/llms-full.txt
`;

  const guideLink = ([path, label]) => `[${label}](${new URL(path, "https://treedb.dev/")})`;
  const shell = code => `\`\`\`sh\n${code}\n\`\`\``;
  const extra = {
    "column-store": [jsonStudy.counts, jsonStudy.modes, jsonTimings("postLoad"), jsonStudy.tradeoff].join("\n\n"),
    "code-docs-mcp": prompts[0].code,
    "agent-memory": prompts[2].code,
    "enterprise-rag-pr-bot": [shell(demoCheckout), ...demos.map(demo =>
      `### [${demo.title}](${demo.href})\n\n${demo.detail}\n\n${shell(demo.code)}` +
      (demo.report ? `\n\n${demo.result} [Read the evaluation](${demo.report}).` : "")
    )].join("\n\n"),
    "llm-observability": shell(traceCommand) + "\n\nFor Antigravity transcripts, run `treedb-repo-mcp trace-tail` in another terminal.",
  };
  const useCasesMd = `# TreeDB Use Cases

${cases.map(({ id, heading, detail, finding, primary, more }) => [
  `## ${heading}`, detail, finding, `${guideLink(primary)} · ${guideLink(more)}`, extra[id],
].filter(Boolean).join("\n\n")).join("\n\n")}

${serverGuide}

## Memory and disk use

| Workload | Dataset and measure | TreeDB | Comparison | Compared with |
| --- | --- | ---: | ---: | --- |
${footprints.map(([label, scope, tree, other, system, path]) =>
  `| ${label} | ${scope} | ${tree} | ${other} | ${guideLink([path, system])} |`
).join("\n")}

${footprintNotes.scope}

- ${footprintNotes.load}
- ${footprintNotes.compaction}

[Full adapter results](https://treedb.dev/benchmarks#compat-adapters)
`;

  const engineMd = `# Inside TreeDB’s B+Tree

TreeDB keeps keys in byte order. A lookup returns one value. An iterator reads keys in order from an inclusive start up to an exclusive end.

## Write and read a key

${goGuide}

## Read a range

[Download the range scan](https://treedb.dev${rangeZip}) and run \`go run .\` from the extracted \`treedb-range\` directory. The three cities stay in \`./data\`.

${goLinks("range")}

Alternatively, replace \`main.go\` in the example above and run \`go run .\` again. This writes three airport codes and reads from \`city:hnl\` up to, but excluding, \`city:ogg\`. Change the upper bound to \`nil\` to include Kahului.

\`\`\`go
${scanProgram}
\`\`\`

Expected output in a fresh database

\`\`\`text
${scanOutput}
\`\`\`

Consume the iterator’s key and value before advancing. Use \`KeyCopy\` or \`ValueCopy\` if you need to keep the bytes.

## Run TreeDB in your browser

${localDemo}

[Go source at fc572a5](${browserSource}) · [Build steps and checksums](${browserBuild})

The worker writes the key to a TreeDB database in the browser’s origin private file system (OPFS), closes it and checks the value after reopening. A write replaces the previous value in this browser profile. **Clear** removes the example database. Browsers can evict site data. Use a recent version of Chrome with storage enabled. Only one tab can use the database at a time.

The [Atlas reader](https://treedb.dev/object-storage#wasm-build) uses a separate read-only build for remote data.

## How an update reaches the tree

1. With the durable profile, TreeDB records the change in a recovery log and buffers it in memory.
2. TreeDB groups writes and creates new pages for the affected paths. It can compress leaf pages and keep large values in a separate value log.
3. TreeDB publishes a new root. Readers holding older snapshots can finish using the previous pages.

[Architecture](${engineLinks.architecture}) · [Collection examples](${engineLinks.collections}) · [Text and vector search](${engineLinks.hybrid})

## Local servers

For both servers, run the command from the root of [this source checkout](${engineLinks.source}). Each binds to localhost. Use the embedded Go API above if you want calls inside your application.

### MongoDB gateway

The gateway speaks a [tested subset of MongoDB](${engineLinks.gateway}). Connect a compatible driver to \`mongodb://127.0.0.1:27130/?directConnection=true\`.

\`\`\`sh
${engineExamples[1].code}
\`\`\`

### Native TCP

Use the [TreeDB native protocol](${engineLinks.native}) on \`127.0.0.1:17130\`.

\`\`\`sh
${engineExamples[2].code}
\`\`\`

## Indexed inserts

${engineSummary}

## Vector search
- **vs. Milvus & Qdrant:** 10,853 QPS / 4.87 ms p95 on 100k x 128d (4.8x Milvus QPS at higher recall); 2,522 QPS @ 97.50% recall on 500k x 768d (+14.8% 6c / +19.1% 1c vs. Qdrant 1.19 gRPC).

Full tables & caveats: https://treedb.dev/benchmarks.md
`;

  const objectStorageMd = `# Object storage in the browser and Go

> Keep the index on your machine and fetch data blocks from S3, R2, Latitude.sh or GitHub Releases over HTTP. The client runs queries locally. Storage, requests and data transfer may incur provider charges.

## Search in your browser

[Search “quantum group” in Frontier Math Atlas](${atlasSearch}). The browser runs the query in WebAssembly. Select **Inspect** to see which blocks are cached, then reload to compare **Network Downloaded**.

**${atlasResult}**

${atlasReads.map(step => `- **${step.label} · ${step.code}** — ${step.detail}`).join("\n")}

Recorded in Chrome on [Atlas ${atlasRevision.slice(0, 7)}](${atlasSources.checkout}). ${atlasRequests} Search and repeat count only segment bytes. App files, the module and metadata travel separately. A broad query or an empty cache can require more data.

## Read part of a file

[Fetch one 128 KiB block](https://treedb.dev/object-storage#range-example) or inspect the headers with \`curl\` and \`jq\`. The [manifest](${atlasSources.manifest}) lists each segment’s size and hash. Use the first 12 characters of the hash to request the same version as the Atlas.

\`\`\`sh
${atlasBlockCommand}
\`\`\`

Look for \`206\` and \`Content-Range\`. The number after the slash is the full file size in bytes. A host that ignores the range may return \`200\` and the entire file. The browser example stops that download.

## From Go to WebAssembly

${atlasPipeline.map(step => `- [${step.code}](${step.href}) — ${step.detail}`).join("\n")}

From the root of a fresh [Atlas checkout](${atlasSources.checkout}) with Go 1.26, compile the read-only module and copy its matching runtime.

\`\`\`sh
${atlasBuild}
\`\`\`

The [workflow](${atlasSources.build}) serves the web directory with the index under /release/. The [manifest](${atlasSources.manifest}) names the metadata and segments. On a fresh search, filter for .log in the Network panel. Hosts ignoring Range can send an entire segment. Full-pack mode downloads the archive.

## Search a public index

Run these commands in a terminal on macOS or Linux. Both indexes are public. You can skip the first step if you already have the CLI.

\`\`\`sh
${packInstall}
\`\`\`

${publicPacks.map(pack => `### ${pack.label}

\`\`\`sh
${pack.code}
\`\`\`

Look for [${pack.result}](${pack.href}) in the top hit.`).join("\n\n")}

## Templates for your own pack

Replace each example URL with the directory of a published pack. These two commands start MCP servers on standard input and output. The GitHub Actions step publishes a release and requires checkout and contents write access in a trusted job.

${templates.map(tab => `### ${tab.label}

\`\`\`${tab.id === "obj-gh-actions" ? "yaml" : "sh"}
${tab.code}
\`\`\``).join("\n\n")}

## Read a snapshot over HTTP in Go

[Download the snapshot example](https://treedb.dev${snapshotZip}). It publishes a record and serves it on localhost. No cloud account or credentials are needed.

Use Go 1.26, a recent Git and a POSIX shell. The v0.6.1 quickstart doesn’t include \`TreeDB/objstore\`. The script fetches [source at ${snapshotRevision.slice(0, 7)}](${snapshotPackage}). Unzip the project, review \`checkout.sh\` and \`main.go\`, and run these commands in \`treedb-snapshot\`. The first run downloads the source and dependencies.

\`\`\`sh
${snapshotSetup}
\`\`\`

Both reads return Honolulu for \`city:hnl\`. The data block counts exclude manifest and metadata requests.

${snapshotReads.map(step => `- **${step.label}** · ${step.code}. ${step.detail}`).join("\n")}

To repeat the demo, run only \`${snapshotRun}\`. Each run creates and removes its temporary database and cache. Delete the extracted project to remove the checkout.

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
  - Cold S3 bootstrap: \`274.8 ms\` (\`7.07 MiB\` local cache, \`1.59 MiB\` compressed meta-archive). The four cold queries fetched \`8.60 MiB\` (**\`4.42%\`** of \`194.7 MiB\` remote segments).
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

  const analyticsMd = `# JSON analytics in TreeDB

## Read and count three JSON events

[Download the Go 1.26 project](https://treedb.dev${eventsZip}), unzip it and run \`go run .\` in \`treedb-events\`. It creates and removes a temporary database on each run. No dataset is required.

This hybrid collection keeps the documents and prepares a column for \`data.commit.collection\` on write. The program reads event \`a\` by ID, groups the events by scanning the column, requests stored counts and checks the answers agree. Command WAL is required for column writes.

${goLinks("events")}

To build it from scratch, run these commands in an empty directory.

\`\`\`sh
${eventsSteps[0].code}
\`\`\`

Save this as \`main.go\`.

\`\`\`go
${eventsSteps[1].code}
\`\`\`

\`\`\`sh
${eventsSteps[2].code}
\`\`\`

Expected output

\`\`\`text
${eventsOutput}
\`\`\`

The second query reads summaries and scans zero event rows. Change \`"like"\` to \`"post"\` and run it again to see all three posts.

## Storage layouts

Choose a storage layout per collection in your Go application.

${layouts.map(({name, usage, detail}) => `- **${name}** — ${usage}. ${detail}`).join("\n")}

## Lookup, aggregation and disk use

${measurements.workload} Times for a single lookup use µs or ms as indicated.

${layoutMarkdown(layoutColumns, layoutRows)}

## Aggregate metadata

Hybrid Auto can combine stored counts to group events by collection. Distinct authors can appear in multiple groups, so adding distinct counts could count one author twice. Compare Auto and scan on both queries below.

## Six analytical queries in milliseconds

${measurements.modes} ${measurements.conditions} ${measurements.comparison}

${layoutMarkdown(queryColumns, queryResults)}

## Load times

${measurements.timing}

${layoutMarkdown(loadColumns, loadRows)}

[TreeDB run and result checks](${matrixSource}) · [Original layout and ClickHouse tables](${comparisonSource}) · [Separate billion-event run](https://treedb.dev/benchmarks#json-analytics-1000m)
`;

  const benchmarksMd = benchmarkReport(pilot);

  const clickbenchMd = `# ClickBench 43/43 (100%) — TreeDB on 100M rows

TreeDB's embedded Go driver completed all 43 queries on 99,997,497 web events (105 columns). **This was an internal test on 128 GiB of RAM.** The ClickBench reference machine (\`c6a.4xlarge\`) has 16 vCPUs and 32 GiB. These times aren't directly comparable to the leaderboard.

## Where the time went

- Q00 counts rows from metadata. On their best attempts, ${queries.filter(q => q.best < 2).length} queries took less than two seconds and ${queries.filter(q => q.best < 5).length} took less than five.
- Q18 groups hits by user, minute of the hour and search phrase. Q32 groups nearly 100 million distinct pairs of watch IDs and IP addresses. Q32 returned just ten rows and used about 91.7 GiB of peak memory.
- Together, Q18 and Q32 took ${grouped.toFixed(2)} s, or ${groupedPct} of the ${bestTimes.sum.toFixed(2)} s sum of best times.

## All 43 queries

Each query ran three times. The first attempt counts toward both the best and median times. Cache state may vary. Query IDs link to SQL in the tested harness.

| SQL | Query | Best | Median | First run | Plan | Rows |
| --- | --- | ---: | ---: | ---: | --- | ---: |
${queries.map(q => `| [${q.id}](${q.href}) | ${q.label} | ${q.best.toFixed(3)} s | ${q.median.toFixed(3)} s | ${q.first.toFixed(3)} s | \`${q.plan}\` | ${q.rows} |`).join("\n")}

## Timings and test conditions

All 43 / 43 (100%) completed without errors or timeouts. The first attempts totaled ${first.sum.toFixed(2)} s. For each column we sorted the 43 times independently. The interpolated 90th percentile lies 80% of the way from the 38th to the 39th time.

${layoutMarkdown(distribution.columns.map(c => c.content ?? c), distribution.rows)}

- **Build** — [Go harness at 4d037d86b](https://github.com/snissn/gomap/tree/4d037d86b9808eaf8554d62933fad4a87d623d57/cmd/clickbench_treedb), Go 1.26, \`CGO_ENABLED=0\`, \`TreeDB/sql\` and \`TreeDB/query\`. We used \`-engine hybrid -hybrid-columns auto -profile durable -compression minlz -tries 3\` and \`ORDER BY (CounterID, EventDate, UserID)\`.
- **Hardware** — AWS EC2 \`m6i.8xlarge\` in us-east-1, 32 Intel Xeon Ice Lake vCPUs, 128 GiB RAM and 350 GiB gp3 EBS at 6,000 IOPS and 750 MB/s.
- **Load and reopen** — About 45 minutes across 16 shards (roughly 37,000 rows/s). Reopening took 13.57 s with [parallel checksum verification](https://github.com/snissn/gomap/pull/7077).
- **Disk** — 51.98 GiB after loading and 63.95 GiB after compaction, excluding the write-ahead log. The [hybrid engine](https://github.com/snissn/gomap/pull/7075) stored all 105 columns in rows and projected 25 columns into compressed \`TypedStorageOwnerColumnPart\` files. After loading, row values occupied about 35 GiB, analytical columns 16 GiB, leaves 899 MiB and the index 49 MiB.
- **Projected columns** — ${CLICKBENCH_HOT_COLUMNS.map(c => `\`${c}\``).join(", ")}.
- **Execution** — Q02 and Q29 use stored aggregates. Q04 counts 17.6 million distinct users with 64 hash shards. Q23 selects ten matches before fetching all 105 columns. Q23 and Q32 were checked again in the final v5 pass on the same database after [changes to RowLocators and parallel merges](https://github.com/snissn/gomap/pull/7114).

## Separate row-store runs

The 1M and 100k runs changed hardware, storage layout and durability. They can't isolate the effect of dataset size. The AMD Ryzen 7 9700X with 29 GiB RAM ran \`e2d6fe66b\` with Go 1.26.0, \`CGO_ENABLED=0\`, \`ProfileFast\`, \`DocumentFormatTemplateV1\` and a 1 GiB memory setting. Each query ran three times. Individual readings round to 0.01 ms.

${layoutMarkdown(baselines.columns.map(c => c.content ?? c), baselines.rows)}

${layoutMarkdown(["Query", "1M best", "1M median", "100k best", "100k median"], queries.map(q => [q.id, ...[q.best1m, q.med1m, q.best100k, q.med100k].map(time => time.toFixed(2) + " ms")]))}

[Compare storage layouts](https://treedb.dev/analytics) · [Try TreeDB in Go](https://treedb.dev/docs)
`;

  const docsMd = `# TreeDB documentation

## 1. Write a key and read it back

${goGuide}

Start with \`ProfileCommandWALDurable\` for recovery. \`ProfileCommandWALRelaxed\` can lose recent writes in a crash. Reserve \`ProfileNoWALFast\` for data you can rebuild. [Compare the profiles](https://treedb.dev/benchmarks#core-engine).

### Scan a range or query JSON

Use Go 1.26. Unzip either project and run \`go run .\` in the extracted directory.

- [Scan a range of city keys](https://treedb.dev/engine#range-scan) ([treedb-range.zip](https://treedb.dev${rangeZip})). From \`city:hnl\` up to but excluding \`city:ogg\`, the iterator returns Honolulu and Lihue. All three cities stay in \`./data\`.
- [Query JSON](https://treedb.dev/analytics#json-example) ([treedb-events.zip](https://treedb.dev${eventsZip})). Read “Aloha” by ID and count two posts and one like. The program removes its temporary database on exit.

### Try a snapshot on localhost

[Read a snapshot over HTTP in Go](https://treedb.dev/object-storage#go-snapshot) ([treedb-snapshot.zip](https://treedb.dev${snapshotZip})). Compare cold and cached reads without cloud credentials. Use the included checkout script because v0.6.1 predates \`TreeDB/objstore\`.

### Run TreeDB in the browser

${localDemo} The database stays in this browser profile until you clear it or the browser removes it.

[Search for “quantum group” in Frontier Math Atlas](${atlasSearch}). The read-only app fetches blocks from [object storage](https://treedb.dev/object-storage#browser-demo) and caches them in your browser. [Compile the Atlas reader from Go to WebAssembly](https://treedb.dev/object-storage#wasm-build).

## 2. Index a Git repository

Run from a Git repository on macOS or Linux. The [installer](https://treedb.ai/install.sh) checks the release checksum and writes to \`~/.local/bin\`. Setup configures detected clients. You can [choose one client](https://treedb.ai/#setup) or preview changes with \`treedb-repo-mcp setup --dry-run\`.

\`\`\`sh
${autoSetup}
\`\`\`

Look for green health and zero commit lag on your project. Restart your agent and ask it to find a function you know. For project instructions, run \`treedb-repo-mcp setup --emit-templates "$(pwd)"\` and review the files.

## 3. Add another repository

Run in the second checkout. This skips GitHub indexing for this project. Sync updates all registered repositories.

\`\`\`sh
${addRepo}
\`\`\`

## 4. Open a local dashboard

Pick one command. Check any existing daemon's HTTP settings before starting another instance. Press Ctrl+C to stop.
${dashboards.map(d => `
### ${d.label}

\`\`\`sh
${d.code}
\`\`\`

Open \`${d.url}\`.`).join("\n")}

## 5. Search a specific commit

Use \`ref="HEAD"\` with \`search_code\`, \`find_symbol\` or \`code_graph\` for committed files. Pin a full SHA to repeat the search.

> ${prompts[0].code}

## 6. Hand work to another session

Use \`memory_retain\` for lasting decisions and \`memory_handoff\` for work in progress. Use \`memory_pack\` to recall notes and check linked files for changes.

> ${prompts[2].code}

## 7. Connect the Pi extension

After indexing, install the extension, restart Pi and run \`/treedb-stats\`. [Full Pi setup](https://treedb.ai/#agents-pi).

\`\`\`sh
${piExtension}
\`\`\`

## 8. Open Knowledge Format (OKF v0.3) and Markdown folders

Replace the folder path and keep the index outside it. In a terminal run

\`\`\`sh
${indexFolder}
\`\`\`

Set your MCP client to launch this command using absolute paths for both directories.

\`\`\`sh
${serveFolder}
\`\`\`

CLI v0.18.1 supports plain Markdown search and \`doc_graph(mode="summary")\`. The [source build](${okfSource}) adds \`doc_graph(mode="okf")\` and filters like \`okf:type=Metric okf:fresh revenue\`. Include deprecated concepts with \`okf:status=any\`. Also available are \`okf:tag=\`, \`okf:trust=\` and \`okf:bundle=.\` for the root. [Four-bundle evaluation](https://treedb.dev/benchmarks#okf-benchmarks) with a 4,500 B tool schema.

## 9. First-Class Parquet Ingest

Use [TreeDB source at 5e53002e](${parquetSource}). The v0.6.1 quickstart module predates these APIs. Choose one path.
${parquetExamples.map(({label, detail, language, code}) => `
### ${label}

${detail}

\`\`\`${language}
${code}
\`\`\``).join("\n")}

Separate tests measured 1.33M rows/s on row storage, 864k rows/s with the ColumnSplit (T3CS) builder and 5.14M rows/s with the codec alone. [Workloads and sizes](https://treedb.dev/object-storage#parquet-column-split).

${serverGuide}
`;

  const llmsFull = [
    "# TreeDB & TreeDB for Agents — Complete Machine Reference (llms-full.txt)",
    "[Go library and benchmarks](https://treedb.dev/llms.txt) · [Agent setup](https://treedb.ai/llms.txt)",
    "For a single page, request its `.md` URL or send `Accept: text/markdown`.",
    ...[
      indexMd, agentsMd, readFileSync(new URL("../src/content/agent-tools.md", import.meta.url), "utf8"),
      useCasesMd, engineMd, objectStorageMd, analyticsMd, benchmarksMd, clickbenchMd, docsMd,
    ].map(page => "---\n\n" + page.trim()),
  ].join("\n\n") + "\n";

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
    ["llms.txt", databaseGuide(goGuide)],
    ["agents-llms.txt", agentGuide],
    ["llms-full.txt", llmsFull],
  ];
}

export { buildMarkdownPages, studioDefault, studioBrand, studioDarkBrand };
