#!/usr/bin/env node
// Generates the 1200×630 OpenGraph card pages for treedb.dev.
//   node scripts/og/og.mjs <out-dir>
// <out-dir> must be served next to a built dist/ (needs /styles.css and /fonts/).
// Render each page with headless Chrome at 1200×630 and save as public/og-*.png
// (exact command in BRAND_GUIDE.md → "Regenerating assets").
import fs from "node:fs";
import path from "node:path";
import { ENGINE_LEDGER, AGENTS_LEDGER, SITE } from "../site-data.mjs";
import { markM1, heroFigure, overlayFigure } from "../figures.mjs";

const out = process.argv[2];
if (!out) {
  console.error("usage: node scripts/og/og.mjs <out-dir>");
  process.exit(1);
}

const css = `
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body { position: relative; }
  .og-top { position: absolute; left: 64px; top: 52px; display: flex; align-items: center; gap: 12px; }
  .og-top .kicker { font-size: 13px; }
  .og-wm { position: absolute; left: 60px; top: 92px; margin: 0; font-size: 148px; }
  .og-h1 { position: absolute; left: 64px; top: 236px; width: 560px; margin: 0; font-size: 34px; line-height: 1.07; font-weight: 650; font-stretch: 78%; letter-spacing: -0.01em; }
  .og-fig { position: absolute; right: 56px; top: 52px; width: 500px; }
  .og-fig .fig-hero { max-width: none; }
  .og-led { position: absolute; left: 0; right: 0; bottom: 0; height: 128px; display: grid; grid-template-columns: repeat(4, 1fr); padding: 0 64px; border-top: 2px solid var(--rule-strong); }
  .og-led div { padding: 16px 18px 0; border-left: 1px solid var(--rule); }
  .og-led div:first-child { padding-left: 0; border-left: 0; }
  .og-led p { margin: 0; font: 600 12px/1.3 var(--mono); letter-spacing: 0.08em; text-transform: uppercase; }
  .og-led b { display: block; margin-top: 8px; font-size: 46px; font-weight: 720; font-stretch: 72%; line-height: 1; color: var(--signal); }
  .og-led span { display: block; margin-top: 6px; font-size: 15px; font-weight: 550; }
  .og-url { position: absolute; right: 64px; top: 58px; font: 500 13px var(--mono); color: var(--muted); }
  [data-theme="agents"] .og-wm { font-size: 120px; top: 96px; }
  [data-theme="agents"] .og-for { position: absolute; left: 440px; top: 160px; font-size: 34px; font-weight: 600; font-stretch: 85%; color: var(--muted); }
  [data-theme="agents"] .og-h1 { top: 232px; width: 600px; font-size: 32px; }
  [data-theme="agents"] .og-fig { top: 96px; width: 470px; }
`;

const ledgerHtml = (items) =>
  `<div class="og-led">${items.map((it) => `<div><p>${it.vs}</p><b>${it.ratio}</b><span>${it.unit}</span></div>`).join("")}</div>`;

const page = (theme, body) => `<!doctype html>
<html lang="en" data-theme="${theme}">
<head><meta charset="utf-8"><link rel="stylesheet" href="/styles.css"><style>${css}</style></head>
<body>${body}</body>
</html>
`;

const engine = page(
  "engine",
  `<div class="og-top">${markM1({ size: 30, title: "" })}<p class="kicker">Storage engine · pre-alpha · MIT</p></div>
  <p class="og-wm wm-hero"><span>tr<span class="ee">ee</span>db</span></p>
  <h1 class="og-h1">Compressed copy-on-write B+Tree engine built for speed, durability, and RAM and disk efficiency.</h1>
  <div class="og-fig">${heroFigure()}</div>
  ${ledgerHtml(ENGINE_LEDGER)}`,
);

const agents = page(
  "agents",
  `<div class="og-top">${markM1({ size: 30, pin: true, title: "" })}<p class="kicker">TreeDB for Agents · MCP server + Pi extension</p></div>
  <p class="og-wm wm-hero"><span>tr<span class="ee">ee</span>db</span></p><span class="og-for">for agents</span>
  <h1 class="og-h1">Commit-exact code search, AST symbols, and memory in one static binary. <span class="h1-k">${SITE.idleRam} idle RAM.</span></h1>
  <div class="og-fig"><div class="ov is-sheet">${overlayFigure(3)}</div></div>
  ${ledgerHtml(AGENTS_LEDGER)}`,
);

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "og-engine.html"), engine);
fs.writeFileSync(path.join(out, "og-agents.html"), agents);
console.log(`Wrote og-engine.html and og-agents.html to ${out}`);
