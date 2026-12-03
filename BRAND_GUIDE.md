# TreeDB Brand & Design Guide (`treedb.dev`)

Canonical visual system for **TreeDB** (`/`, `/engine`, `/object-storage`, `/analytics`, `/benchmarks`, `/docs`) and **TreeDB for Agents** (`/agents`), plus machine-readable `.md` alternates, `/llms.txt`, and `/llms-full.txt`.

## 1. Color Palette

| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| **Page Background** | `--bg` | `#f7f7ea` | Primary warm ivory page canvas |
| **Secondary Background** | `--bg-secondary` | `#e8e8c2` | Recessed cards, hero summary & proof strips, KPI bands, table headers, inline `<code>` pills |
| **Primary Text** | `--text` | `#0b0b0b` | Headings (`h1`–`h4`), brand wordmark, primary numbers, strong emphasis (`18.2:1` on `--bg`) |
| **Body Text** | `--text-body` | `#171718` | Running prose, table cells, descriptions (`16.6:1` on `--bg`) |
| **Primary Accent** | `--accent` | `#2d9e2c` | Primary CTA buttons (paired with `#ffffff` text), brand mark leaves, active nav & tab underlines (hover `#35b434`) |
| **Secondary Accent** | `--accent-secondary` | `#3435b4` | Eyebrows/kickers, `.link-action` links, CLI `$` prompt, focus rings (`8.4:1` on `--bg`) |

## 2. Logo & Typography

- **Logo Mark & Wordmark:** Symmetrical `1 → 3 → 9` Database-Disk Crown (`#0b0b0b` trunk & curved disk base → `3` `#3435b4` indigo routing branches → `3` matching 3-platter `#35b434` database stacks = `9` platters total; same mark on `#f7f7ea` tile in `public/favicon.svg`) paired with standard camel-case **`TreeDB`** in `Source Sans Pro` (`700`, normal width — never condensed or squeezed on `"ee"`).
- **Display & Body:** Self-hosted `Source Sans Pro` (`400`, `400 italic`, `600`, `700` `.otf` in `public/fonts/`) with comfortable line-height (`1.1` headings, `1.56–1.65` prose).
- **Code & Tabular Metrics:** Unified self-hosted `Source Sans Pro` with `font-variant-numeric: tabular-nums` across headings, prose, tables, and code.

## 3. Layout, Surfaces & Motion

- **Max Width & Rhythm:** `1220px` flush alignment rail (`width: min(var(--max-w), calc(100% - 2 * var(--gutter)))` with zero extra horizontal padding on desktop so header, hero, statement band, floating sheets, sections, and footer align flush), natural content-driven hero height (no forced `100svh` voids or background photography).
- **Hero Composition:** Full-width centered bold H1 on warm ivory (`#f7f7ea`) above a compact full-bleed `#e8e8c2` statement band with bold `--accent` (`#2d9e2c`) text and bold black underlined `benchmarks` link, followed by the tactile 2-column Agents spotlight card (`.agents-spotlight` / `.agents-card` with `2px solid #0b0b0b` border, `6px 6px 0 #0b0b0b` hard offset shadow, recessed ivory stat tray `.agents-stat-tray`, and right-hand one-paste install panel) and a separate grounded `#f7f7ea` 3-column engine overview (`#under-the-hood`).
- **Reusable Surface Component Classes (`public/styles.css`):**
  - `.tactile-card` (plus `.tactile-card--split`, `.tactile-card--flush`, `.tactile-card--ivory`), `.stat-tray` (`.stat-tray--plain`, `.stat-tray--3`, `.stat-tray--4`), `.tactile-btn` (`.tactile-btn--primary` `#ffffff` on `#2d9e2c`, `.tactile-btn--secondary` `#0b0b0b` on `#ffffff`, `.tactile-btn--sm`), `.tactile-panel` + `.tactile-tabs` + `.tactile-codebox`, `.tactile-table`, and `.docs-shell` — unified tactile kit shared across `/`, `/agents`, `/engine`, `/analytics`, `/benchmarks`, and `/docs`.
  - `.surface-card.surface-card--green`, `.surface-card.surface-card--subtle`, `.surface-card--ivory-rule` — retained legacy/optional surface utilities.
- **Code Surfaces:** Warm ivory `#f7f7ea` (or crisp `#ffffff` inside `.home-install-box`) with `#0b0b0b` black code text, `#e8e8c2` tab/header bar, `#0b0b0b` border, and `#35b434` active tab underline.
- **Zero-Motion Baseline:** No CSS `@keyframes`, transitions, hover transforms, smooth scrolling, or scroll-reveal observers.

## 4. Content Guardrails

- **Locked `/` Copy:** Preserve the approved H1 (`TreeDB is a new B+Tree database engine built for speed, durability, and RAM/disk efficiency.`), full-bleed statement band (`TreeDB has insane performance. Check out our benchmarks.`), and coding-agent spotlight headline (`TreeDB-powered Code Search and Memory for your agents`) verbatim.
- **Comparators:** ClickHouse, MongoDB 9, SQLite, Milvus, Qdrant, pgvector, CodeGraph, CodeDB, XERJ, and `git grep + read_file` (never PebbleDB), always paired with explicit durability/topology scope and honest caveats.
