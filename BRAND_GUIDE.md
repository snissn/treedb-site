# TreeDB Brand & Design System — Direction A "Datasheet"

The visual and editorial system for `treedb.dev` (TreeDB engine) and `/agents` (TreeDB for Agents).
Everything here is implemented in `public/styles.css`, `scripts/figures.mjs`, `scripts/site-data.mjs`,
and `scripts/build.mjs`. When this guide and the code disagree, fix one of them in the same change.

## 1. Idea

**Density you can see.** TreeDB's promise is more out of every machine: RAM and disk efficiency, speed,
durability. The brand looks like a precision spec sheet on warm paper: ink, hairlines, dimension
callouts, and one signal color. Every claim is drawn to scale and carries its scope.

Principles:

1. **Show the mechanism.** Diagrams over adjectives. If a sentence explains how the engine works, ask whether a figure should.
2. **Measured or schematic, always labeled.** Every figure says which it is. Numbers come from `scripts/site-data.mjs`.
3. **One accent means TreeDB.** Vermilion marks TreeDB's data and the mark's compression. It is never decoration.
4. **Honesty has equal weight.** Where a comparator wins, it is said at the same size as where TreeDB wins.
5. **Restraint.** No cards, glows, gradients, blur, or stock imagery. Hairlines and whitespace do the work.

## 2. Logo

### M1 "Packed tree" mark

Root page → two routing pages → packed leaf slivers (outer leaves packed into a K=32 dictionary-ZSTD frame).
Drawn on a 32-unit grid (`markM1()` in `scripts/figures.mjs`).

| Variant | Use | Spec |
|---|---|---|
| 7 slivers | 24 px and up (header, footer, OG) | root 11×6.5 · routing 9×5 · slivers 2.3 wide |
| 5 slivers, 16 px master | `public/favicon.svg` | pixel-aligned 16×16, paper tile `#F2F0EA`, rx 3 |
| `/agents` pin | header and OG on `/agents` | adds a commit dot (●) at the right of the slivers, outlined in the background color |

- Tree parts use `--fg` (ink on paper, `#ECE9E2` on carbon); slivers always use `--signal`.
- Minimum size: 16 px (favicon master only); 20 px for the 7-sliver mark.
- Clear space: one routing-page height (5 units) on all sides.
- Don't: recolor the tree parts vermilion, add gradients or shadows, rotate, outline, or place the mark on a photo.

### Wordmark

Lowercase **`treedb`**, set in Archivo 760. `tr` and `db` use width axis 112; the two **`ee`** use width 62
in vermilion. The wordmark compresses itself.

```html
<span class="wm">tr<span class="ee">ee</span>db</span>
```

- Letter-spacing −0.035em (`ee` −0.045em). Never set the wordmark in another font or all caps.
- In running text, the product name is **TreeDB** (camel case). The lowercase form is the logo only.
- Lockups: mark + wordmark (header, 9 px gap); hero wordmark alone at display size; `/agents` adds
  "for agents" in Archivo 600, width 85, `--muted`, on the wordmark baseline.

## 3. Color

### Engine — paper (`/`, `/benchmarks`, `/docs`, 404)

| Token | Hex | Use |
|---|---|---|
| `--paper` | `#F2F0EA` | page background |
| `--paper-2` | `#E8E5DC` | recessed fills, inline code, comparator columns |
| `--ink` | `#121417` | text, diagram strokes, primary button |
| `--graphite` | `#555A62` | secondary text (≈6.1:1 on paper) |
| `--hairline` | `#CFCABE` | rules, borders |
| `--blueprint` | `#E1DDD2` | grid inside figures only |
| `--vermilion` | `#E0401C` | TreeDB series, mark slivers, large numerals (graphics/large text only, ≈3.7:1) |
| `--vermilion-ink` | `#B3310F` | vermilion text at body size (≈5.5:1) |
| `--comparator` | `#8C9097` | every non-TreeDB series |
| `--carbon` | `#0E0F11` | code blocks and command bars |

### Agents — carbon (`/agents`)

The same system flipped. `[data-theme="agents"]` remaps the semantic tokens:

| Token | Hex |
|---|---|
| `--bg` | `#0E0F11` |
| `--bg-2` / panels / code | `#17191C` |
| `--fg` | `#ECE9E2` |
| `--muted` | `#9B9FA6` |
| `--rule` | `#2A2D31` |
| `--signal` | `#FF5A33` (text: `#FF7A57`, ≈7.5:1) |
| `--comp` | `#5E636B` |

Rules:

