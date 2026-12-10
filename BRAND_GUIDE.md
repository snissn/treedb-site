# TreeDB Brand & Design Guide (`treedb.dev`)

Canonical visual system for **TreeDB** (`/`, `/engine`, `/object-storage`, `/analytics`, `/benchmarks`, `/docs`) and **TreeDB for Agents** (`/agents`), plus machine-readable `.md` alternates, `/llms.txt`, and `/llms-full.txt`.

## 1. Color Palette

### Light Mode (Default when `prefers-color-scheme: light`)

| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| **Page Background** | `--bg` | `#f7f7ea` | Primary warm ivory page canvas |
| **Secondary Background** | `--bg-secondary` | `#e8e8c2` | Recessed cards, hero summary & proof strips, KPI bands, table headers, inline `<code>` pills |
| **Elevated Surface** | `--surface` | `#ffffff` | Tactile cards, codeboxes, secondary buttons, TOC & benchmark sheets |
| **Primary Text** | `--text` | `#0b0b0b` | Headings (`h1`–`h4`), brand wordmark (`Tree`), primary numbers, strong emphasis (`18.2:1` on `--bg`) |
| **Body Text** | `--text-body` | `#171718` | Running prose, table cells, descriptions (`16.6:1` on `--bg`) |
| **Primary Accent** | `--accent` | `#2d9e2c` | Primary CTA buttons (paired with `#ffffff` text), brand mark disks, `DB` wordmark accent, active nav & tab underlines (hover `#35b434`, soft `#d6f1d4`, tint `#eef8ed`) |
| **Secondary Accent (Blue)** | `--accent-secondary` | `#0b75b8` | Sky-cerulean (OKLCH `245°`, aligned with `#00aaff` / `#c8eaff`): eyebrows/kickers, `.link-action` links, CLI `$` prompt, focus rings (`4.57:1` on `--bg`, `4.94:1` on `--surface`; hover `#008ee0`, soft `#c8eaff`, tint `#edf7fd`) |
| **Warm / Semantic Red** | `--accent-red` | `#c32f2c` | Warm crimson (OKLCH `27°`, balanced triad with Green `143°` & Blue `245°`): benchmark `Warm` cache rows (tint `#fcebe8`, label `4.83:1` AA), high-attention alerts & caveats (`5.17:1` on `--bg`; hover `#d94139`, soft `#ffdcd6`) |

### Dark Mode (`:root[data-theme="dark"]`, System-default or User-selected)

| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| **Page Background** | `--bg` | `#111310` | Warm dark-obsidian canvas |
| **Secondary Background** | `--bg-secondary` | `#1b1e19` | Statement bands, table headers, theme switcher track, secondary panels |
| **Elevated Surface** | `--surface` | `#171a15` | Tactile cards, codeboxes, secondary buttons, TOC & benchmark sheets |
| **Primary Text** | `--text` | `#f3f3e6` | Warm ivory headings, wordmark (`Tree`), primary metrics |
| **Body Text** | `--text-body` | `#e2e2d4` | Running prose, table cells, descriptions |
| **Primary Accent** | `--accent` | `#35b434` | Primary CTAs (paired with `#081208` ink), brand mark disks, `DB` wordmark accent (hover `#43c942`, soft `#1a2b19`, tint `#172216`) |
| **Secondary Accent (Blue)** | `--accent-secondary` | `#3cb4ff` | Sky-cerulean eyebrows/kickers, `.link-action` links, CLI `$` prompt, focus rings (`8.15:1` on `--bg`; hover `#6ec9ff`, soft `#152b3a`, tint `#142029`) |
| **Warm / Semantic Red** | `--accent-red` | `#f36358` | Warm crimson benchmark `Warm` cache rows (tint `#261918`, label `5.46:1`), alerts & caveats (`5.99:1` on `--bg`; hover `#f78177`, soft `#321c1a`) |

- **Theme Persistence & Zero-FOUC:** Default preference is `system` (tracks `prefers-color-scheme: dark`), overrideable via the header `System | Light | Dark` control (`localStorage` key `treedb-theme`), applied synchronously in `<head>` before stylesheet paint.

## 2. Logo & Typography

