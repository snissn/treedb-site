# treedb-site (`treedb.dev`)

Official website, reproducible benchmarks hub, documentation, POSIX binary installer, `llms.txt`, and Go vanity-import edge Worker for **TreeDB** and **TreeDB for Agents** (`treedb-repo-mcp` + `@snissn/pi-treedb`).

## Architecture

Deployed as a single **Cloudflare Worker with Static Assets** (`wrangler.jsonc`):

| Host / Route | Behavior |
| --- | --- |
| `https://treedb.dev/` | TreeDB core storage engine landing page |
| `https://treedb.dev/agents` | **TreeDB for Agents** (`treedb-repo-mcp` + `@snissn/pi-treedb`) landing page |
| `https://treedb.dev/benchmarks` | Interactive reproducible benchmarks & scoped caveats ledger |
| `https://treedb.dev/docs` | Developer quickstart & reference documentation |
| `https://treedb.dev/install.sh` (`/install`) | SHA-256-verified POSIX installer for static `treedb-repo-mcp` binaries |
| `https://treedb.dev/llms.txt` | Machine-readable setup, multi-repo, `ref` overlay, and `agent_memories` guide |
| `https://treedb.dev/*?go-get=1` | Go vanity module metadata (`treedb.dev git https://github.com/snissn/treedb`) |
| `https://treedb.ai/*` | `301` redirect to `https://treedb.dev/agents` (preserving `/install.sh` & `/llms.txt`) |
| `https://treedb.cloud/*` | `301` redirect to `https://treedb.dev/` |
| `https://www.treedb.dev/*` | `301` redirect to `https://treedb.dev/*` |

## Design System

See [`BRAND_GUIDE.md`](./BRAND_GUIDE.md) for the canonical **Direction A ("Datasheet")** brand and design system:
- **Engine (`/`, `/benchmarks`, `/docs`, `/404`):** Warm engineering paper (`#F2F0EA`), hairline grid, self-hosted `Archivo` + `IBM Plex Mono`, and single vermilion signal (`#E0401C` / `#B3310F`).
- **Agents (`/agents`):** Dark carbon polarity (`#0E0F11` / `#FF5A33`) sharing the exact same semantic CSS tokens and build-time SVG diagram language (`scripts/figures.mjs`, `scripts/site-data.mjs`).

## Development

```sh
npm install
npm run types      # Generate worker-configuration.d.ts from wrangler.jsonc
npm run typecheck  # Strict TypeScript validation
npm test           # Build dist/, check POSIX install.sh syntax, and test Worker routes
npm run dev        # Local Cloudflare workerd preview
```

## Deploy

```sh
npm run deploy:dry-run
npm run deploy
```