- Components consume semantic tokens (`--bg`, `--fg`, `--muted`, `--rule`, `--signal`, `--signal-text`, `--comp`), never raw hex.
- Exactly one accent. No green (MongoDB owns it), no second hue for "good".
- Comparators are always neutral. TreeDB is the only colored series in any chart.
- The engine primary button is ink; the agents primary button is signal with carbon text.

## 4. Typography

Two families, both SIL OFL 1.1, self-hosted in `public/fonts/` (latin + symbol subsets, license in `public/fonts/OFL.txt`).

| Role | Face | Setting |
|---|---|---|
| Hero wordmark | Archivo 760 | `clamp(76px, 10.6vw, 152px)`, width 112 / `ee` 62, line-height 0.8 |
| H1 (hero) | Archivo 650 | `clamp(28px, 2.68vw, 38.5px)`, width 78, line-height 1.06 |
| H2 | Archivo 650 | `clamp(28px, 3vw, 44px)`, width 80, line-height 1.08 |
| Body / beats | Archivo 400 | 15.5–16.5 px, line-height 1.52–1.62 |
| Ledger numerals | Archivo 720 | 38 px, width 72, `--signal` |
| Kickers, section numbers, labels | IBM Plex Mono 500 | 10.5–11 px, uppercase, tracking 0.08–0.12em |
| Code, identifiers, numbers in tables | IBM Plex Mono 400/600 | 12–13.5 px, tabular figures |

- Archivo's width axis carries the compression idea; use condensed widths (72–85) for display, 100 for reading.
- No italics are shipped; do not use `font-style: italic`.
- Section headers use a numbered mono marker: `01 — Architecture`. One per section, not an eyebrow on everything.

## 5. Layout & surfaces

- Max content width 1440 px; side padding `--pad: clamp(20px, 5vw, 72px)` (18 px under 640 px).
- Header: 64 px (56 px mobile), sticky, solid background, hairline bottom. It counts against the hero.
- Hero: `min-height: calc(100svh - header)`; content top-aligned; the proof ledger is flush at the bottom edge.
  At 1440×900 the hero and ledger fit in one viewport. Under 960 px the ledger flows below the hero copy
  (2×2, then 1 column under 640 px) so all CTAs stay above the fold on a 390×844 phone.
- Surfaces: hairlines (1 px `--rule`) and strong rules (1.5 px `--rule-strong`) separate regions.
  Radius 0–2 px. No shadows, gradients, glows, or blur. No cards; only code workbenches and command bars are boxed.

## 6. Components

| Component | Where | Notes |
|---|---|---|
| Proof ledger | bottom of `/` and `/agents` heroes | 4 cells: `vs.` label + scope, ratio numeral, two to-scale bars with tick ends (TreeDB first), one scope line |
| Section | all pages | `secno` marker → H2 → optional `sec-sub` (max 720 px) |
| Segmented control | FIG. 2 modes, `/agents` lanes | 1 px ink border, pressed = inverted |
| Step scrubber | FIG. 2 | buttons ① … ⑥ + overview + ← →; keyboard ← → |
| Workbench | code samples | carbon panel, tabs scroll horizontally, Copy button never wraps (`flex: none`) |
| Command bar | install / llms.txt / reproduce | carbon, `$` prompt in signal, text wraps instead of truncating; Copy drops below on mobile |
| Table | benchmarks | mono uppercase headers, numbers right-aligned mono, TreeDB values in `--signal-text` |
| Caveat block | after each benchmark suite | "Where XERJ wins" / "Scope & caveats" at H3 weight, never fine print |
| Sidenotes | FIG. 3 | numbered `[1]` markers in the figure, notes in the right margin (below on mobile) |
| Footer | all pages | mark + wordmark, three link columns |

## 7. Diagram language

Figures are inline SVG generated at build time (`scripts/figures.mjs`) and colored only through CSS classes
(`.f-*`, `.ov-*`, `.mk-*` in `styles.css`), so one markup renders on paper and on carbon.

- **The RAM line** — a 2.5 px ink rule. Routing pages and the memtable live above it; WAL, leaf frames, and the value log below.
- **4 KiB page tiles** — every page, WAL segment, and file blob is a rectangle tile.
- **The zipper** — interlocking teeth with a vermilion slider = the sorted COW merge.
- **K=32 frame** — 32 slivers inside a bracket with a dimension line: "K = 32 × 4 KiB leaf pages → 1 dict-ZSTD frame".
- **Copy-on-write** — new pages in vermilion, superseded pages as dashed ghosts.
- **Callouts** — circled numbers ①–⑥ in vermilion, matching the step order of the write path.
- **Dimension lines** — tick-ended rules for spans and scales.
- **Labels** — every figure starts with `FIG. n — TITLE` and states `schematic` or `measured` at the right.
- **Leaf frames on disk** are labeled "outer leaves in value log (collection / semantic layout)".

