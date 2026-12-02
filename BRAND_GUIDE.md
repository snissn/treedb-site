# TreeDB Brand & Design Guide (`treedb.dev`)

Canonical visual system for **TreeDB** (`/`, `/engine`, `/analytics`, `/benchmarks`, `/docs`) and **TreeDB for Agents** (`/agents`), plus machine-readable `.md` alternates, `/llms.txt`, and `/llms-full.txt`.

## 1. Color Palette

| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| **Page Background** | `--bg` | `#f7f7ea` | Primary warm ivory page canvas |
| **Secondary Background** | `--bg-secondary` | `#e8e8c2` | Recessed cards, hero summary & proof strips, KPI bands, table headers, inline `<code>` pills |
| **Primary Text** | `--text` | `#0b0b0b` | Headings (`h1`–`h4`), brand wordmark, primary numbers, strong emphasis (`18.2:1` on `--bg`) |
| **Body Text** | `--text-body` | `#171718` | Running prose, table cells, descriptions (`16.6:1` on `--bg`) |
| **Primary Accent** | `--accent` | `#35b434` | Primary CTA buttons (paired with `#0b0b0b` text at `7.2:1`), brand mark leaves, active nav & tab underlines |
| **Secondary Accent / Code Surface** | `--accent-secondary` / `--bg-code` | `#3435b4` (`#25268f` header bar) | Eyebrows/kickers, `.link-action` links, code/CLI workbench surfaces (`8.46:1` with `#f7f7ea`), top rules, focus rings |

## 2. Logo & Typography

- **Logo Mark & Wordmark:** Symmetrical `1 → 3 → 9` Database-Disk Crown (`#0b0b0b` trunk & curved disk base → `3` `#3435b4` indigo routing branches → `3` matching 3-platter `#35b434` database stacks = `9` platters total; same mark on `#f7f7ea` tile in `public/favicon.svg`) paired with standard camel-case **`TreeDB`** in `Source Sans Pro` (`700`, normal width — never condensed or squeezed on `"ee"`).
- **Display & Body:** Self-hosted `Source Sans Pro` (`400`, `400 italic`, `600`, `700` `.otf` in `public/fonts/`) with comfortable line-height (`1.1` headings, `1.56–1.65` prose).
- **Code & Tabular Metrics:** Unified self-hosted `Source Sans Pro` with `font-variant-numeric: tabular-nums` across headings, prose, tables, and code.

## 3. Layout, Surfaces & Motion

- **Max Width & Rhythm:** `1220px` max container width (`--gutter: clamp(1.25rem, 4vw, 3rem)`), natural content-driven hero height (no forced `100svh` voids or background photography).
- **Hero Composition:** Balanced two-column grid (`1.2fr` copy + CTAs on left; `0.8fr` `#e8e8c2` structured summary card on right) above a 4-column `#e8e8c2` headline benchmark bar.
- **Code Surfaces:** Brand indigo/blue `#3435b4` body with `#25268f` tab bar, `#f7f7ea` code text, and `#35b434` active indicators.
- **Zero-Motion Baseline:** No CSS `@keyframes`, transitions, hover transforms, smooth scrolling, or scroll-reveal observers.

## 4. Content Guardrails

- **Locked `/` Copy:** Preserve the approved H1, two-beat hardware capacity & I/O bandwidth subhead, and Section 2 architecture headline verbatim.
- **Comparators:** ClickHouse, MongoDB 9, SQLite, Milvus, Qdrant, pgvector, CodeGraph, CodeDB, XERJ, and `git grep + read_file` (never PebbleDB), always paired with explicit durability/topology scope and honest caveats.
