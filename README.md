# treedb-site (`treedb.dev` and `treedb.ai`)

Official website, reproducible benchmarks hub, documentation, POSIX binary installer, `llms.txt`, and Go vanity-import edge Worker for **TreeDB** and **TreeDB for Agents** (`treedb-repo-mcp` + `@snissn/pi-treedb`).

Explore [Sunrise Mix and database templates](https://treedb.dev/palette) or [Cyber Neon for agents](https://treedb.ai/palette). [`BRAND_GUIDE.md`](./BRAND_GUIDE.md) covers typography, layout and [headlines](./BRAND_GUIDE.md#headlines-and-section-titles).

## Architecture

Deployed as a single **Cloudflare Worker with Static Assets** (`wrangler.jsonc`):

| Host / Route | Behavior |
| --- | --- |
| `https://treedb.dev/` | TreeDB core storage engine landing page |
| `https://treedb.ai/` | **TreeDB for Agents** (`treedb-repo-mcp` + `@snissn/pi-treedb`) landing page |
| `https://treedb.dev/benchmarks` | Interactive reproducible benchmarks & scoped caveats ledger |
| `https://treedb.dev/docs` | Developer quickstart & reference documentation |
| `https://treedb.dev/install.sh` (`/install`) | SHA-256-verified POSIX installer for static `treedb-repo-mcp` binaries |
| `https://treedb.dev/llms.txt` | Go quickstart, browser example and database references |
| `https://treedb.dev/*?go-get=1` | Reserved Go discovery metadata. Browser visitors reach the [published API](https://pkg.go.dev/github.com/snissn/gomap@v0.6.1/TreeDB). The examples import `github.com/snissn/gomap/TreeDB` until [the standalone release](https://github.com/snissn/gomap/issues/5972). |
| `https://treedb.dev/agents` | Compatibility alias (200 with a canonical link to `https://treedb.ai/`). Keep this response to avoid loops with the old cached 301. |
| `https://treedb.ai/index.md` and `/agents.md` | Agent guide, also served at the root for `Accept: text/markdown` |
| `https://treedb.ai/llms.txt` | Agent setup, first search and integrations |
| `/install.sh` and `/llms-full.txt` on either host | Shared installer and full reference, served directly |
| `https://treedb.ai/docs`, `/benchmarks` and other shared pages | Redirect to the same path on `treedb.dev` |
| `/robots.txt` and `/sitemap.xml` on each apex domain | Advertise that host’s canonical pages only. Cloudflare manages crawler policy. |
| `https://www.treedb.ai/*` | Redirect to the apex `treedb.ai`, preserving the path and query |
| `https://treedb.cloud/*` | `301` redirect to `https://treedb.dev/` |
| `https://www.treedb.dev/*` | `301` redirect to `https://treedb.dev/*` |

## Development

```sh
npm install
npm run types      # Generate worker-configuration.d.ts from wrangler.jsonc
npm run typecheck  # Strict TypeScript validation
npm test           # Build dist/, check POSIX install.sh syntax, and test Worker routes
npm run dev        # Local Cloudflare workerd preview
npm run dev:ai     # Local treedb.ai homepage and studio at http://127.0.0.1:8789/ and /palette
```

## Deploy

Production deploys to `treedb.dev` and `treedb.ai` **automatically** on every push/merge to `main` via **Cloudflare Workers Builds** (Git Integration — typically live within ~40 seconds of push).

For local pre-flight checks or manual deploys:

```sh
npm run deploy:dry-run
npm run deploy
```

### Static rendering

Astro owns the HTML routes, shared shell and public assets in `dist/`.
Database routes in `src/pages` compose the shared Site layout with a Page template.
The two palette editors have dedicated controls. The agent homepage and editor each use a dedicated document and stylesheet.
`scripts/markdown.mjs` produces the Markdown records and LLM collection.
The postbuild writes machine documents and themed favicons without replacing
existing files. The Cloudflare Worker remains the only request handler.

The Astro checker uses a pinned language server because the newer WASM converter returns undefined exports on the local Node runtime. Recheck this pin with the next tooling update.

### Refresh the document benchmarks

After the three HTML reports land in `snissn/gomap`, run the offline importer
from this checkout with Chromium installed. Supply the full SHA of the commit
that **publishes** the files. The importer reads the **measured** revision
from the HTML and checks it against the three titles. It verifies the hashes in
`deep_bench_refresh_YYYY-MM-DD.md` and checks both timing windows, journal counters and batch
p95 in `deep_bench_inserts_YYYY-MM-DD.csv` from that same commit. The date comes
from the durable report’s UTC generation time. When the note links a file named
`deep_bench_durable_repeats_YYYY-MM-DD.csv`, the importer takes only the six
two-index repeats from the measured revision. These never replace the full sweep.

```sh
node scripts/import-deep-reports.mjs ../gomap "$REPORT_COMMIT"
```

Commit the generated `src/data/deep-reports.json` and `public/treedb-deep-reports.zip`
together. Review the date, hardware notes, summary and CSV links, and sample assertions
against the new run. The normal build uses checked-in data and needs no access to GitHub.

### Agent homepage

The Worker maps `treedb.ai/` to the `agent-home` document and serves `/agents.md` when
the client requests Markdown. The `treedb.dev/agents` compatibility page retains its
original HTML and links to the canonical agent homepage. Both pages use
[AgentSections](src/content/AgentSections.astro) for public search, setup, prompts,
benchmarks and integrations. Keep their fragment identifiers and command text in sync.
The Worker allows only the published agent assets on treedb.ai and returns 404 for
their `/agent-home/` and `/agent-palette/` paths on the database site.

[AgentHome](src/agents/AgentHome.astro) builds its colors and typography from the
Cyber Neon defaults. The first visit uses dark mode. The sun and moon switch modes
and save an explicit choice in `treedb-theme` on this origin. With storage blocked,
the switch works until reload. The homepage never reads studio drafts. The shared
`app.js` still handles menus, command tabs, fragment links and clipboard feedback.

### Palette Studio

The [TreeDB.ai studio](https://treedb.ai/palette) starts in Cyber Neon dark.
Use the sun or moon to switch modes. Each preset keeps separate dark and light drafts in this
browser. Reset and Undo affect only the current draft. Expand the contrast reading to see
the text colors, including the darker ink used with bright fills. Compare shows the same
example in Sunrise Mix and the draft. Copy CSS exports the current values. Edits leave both
homepages and the database palette unchanged.

Choose **Components** to try the button colors, focus indicator, field and alert.
**Type** compares the same sample in three font pairings. The TreeDB.ai default uses
Space Grotesk headings, Source Sans Pro body text and IBM Plex Mono code. The other
options use Source Sans Pro or system sans with system monospace. Copy CSS includes
the font stacks and fallbacks. A CSS export contains no font files.

The Latin WOFF2 files come from [Fontsource](https://fontsource.org/). The bundled
[SIL Open Font License 1.1 and credits](public/agent-palette/font-licenses.txt)
list the source package versions. The browser loads these files from treedb.ai.
TreeDB.dev keeps its original Source Sans Pro files.

Run `npm run dev:ai` and open [the local studio](http://127.0.0.1:8789/palette).
Run `npm run build` and refresh after source edits. The Worker serves both spellings of the
studio on each domain. Only treedb.ai serves the files under `/agent-palette/`.

### Database palette

Open `/palette` and choose **Components** to see the same Astro components used by the site. Switch themes, change a swatch and inspect the templates, including the keyboard-operated workbenches and tables. `/pallette` remains a byte-identical alias.

Public variants are listed in `src/design/catalog.ts`. Use the typed components in `src/components`, patterns in `src/patterns`, and a template from `src/layouts/Page.astro`. Add a real example in `src/studio/Catalog.astro` whenever a new variant is needed. Table captions, column alignment and row groups are content in `src/data/table.ts`. The catalog test compares all rendered variant IDs with the registry.

### Link previews

TreeDB.ai uses its own 1200 × 630 image for social links. To refresh it from the
homepage heading, wordmark and tree illustration, install Chromium and run
`npm run build && node scripts/render-agent-preview.mjs && npm run build`.
Commit `public/agent-home/share.png` with the change. Both social tags use the
first 12 digits of its SHA-256 in the URL. The original `/og-agents.png` remains
available on both domains for old links and the `treedb.dev/agents` alias.

[Palette Studio](https://treedb.dev/palette#share-previews) renders the original collection from [share.mjs](src/data/share.mjs). The image description and the visible card share the same headline. Keep the lines short enough for a phone thumbnail. After changing the template, fonts, palette or wording, run `npm run previews` with Chromium installed and commit the resulting `public/og-*.png` files. Ordinary builds only read the images to version each URL.

### Adding a pattern

Lead headings with a useful answer or a concrete task. Avoid questions unless the wording itself is essential. Follow the [headline guidance](./BRAND_GUIDE.md#headlines-and-section-titles) for both websites and their Markdown and LLM guides.

1. Start with a page template and pass content through slots or typed props. Keep markup in routes and shared content to headings, links, lists and prose.
2. For a new pattern, register the variants in `src/design/catalog.ts`, render their `sample()` identifiers in the shared implementation and place styles in `src/design`. Use the existing theme tokens. Render each variant in Studio with the same implementation and representative data.
3. Run `npm test` and `npm run typecheck`. Install Chromium once with `npx playwright-core install chromium`, then run `npm run test:browser` against the generated files. The browser suite covers both themes, phone and desktop widths, navigation, benchmark fragments, copying, and live palette edits.

### Benchmark evidence

Edit the measured records in `src/data/` for agent results, ClickHouse queries,
SearchBench and the 43 ClickBench rows. HTML and Markdown read these records.
The historical scorecards in `src/content/*-tables.ts` use the shared DataTable.
Keep the published suite fragments and methodology next to their results.