Figures in use: FIG. 1 hero write path (`/`), FIG. 2 Follow a write with Classic B+Tree / Multi-level LSM morph (`/`),
FIG. 3 bytes per document drawn to scale (`/`), FIG. 1 Three commits ahead overlay sheet (`/agents`).

## 8. Motion

Three motions, all disabled under `prefers-reduced-motion: reduce`:

1. **Compress on load** — the `ee` animates from width 125 to 62 (header 700 ms, hero 900 ms).
2. **Frame packing** — FIG. 1's K=32 slivers settle from a 1.5× spread into the frame; the newest WAL record pulses three times.
3. **State transitions** — figure elements fade between scrubber steps; sections reveal once on scroll.

Interactive figures never autoplay.

## 9. Data & claims guardrails

- Engine comparators: **MongoDB 9, SQLite, Milvus, Qdrant**. Agents comparators: **XERJ** and **git grep + read_file**.
  **Never PebbleDB.** Existing table rows also cite pgvector and MongoDB 8.2.7 (YCSB); label them explicitly.
- All numbers live in `scripts/site-data.mjs` (ledgers, figures) or the benchmark tables in `scripts/build.mjs`.
  Ratios are computed from the raw numbers shown beside them.
- Every number carries a scope line (dataset, profile, topology, "higher/lower is better").
- `/agents` memory claim: **"one static binary · 47 MiB idle RAM"** (idle RSS, not file size).
- Illustrative values (intermediate commit SHAs, `store.go`) are labeled "schematic · illustrative".

## 10. Voice & locked copy

Short declarative sentences; product language, not design commentary. The following lines are locked and must stay verbatim:

- H1 (`/`): "Compressed copy-on-write B+Tree engine built for speed, durability, and RAM and disk efficiency."
- Beat 1: "The TreeDB compression engine gets more out of every machine. Documents, key-value data, and secondary, natural language text, and HNSW vector indexes are highly compressed, stretching capacity and making the most of your I/O bandwidth."
- Beat 2: "Set TreeDB up as a multi-node Raft cluster, a Mongo-compatible gateway, a faster native wire API, or an embedded Go engine."
- Architecture H2: "TreeDB pairs LSM memtable and WAL best practices with a compressed copy-on-write B+Tree storage engine."
- CTAs (`/`): "See the write path ↓" · "TreeDB for Agents →" · "Benchmarks →".

## 11. Accessibility

- Text contrast ≥ 4.5:1 (vermilion text uses `--signal-text`). Focus rings: 2 px signal outline.
- Interactive figures use real `<button>`s with `aria-pressed`; captions and responses sit in `aria-live="polite"` regions.
- SVG figures carry `role="img"` and a descriptive `aria-label`; the write-path comparison also ships as a table.
- Pages work without JavaScript: figures render their default state at build time.

## 12. Files & regenerating assets

| Path | Contents |
|---|---|
| `public/styles.css` | tokens, @font-face, components, figure classes, motion, breakpoints |
| `public/app.js` | tabs, copy, filters, reveals, FIG. 2 scrubber, overlay sheet |
| `public/favicon.svg` | 16 px 5-sliver M1 master |
| `public/fonts/` | Archivo (variable, width 62–125) + IBM Plex Mono 400/500/600, latin + symbol subsets, `OFL.txt` |
| `public/og-engine.png`, `public/og-agents.png` | 1200×630 cards |
| `scripts/site-data.mjs` | every rendered number |
| `scripts/figures.mjs` | marks and SVG figures |
| `scripts/build.mjs` | page templates for `/`, `/agents`, `/benchmarks`, `/docs`, `/404` |
| `scripts/og/og.mjs` | OG card page generator |

Regenerate the OG cards after changing ledger numbers:

```sh
npm run build
node scripts/og/og.mjs dist/__og
(cd dist && python3 -m http.server 8790 &)
for n in engine agents; do
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
    --force-device-scale-factor=1 --virtual-time-budget=6000 --window-size=1200,630 \
    --screenshot=public/og-$n.png "http://localhost:8790/__og/og-$n.html"
done
npm run build   # rebuild dist without the __og pages
```

Fonts come from Google Fonts' OFL distributions (latin subset plus a `text=` symbol subset for → ← ↗ ✓ ✕ ● ≈ ▲ ▼ ①–⑥).
Keep `OFL.txt` next to the font files.
