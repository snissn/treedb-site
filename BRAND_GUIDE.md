# TreeDB Brand & Design Guide

Sunrise Mix is the visual foundation for every page on treedb.dev. Open [Palette Studio](https://treedb.dev/palette) to inspect the light and dark palettes, compare presets, and see them applied to live examples. The site colors in [public/styles.css](public/styles.css) are checked against the default collection in [public/palette-colors.js](public/palette-colors.js).

## Product boundaries

- **TreeDB.dev introduces the database engine.** Lead with the work people can do with their data. Follow documents, search and analytics with a concrete example, a way to try it and a benchmark that measures that workload. Present embedding in Go and running a server as deployment choices. State compatibility and release limits next to the relevant option.
- **TreeDB.ai is the local MCP engine for coding agents.** Lead with the full breadth of the single self-hosted binary—commit-exact code search & 4 GiB indexing, self-healing memory & session handoffs, automated PR code review (IDE `--profile=review` and autonomous org `[auto_review]` across 7 CLI harnesses), sub-ms OTLP trace observability, docs/OKF bundles, and multi-agent coordination—anchored by real grounded catches and benchmarks. Keep the installer, tool reference, agent workflows and evaluation methods on this host.
- Keep the product consistent from the headline to the download. Navigation, guides, benchmark links, share images, Markdown and LLM references should match the current site. Label a link to the other product explicitly. Apply the same rule when adding pages.

## TreeDB.ai palette studio

[The agent studio](https://treedb.ai/palette) has its own layout and starts in Cyber Neon dark.
The light companion keeps the lime fill on ice and white. Use the darker primary ink for
lettering and the separate label ink on lime buttons. Each mode has independent edits.
The studio uses the tree mark, a static branching illustration, and immediate state changes.
Its examples draw on the same commands and source links as the agent homepage.

Use the Cyber Neon defaults from `public/agent-palette/theme.js` on the agent homepage.
Space Grotesk gives headings and the wordmark a geometric shape. Use Source Sans Pro for
reading and IBM Plex Mono for code. The studio's Type view also offers Source Sans Pro
headings and system fonts. Keep the editor controls stable while the sample changes.
Serve the [Fontsource](https://fontsource.org/) WOFF2 files locally with
[their SIL Open Font License 1.1](public/agent-palette/font-licenses.txt).
Use the system fallbacks in `--font-display`, `--font-body` and `--font-code` if a file is unavailable.

## TreeDB.ai pages

[AgentSite](src/agents/AgentSite.astro) owns the header, navigation, theme and
footer for the homepage, Docs, Use Cases and Benchmarks. Pair the TreeDB mark
with a bright `.ai` suffix. [AgentHome](src/agents/AgentHome.astro) introduces
TreeDB MCP Code Review and [AgentSections](src/content/AgentSections.astro) presents
a live inline PR review catch, the 5-PR model ablation vs. Codex and CodeRabbit,
the two review modes (interactive IDE and autonomous org daemon), client setup
and the underlying MCP platform pillars. Use lime for the main action and cyan for source links. Keep the branching index
static and separate from the text. Give visitors separate paths to install and enable review
and to inspect a real live PR catch without installing. Keep the shared Workbench and DataTable
semantics when adapting the layout for phones.

Start in Cyber Neon dark on either system preference. Apply an explicit light or
dark choice from `treedb-theme` before CSS paints. Keep the favicon, browser color,
action label and icon in sync. Use `[data-agent-mode]` for this switch. Reserve
`[data-theme-toggle]` for the system-aware database shell. The studio stores its
own drafts. Public pages use only published tokens. Keep switches and focus
changes immediate, with no animation in either mode.

## TreeDB.dev palette

| Role | Token | Light | Dark |
| --- | --- | --- | --- |
| Canvas | `--bg` | `#fafffa` | `#0f1419` |
| Recessed | `--bg-secondary` | `#f4ebce` | `#242e35` |
| Surface | `--surface` | `#ffffff` | `#182128` |
| Text | `--text` | `#091018` | `#e8eff7` |
| Brand Green | `--brand-green` | `#31951d` | `#cdffc4` |
| Lime Leaf | `--accent` | `#47d52a` | `#7dd36f` |
| Reef Blue | `--accent-secondary` | `#3f9af6` | `#82bcfc` |
| Blood Orange | `--accent-red` | `#ce5e4b` | `#ee8774` |

Use Canvas for the page, Recessed for bands and table headers, and Surface for raised cards and workbenches. Headings use Text. Body and muted text use blends of Text and Canvas.

In dark mode, the three slate backgrounds separate the page, cards and headers by lightness. Sunrise Mix keeps each accent’s hue and reduces its saturation. Use the green fill for primary actions and selected tabs, and the lighter blue for links.

Accent fills carry a matching `-ink` token. Buttons pair the base fill with its ink at rest and use `-bright` with `-hover-ink` on hover. Use `-soft` for badges and emphasis, and `-tint` for light-touch highlights such as benchmark cache rows. Use `--accent-text` or `--accent-secondary-text` for colored text on paper. In light mode those text colors are `#287321` and `#29639d`. They clear 4.5:1 against Canvas, Recessed and Surface in both modes.

## TreeDB.dev theme and identity

The header shows a moon in light mode and a sun in dark mode. The toggle follows the system by default and saves an override in `treedb-theme` when the selected theme differs from the system. Returning to the system theme clears the override. The page applies the effective theme in the head before the shared stylesheet paints. The browser theme color and favicon follow the effective theme.

The B+Tree mark uses Brand Green for the disks and Text for the branches. The wordmark uses Text for “Tree” and Brand Green for “DB.” Light Brand Green keeps 70% of Lime Leaf’s HSL lightness. Dark Brand Green sits eight OKLCH lightness points above Bright, capped at white.

Self-hosted Source Sans Pro comes in regular, italic, semibold and bold. Use the same family for headings, prose, controls and code. Use tabular numbers in tables, measurements and code.

## TreeDB.dev layout and surfaces

- The outer page rail is `--page-rail`, capped at 1220px with responsive gutters. Use `--space-1`, `--space-2`, `--space-3`, `--space-4` and `--space-6` for recurring gaps of 0.25, 0.5, 0.75, 1 and 1.5rem.
- Raised elements use a 2px `--frame-width` border and a hard 3px by 3px `--frame-shadow`. Dark mode pairs subtle card borders with dark shadows. Outlined controls use the stronger `--control-edge`. Use `--rule` and `--rule-strong` for dividers within or between surfaces.
- Compose Landing, Product, Documentation and Benchmarks with the shared `Page` template. Use `Card` for raised content, `Metrics` for related figures, `Action` for buttons and `Workbench` for tabbed commands. Use `DataTable` for scorecards and `BenchmarkTable` for stacked query results.
- Put new variants in the catalog and show them in Palette Studio before using them in a page. Keep route files free of styles and custom controls. The [development guide](README.md#adding-a-pattern) covers registration and verification.
- The Pre-Alpha announcement sits above the sticky header. Its badge pairs Lime Leaf with its ink, and its GitHub link uses a Lime Leaf underline.
- Theme, tab and filter changes are immediate. Keep the zero-motion baseline across the site and Studio.

## Headlines and section titles

Write an informative statement or a direct instruction by default. Avoid questions.
Give readers a reason to continue by naming a useful outcome, a specific task or
a trade-off. If you start with a question, try using its answer as the headline.
Read the headings alone. A visitor scanning either site should understand what
they can do and where to start.

| Instead of asking | Lead with the result or action |
| --- | --- |
| What happens when you update a key? | Update a key without interrupting a scan |
| Where does the key go when you close the tab? | Read a saved key after a reload |
| Library or local server? | Embed TreeDB in Go or run a local server |

Keep concrete titles like “Find a customer by email” and “Scan a range of city keys”.
A short promise like “Read one key or a whole range.” also works.

Apply this to page and section headings, captions, disclosure titles and reader
guides. Keep genuine user questions in the body, such as a prompt someone can
copy. Use a question as a heading only when the exact wording serves a necessary
purpose, such as matching a support query verbatim. Document that reason with
the exact title and path in the heading check in `test/catalog.test.mjs`.

## Content guardrails

- Give visitors a concrete result and a direct way to try it. Use Card.split, Hero.headline and Workbench for the database example. Keep the browser demo, Go download and server instructions within reach on the homepage.
- Name the Go version and expected output in the run guide. Separate the downloaded project, an existing module and an empty-folder tutorial. On the MCP site, link to real source lines and a reproducible public search.
- Preserve benchmark comparison scope and caveats in HTML, Markdown and the corresponding LLM documents. Comparators include ClickHouse, MongoDB 9, SQLite, Milvus, Qdrant, pgvector, CodeGraph, CodeDB, XERJ and `git grep + read_file`.

## Query comparisons

Use [BenchmarkTable](src/components/BenchmarkTable.astro) with the records in [queries.mjs](src/data/queries.mjs). Keep each latency next to its reported ratio, preserve the displayed precision and show the ClickHouse baseline first. JSONBench measures the compliant column scan. The final column shows default Auto with aggregate metadata. Warm and cold use the same columns on desktop and transpose on phones. Studio offers alternative layouts for comparison.