- **Canonical Logo Mark & Wordmark:** Nested-cone B+Tree disk-crown mark (`public/treedb-logo-light.svg` with `#2d9e2c` disks / `#1d6b1c` branches for Light mode; `public/treedb-logo-dark.svg` with `#35b434` disks / `#4b8f4a` branches for Dark mode; adaptive `public/favicon.svg` via `prefers-color-scheme`) paired with bold **`TreeDB`** (`Tree` in `--text`, `DB` in `--accent`) set in self-hosted **`Source Sans Pro`** (`700`, normal width — never condensed or squeezed on `"ee"`).
- **Display & Body:** Self-hosted `Source Sans Pro` (`400`, `400 italic`, `600`, `700` `.otf` in `public/fonts/`) with comfortable line-height (`1.1` headings, `1.56–1.65` prose).
- **Code & Tabular Metrics:** Unified self-hosted `Source Sans Pro` with `font-variant-numeric: tabular-nums` across headings, prose, tables, and code.

## 3. Layout, Surfaces & Motion

- **Max Width & Rhythm:** `1220px` flush alignment rail (`width: min(var(--max-w), calc(100% - 2 * var(--gutter)))` with zero extra horizontal padding on desktop so header, hero, statement band, floating sheets, sections, and footer align flush), natural content-driven hero height (no forced `100svh` voids or background photography).
- **Top Announcement Bar (`.preview-banner`):** Full-bleed Dark Forest Hybrid strip (`#18201d` light / `#1a2420` dark) above `.site-header` aligned to the `1220px` rail, pairing a solid brand-green `PRE-ALPHA` capsule pill (`#258735` with `#ffffff` text, WCAG AA `>= 4.5:1`), off-white release caveat text (`#eef2ee`), and an underlined brand-green `GitHub →` link (`#57c756`). Scrolls away naturally as `.site-header` sticks to `top: 0`.
- **Hero Composition:** Full-width centered bold H1 on warm ivory (`#f7f7ea`) above a compact full-bleed `#e8e8c2` statement band with bold `--accent` (`#2d9e2c`) text and bold black underlined `benchmarks` link, followed by the tactile 2-column Agents spotlight card (`.agents-spotlight` / `.agents-card` with `2px solid #0b0b0b` border, `6px 6px 0 #0b0b0b` hard offset shadow, recessed ivory stat tray `.agents-stat-tray`, and right-hand one-paste install panel) and a separate grounded `#f7f7ea` 3-column engine overview (`#under-the-hood`).
- **Reusable Surface Component Classes (`public/styles.css`):**
  - `.tactile-card` (plus `.tactile-card--split`, `.tactile-card--flush`, `.tactile-card--ivory`), `.stat-tray` (`.stat-tray--plain`, `.stat-tray--3`, `.stat-tray--4`), `.tactile-btn` (`.tactile-btn--primary` `#ffffff` on `#2d9e2c`, `.tactile-btn--secondary` `#0b0b0b` on `#ffffff`, `.tactile-btn--sm`), `.tactile-panel` + `.tactile-tabs` + `.tactile-codebox`, `.tactile-table`, and `.docs-shell` — unified tactile kit shared across `/`, `/agents`, `/engine`, `/analytics`, `/benchmarks`, and `/docs`.
  - `.surface-card.surface-card--green`, `.surface-card.surface-card--subtle`, `.surface-card--ivory-rule` — retained legacy/optional surface utilities.
- **Code Surfaces:** Warm ivory `#f7f7ea` (or crisp `#ffffff` inside `.home-install-box`) with `#0b0b0b` black code text, `#e8e8c2` tab/header bar, `#0b0b0b` border, and `#35b434` active tab underline.
- **Zero-Motion Baseline:** No CSS `@keyframes`, transitions, hover transforms, smooth scrolling, or scroll-reveal observers.

## 4. Content Guardrails

- **Locked `/` Copy:** Preserve the approved H1 (`TreeDB is a new B+Tree database engine built for speed, durability, and RAM/disk efficiency.`), full-bleed statement band (`TreeDB has insane performance. Check out our benchmarks.`), and coding-agent spotlight headline (`TreeDB-powered Code Search and Memory for your agents`) verbatim.
- **Comparators:** ClickHouse, MongoDB 9, SQLite, Milvus, Qdrant, pgvector, CodeGraph, CodeDB, XERJ, and `git grep + read_file` (never PebbleDB), always paired with explicit durability/topology scope and honest caveats.
