// Build-time SVG generators for treedb.dev (Direction A — "Datasheet").
// All diagrams are static SVG strings; app.js only toggles data attributes.
// Colors come from CSS classes (see styles.css "Figure language") so the same
// markup renders on paper (engine) and carbon (agents).

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const attrs = (a) =>
  Object.entries(a)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ` ${k}="${esc(v)}"`)
    .join("");
const el = (tag, a = {}, inner) => (inner === undefined ? `<${tag}${attrs(a)}/>` : `<${tag}${attrs(a)}>${inner}</${tag}>`);
const r = (x, y, w, h, cls, extra = {}) => el("rect", { x: +x.toFixed(2), y: +y.toFixed(2), width: +w.toFixed(2), height: +h.toFixed(2), class: cls, ...extra });
const ln = (x1, y1, x2, y2, cls, extra = {}) => el("line", { x1, y1, x2, y2, class: cls, ...extra });
const tx = (x, y, s, cls, extra = {}) => el("text", { x, y, class: cls, ...extra }, esc(s));
const g = (a, inner) => el("g", a, inner);
const dim = (x1, y, x2, cls = "f-stroke", t = 4) =>
  ln(x1, y, x2, y, cls) + ln(x1, y - t, x1, y + t, cls) + ln(x2, y - t, x2, y + t, cls);
const callout = (cx, cy, n, rr = 8) =>
  el("circle", { cx, cy, r: rr, class: "f-callout" }) + tx(cx, cy + 3.6, String(n), "f-callout-n", { "text-anchor": "middle" });

// ---------------------------------------------------------------------------
// Marks
// ---------------------------------------------------------------------------

/** M1 "Packed tree": root page → two routing pages → K=32 packed leaf slivers. */
export function markM1({ size = 24, slivers = 7, pin = false, title = "treedb" } = {}) {
  const span = 26, sw = slivers === 5 ? 3.2 : 2.3;
  const pitch = (span - sw) / (slivers - 1);
  let leaves = "";
  for (let i = 0; i < slivers; i++) leaves += r(3 + i * pitch, 22.5, sw, 7.5, "mk-sig");
  const pinSvg = pin ? el("circle", { cx: 27.4, cy: 24.6, r: 3.9, class: "mk-pin" }) : "";
  return el(
    "svg",
    { class: "mark", width: size, height: size, viewBox: "0 0 32 32", role: "img", "aria-label": title },
    r(10.5, 2, 11, 6.5, "mk-ink") +
      el("path", { d: "M16 8.5V11.5M7.5 11.5H24.5M7.5 11.5V14.5M24.5 11.5V14.5", class: "mk-line" }) +
      r(3, 14.5, 9, 5, "mk-ink") +
      r(20, 14.5, 9, 5, "mk-ink") +
      leaves +
      pinSvg,
  );
}

export function wordmark(cls = "wm") {
  return `<span class="${cls}" aria-label="treedb">tr<span class="ee">ee</span>db</span>`;
}

// ---------------------------------------------------------------------------
// Shared write-path primitives
// ---------------------------------------------------------------------------

function walRow(x0, y, segs, segW, fill, tickEvery = 5) {
  let s = "";
  for (let i = 0; i < segs; i++) {
    const sx = x0 + i * (segW + 6);
    s += r(sx, y, segW, 24, "f-box");
    const end = i < segs - 1 ? segW - 2 : fill;
    for (let x = 4; x < end; x += tickEvery) s += ln(sx + x, y + 3, sx + x, y + 21, "f-tick");
  }
  return s;
}

function frameSlivers(x0, y, n, pitch, w, h, hot = [], extraCls = "") {
  let s = "";
  for (let i = 0; i < n; i++) s += r(x0 + i * pitch, y, w, h, hot.includes(i) ? "f-sig-fill" : "f-ink-fill" + extraCls);
  return s;
}

function packedFrame(x0, y, w, h) {
  let s = r(x0, y, w, h, "f-box");
  for (let x = 2; x < w - 1; x += 1.8) s += ln(x0 + x, y + 2, x0 + x, y + h - 2, "f-hair");
  return s;
}

// ---------------------------------------------------------------------------
// FIG. 1 — hero write-path figure on "/" (static, gently animated by CSS)
// ---------------------------------------------------------------------------

export function heroFigure() {
  const W = 620, H = 500;
  let s = "";
  s += g({ class: "f-grid" }, (() => {
    let gg = "";
    for (let x = 0; x <= W; x += 20) gg += ln(x, 26, x, 496, "f-gridline");
    for (let y = 40; y <= 496; y += 20) gg += ln(0, y, W, y, "f-gridline");
    return gg;
  })());
  s += tx(0, 12, "FIG. 1 — THE WRITE PATH", "f-title");
  s += tx(W, 12, "schematic · not to scale", "f-meta", { "text-anchor": "end" });
  s += ln(0, 20, W, 20, "f-stroke");
  s += tx(0, 44, "RAM ▲", "f-zone");

  // ② memtable
  s += callout(8, 66, 2, 7.5) + tx(22, 70, "memtable", "f-head") + tx(82, 70, "arena · sorted", "f-lab");
  for (let i = 0; i < 8; i++) {
    const hot = [1, 3, 6].includes(i);
    s += r(i * 19, 82, 15, 26, hot ? "f-sig-solid" : "f-box");
  }
  // ③ zipper
  const z0 = 172;
  for (let t = 0; t < 6; t++) {
    const x = z0 + t * 9.5, d = (6 - t) * 2.2;
    s += r(x, 85 - d, 4.5, 6, "f-ink-fill") + r(x + 4.7, 99 + d, 4.5, 6, "f-ink-fill");
  }
  for (let i = 0; i < 12; i++) s += r(246 + i * 4.6, i % 2 ? 94 : 88, 4.6, 8, "f-ink-fill");
  s += el("path", { d: "M229 83 h15 l-3 22 h-9 z", class: "f-sig-fill" });
  s += callout(z0 + 8, 132, 3, 7.5) + tx(z0 + 22, 136, "the zipper", "f-head");
  s += tx(z0, 152, "sorted merge into one", "f-lab") + tx(z0, 165, "copy-on-write path", "f-lab");

  // ④ root publish
  const rx = 446, ry = 40;
  s += r(rx - 8, ry - 8, 84, 26, "f-ghost") + tx(rx - 2, ry + 9, "r7", "f-lab");
  s += r(rx, ry, 84, 26, "f-sig-box f-thick") + tx(rx + 9, ry + 17, "r8 root", "f-sig-text");
  s += ln(364, 53, rx - 5, 53, "f-sig-line") + el("path", { d: `M${rx - 3} 53 l-8 -4 v8 z`, class: "f-sig-fill" });
  s += el("path", { d: `M364 46 Q 400 28 ${rx - 12} 35`, class: "f-ghost-line" });
  s += tx(356, 57, "ptr", "f-head", { "text-anchor": "end" });
  s += callout(552, 34, 4, 7.5) + tx(564, 31, "atomic", "f-lab") + tx(564, 43, "publish", "f-lab");

  [338, 440, 542].forEach((x, i) => {
    const hot = i === 1;
    if (hot) s += r(x - 6, 110, 72, 22, "f-ghost");
    s += r(x, 116, 72, 22, hot ? "f-sig-box f-thick" : "f-box");
    s += ln(rx + 42, ry + 26, x + 36, 116, hot ? "f-sig-line" : "f-stroke");
    if (!hot) [-14, 0, 14].forEach((dx) => (s += ln(x + 36, 138, x + 36 + dx, 150, "f-hair")));
  });
  s += callout(346, 166, 6, 7.5) + tx(358, 170, "reads: RAM routing", "f-lab") + tx(338, 184, "→ exactly one leaf", "f-lab");
  s += tx(W, 170, "index.db", "f-lab", { "text-anchor": "end" }) + tx(W, 184, "pages resident", "f-lab", { "text-anchor": "end" });

  // the RAM line
  const RL = 208;
  s += tx(0, RL - 9, "THE RAM LINE", "f-zone-strong");
  s += r(0, RL - 1, W, 2.5, "f-ink-fill") + ln(0, RL - 6, 0, RL + 7, "f-stroke f-thick") + ln(W, RL - 6, W, RL + 7, "f-stroke f-thick");
  s += tx(W, RL + 22, "DISK ▼", "f-zone", { "text-anchor": "end" });

  // ① wal
  s += callout(8, 238, 1, 7.5) + tx(22, 242, "wal/", "f-head") + tx(58, 242, "segmented command WAL", "f-lab");
  s += walRow(0, 252, 4, 98, 56);
  s += r(312 + 56, 254, 6, 20, "f-sig-fill fx-tick");
  s += dim(0, 288, 374);
  s += tx(187, 302, "append · CRC per record · ack at durable prefix", "f-lab", { "text-anchor": "middle" });

  // ⑤ leaf_vlog frame
  s += callout(8, 324, 5, 7.5) + tx(22, 328, "leaf_vlog/", "f-head") + tx(100, 328, "outer leaves in value log (collection / semantic layout)", "f-lab");
  for (let fr = 0; fr < 3; fr++) s += packedFrame(fr * 64, 348, 58, 40);
  const FX = 206;
  s += r(FX - 3, 345, 198, 46, "f-box f-thick-ish");
  s += g({ class: "fx-pack" }, frameSlivers(FX, 348, 32, 6, 4, 40, [19, 20, 21]));
  s += dim(FX - 3, 402, FX + 195);
  s += tx(FX + 96, 417, "K = 32 × 4 KiB leaf pages → 1 dict-ZSTD frame", "f-lab-ink", { "text-anchor": "middle" });
  s += el("path", { d: `M476 138 V 338 H ${FX + 123} V 343`, class: "f-sig-path" }) + el("path", { d: `M${FX + 123} 345 l-4 -7 h8 z`, class: "f-sig-fill" });
  s += tx(420, 360, "prefix + dictionary", "f-lab") + tx(420, 373, "ZSTD; bounded random", "f-lab") + tx(420, 386, "frame reads", "f-lab");

  // value_vlog
  for (let i = 0; i < 7; i++) s += r(i * 46, 456, 40, 20, i === 2 ? "f-sig-box" : "f-box");
  s += ln(112, 388, 112, 452, "f-dash") + el("path", { d: "M112 455 l-4 -7 h8 z", class: "f-ink-fill" });
  s += tx(120, 430, "ValuePtr", "f-lab");
  s += tx(336, 470, "value_vlog/", "f-head") + tx(420, 470, "large values by pointer", "f-lab");
  s += ln(0, 496, W, 496, "f-rule");

  return el("svg", { class: "fig fig-hero", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Figure 1: the TreeDB write path. Writes append to the command WAL, buffer in an arena memtable, merge into the copy-on-write B+Tree via the zipper, publish a new root atomically, and pack outer leaf pages 32 at a time into dictionary-ZSTD frames below the RAM line." }, s);
}

// ---------------------------------------------------------------------------
// FIG. 2 — "Follow a write" interactive (data-s = steps where an element is lit)
// ---------------------------------------------------------------------------

export function writePathFigure() {
  const W = 1000, H = 470, RL = 214;
  let s = "";
  // grid + zones (always on)
  let gg = "";
  for (let x = 0; x <= W; x += 25) gg += ln(x, 30, x, H, "f-gridline");
  for (let y = 30; y <= H; y += 25) gg += ln(0, y, W, y, "f-gridline");
  s += g({ class: "f-grid" }, gg);
  s += tx(0, 50, "RAM ▲", "f-zone") + tx(W, RL + 24, "DISK ▼", "f-zone", { "text-anchor": "end" });
  s += tx(0, RL - 10, "THE RAM LINE", "f-zone-strong");
  s += r(0, RL - 1, W, 2.5, "f-ink-fill") + ln(0, RL - 7, 0, RL + 8, "f-stroke f-thick") + ln(W, RL - 7, W, RL + 8, "f-stroke f-thick");

  // ===== TreeDB mode =====
  let t = "";
  // incoming write
  t += g({ "data-s": "1 2" }, tx(0, 86, "PUT {_id: 4821, …}", "f-head") + el("path", { d: "M128 82 H 150", class: "f-sig-line" }) + el("path", { d: "M152 82 l-7 -4 v8 z", class: "f-sig-fill" }) + el("path", { d: "M112 92 V 232", class: "f-sig-line f-dashed" }) + el("path", { d: "M112 236 l-4 -7 h8 z", class: "f-sig-fill" }));
  // ② memtable
  let mem = callout(168, 56, 2) + tx(182, 60, "memtable", "f-head") + tx(250, 60, "arena · sorted", "f-lab");
  for (let i = 0; i < 9; i++) {
    const hot = [2, 5, 7].includes(i);
    mem += r(160 + i * 21, 70, 17, 30, hot ? "f-sig-solid" : "f-box");
  }
  t += g({ "data-s": "2 3" }, mem);
  // ③ zipper
  let zip = "";
  const z0 = 370;
  for (let k = 0; k < 7; k++) {
    const x = z0 + k * 10, d = (7 - k) * 2.6;
    zip += r(x, 76 - d, 5, 7, "f-ink-fill") + r(x + 5.2, 92 + d, 5, 7, "f-ink-fill");
  }
  for (let i = 0; i < 14; i++) zip += r(450 + i * 5, i % 2 ? 86 : 79, 5, 9, "f-ink-fill");
  zip += el("path", { d: "M432 72 h17 l-3 26 h-11 z", class: "f-sig-fill" });
  zip += callout(378, 130, 3) + tx(392, 134, "the zipper", "f-head") + tx(370, 150, "merges the sorted batch down one", "f-lab") + tx(370, 163, "root→leaf path · copy-on-write", "f-lab");
  t += g({ "data-s": "3" }, zip);
  // ④ root publish + tree
  const rx = 700, ry = 44;
  t += g({ "data-s": "4" }, r(rx - 9, ry - 9, 96, 28, "f-ghost") + tx(rx - 3, ry + 9, "r7 (old)", "f-lab"));
  t += g({ "data-s": "3 4 6" }, r(rx, ry, 96, 28, "f-sig-box f-thick") + tx(rx + 10, ry + 18, "r8 root", "f-sig-text"));
  t += g({ "data-s": "4" }, ln(616, 76, rx - 6, 64, "f-sig-line") + el("path", { d: `M${rx - 3} 63.5 l-9 -2 l3 7 z`, class: "f-sig-fill" }) + tx(560, 84, "root ptr", "f-head") + callout(820, 40, 4) + tx(834, 36, "atomic root publish", "f-lab") + tx(834, 49, "one pointer swap;", "f-lab") + tx(834, 62, "r7 readers keep pages", "f-lab"));
  const ints = [590, 700, 810];
  ints.forEach((x, i) => {
    const hot = i === 1;
    if (hot) t += g({ "data-s": "3" }, r(x - 7, 120, 82, 24, "f-ghost"));
    t += g({ "data-s": hot ? "3 5 6" : "5 6" }, r(x, 126, 82, 24, hot ? "f-sig-box f-thick" : "f-box") + ln(rx + 48, ry + 28, x + 41, 126, hot ? "f-sig-line" : "f-stroke"));
  });
  t += g({ "data-s": "5 6" }, tx(572, 172, "routing pages · RAM", "f-lab"));
  // ① wal
  let wal = callout(8, 248, 1) + tx(22, 252, "wal/", "f-head") + tx(60, 252, "segmented command WAL", "f-lab");
  wal += walRow(0, 262, 4, 104, 60);
  wal += r(330 + 60, 264, 6, 20, "f-sig-fill");
  wal += dim(0, 298, 396) + tx(198, 313, "append · CRC per record · ack once the durable prefix covers it", "f-lab", { "text-anchor": "middle" });
  t += g({ "data-s": "1" }, wal);
  // ⑤ frame
  const FX = 520;
  let fr = callout(528, 368, 5) + tx(542, 372, "leaf_vlog/", "f-head") + tx(622, 372, "outer leaves in value log (collection / semantic layout)", "f-lab");
  for (let k = 0; k < 2; k++) fr += packedFrame(FX + 250 + k * 64, 270, 58, 44);
  fr += r(FX - 3, 267, 240, 50, "f-box f-thick-ish");
  fr += frameSlivers(FX, 270, 32, 7.25, 5, 44, []);
  fr += dim(FX - 3, 330, FX + 237) + tx(FX + 117, 345, "K = 32 × 4 KiB leaf pages → 1 dictionary-ZSTD frame", "f-lab-ink", { "text-anchor": "middle" });
  t += g({ "data-s": "5 6" }, fr);
  t += g({ "data-s": "3 5 6" }, frameSlivers(FX + 21 * 7.25, 270, 3, 7.25, 5, 44, [0, 1, 2]));
  t += g({ "data-s": "3 5" }, el("path", { d: `M741 150 V 236 H ${FX + 22 * 7.25 + 2.5} V 262`, class: "f-sig-path" }) + el("path", { d: `M${FX + 22 * 7.25 + 2.5} 266 l-4 -7 h8 z`, class: "f-sig-fill" }));
  // value_vlog
  let vv = tx(0, 378, "value_vlog/", "f-head") + tx(92, 378, "large values by ValuePtr", "f-lab");
  for (let i = 0; i < 8; i++) vv += r(i * 50, 390, 44, 22, i === 3 ? "f-sig-box" : "f-box");
  t += g({ "data-s": "5" }, vv);
  // ⑥ read path
  t += g({ "data-s": "6" }, tx(872, 108, "GET 4821", "f-head") + el("path", { d: `M868 104 Q 830 96 ${rx + 96} 62`, class: "f-read" }) + el("path", { d: "M756 72 L 752 126", class: "f-read" }) + el("path", { d: "M752 150 V 246 H 700 V 266", class: "f-read" }) + callout(890, 160, 6) + tx(904, 164, "one hop", "f-lab") + tx(862, 182, "below the line", "f-lab"));
  t += ln(0, 446, W, 446, "f-rule");
  t += tx(0, 464, "Step through ① → ⑥, or switch the architecture to compare.", "f-meta");

  // ===== Classic mutable B+Tree mode =====
  let c = "";
  c += tx(0, 86, "UPDATE {_id: 4821}", "f-head");
  c += r(420, 40, 96, 28, "f-box f-thick") + tx(430, 58, "root", "f-head");
  [260, 420, 580].forEach((x) => (c += r(x, 110, 96, 26, "f-box") + ln(468, 68, x + 48, 110, "f-stroke")));
  c += tx(0, 172, "page cache holds hot pages; the tree itself lives in one file", "f-lab");
  const leafXs = [120, 230, 340, 450, 560, 670, 780];
  leafXs.forEach((x, i) => {
    c += r(x, 250, 96, 40, i === 3 ? "f-sig-box f-thick" : "f-box");
    c += r(x + 4, 254, 52, 32, "f-ink-fill f-soft");
    c += tx(x + 60, 274, "slack", "f-lab");
  });
  c += ln(468, 136, 498, 250, "f-stroke");
  c += tx(450, 312, "rewritten in place · page latch", "f-sig-text");
  c += tx(120, 238, "index.db · 30–50% page slack · uncompressed secondary indexes", "f-lab");
  c += r(120, 340, 300, 30, "f-box") + tx(132, 360, "page journal / double-write buffer", "f-lab");
  c += tx(0, 464, "Classic mutable B+Tree: direct reads, but random updates rewrite whole pages in place.", "f-meta");
  c += ln(0, 446, W, 446, "f-rule");

  // ===== Multi-level LSM mode =====
  let l = "";
  l += tx(0, 86, "PUT / GET", "f-head");
  l += tx(160, 60, "memtable", "f-head");
  for (let i = 0; i < 9; i++) l += r(160 + i * 21, 70, 17, 30, "f-box");
  l += tx(0, 252, "wal/", "f-head");
  l += walRow(60, 240, 3, 104, 60);
  const levels = [
    ["L0", 4, 117, 286],
    ["L1", 6, 76.6, 320],
    ["L2", 8, 56.5, 354],
    ["L3", 10, 44.4, 388],
  ];
  levels.forEach(([name, n, w, y]) => {
    l += tx(420, y + 17, name, "f-head");
    for (let i = 0; i < n; i++) l += r(450 + i * (w + 4), y, w, 24, "f-box");
  });
  [303, 337, 371].forEach((y) => (l += el("path", { d: `M940 ${y} q 18 8 0 18`, class: "f-sig-line" }) + el("path", { d: `M942 ${y + 18} l-8 -2 l5 -6 z`, class: "f-sig-fill" })));
  l += tx(W, 272, "compaction rewrites keys at every level", "f-sig-text", { "text-anchor": "end" });
  l += el("path", { d: "M70 96 Q 160 160 440 290", class: "f-read" }) + el("path", { d: "M70 96 Q 150 200 440 324", class: "f-read" }) + el("path", { d: "M70 96 Q 140 240 440 358", class: "f-read" }) + el("path", { d: "M70 96 Q 130 280 440 392", class: "f-read" });
  l += tx(366, 82, "reads may merge across", "f-lab") + tx(366, 95, "memtable + L0 + levels", "f-lab");
  l += tx(0, 464, "Multi-level LSM: fast ingest, then recurring compaction; reads can fan out across levels.", "f-meta");
  l += ln(0, 446, W, 446, "f-rule");

  s += g({ class: "m-treedb" }, t) + g({ class: "m-classic" }, c) + g({ class: "m-lsm" }, l);
  return el("svg", { class: "fig fig-wp", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Figure 2: follow a single write through TreeDB, or compare against a classic mutable B+Tree and a multi-level LSM." }, s);
}

// ---------------------------------------------------------------------------
// FIG. 3 — byte-proportional compression columns
// ---------------------------------------------------------------------------

export function compressionFigure(pairs) {
  const W = 560, H = 404, base = 324;
  let s = "";
  s += tx(0, 14, "FIG. 3 — BYTES PER DOCUMENT, DRAWN TO SCALE", "f-title");
  s += tx(W, 14, "measured", "f-meta", { "text-anchor": "end" });
  s += ln(0, 24, W, 24, "f-stroke");
  pairs.forEach((p, idx) => {
    const x0 = idx * 290;
    const col = (x, item, us) => {
      const h = item.v * p.pxPerByte;
      let c = r(x, base - h, 78, h, us ? "f-sig-fill" : "f-comp-hatch");
      if (!us) for (let y = base - h + 6; y < base; y += 6) c += ln(x, y, x + 78, y, "f-hatch");
      c += tx(x + 39, base - h - 8, `${item.v.toLocaleString("en-US")} B`, us ? "f-sig-text" : "f-lab-ink", { "text-anchor": "middle" });
      c += tx(x + 39, base + 18, item.name, "f-head", { "text-anchor": "middle" });
      c += tx(x + 39, base + 32, item.tag, "f-lab", { "text-anchor": "middle" });
      return c;
    };
    s += col(x0, p.them, false) + col(x0 + 88, p.us, true);
    s += tx(x0 + 176, 160, p.ratio, "f-ratio");
    s += tx(x0 + 178, 182, "smaller", "f-lab-ink");
    s += el("text", { x: x0 + 178, y: 202, class: "f-note-ref" }, `[${p.id}]`);
    s += tx(x0, 46, p.title, "f-head");
    const sb = p.scaleBar.bytes * p.pxPerByte;
    s += dim(x0, 386, x0 + sb, "f-stroke", 3) + tx(x0 + sb + 8, 390, `scale: ${p.scaleBar.bytes} B`, "f-lab");
  });
  s += r(0, base, W, 2, "f-ink-fill");
  return el("svg", { class: "fig fig-bytes", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": pairs.map((p) => `${p.them.name} ${p.them.v} bytes per document versus TreeDB ${p.us.v}`).join("; ") }, s);
}

// ---------------------------------------------------------------------------
// /agents FIG. 1 — "Three commits ahead" acetate overlay sheet
// ---------------------------------------------------------------------------

export const OVERLAY_REFS = [
  { sha: "6d962db", label: "base", note: "indexed base" },
  { sha: "a41c9e0", label: "+1", note: "" },
  { sha: "3f07b2d", label: "+2", note: "" },
  { sha: "deadbeef2", label: "HEAD", note: "" },
  { sha: "9e1ab77", label: "+612 files", note: "mass rename" },
];

export function overlayFigure(defaultRef = 3) {
  const W = 640, H = 322;
  let s = "";
  s += tx(0, 14, "FIG. 1 — THREE COMMITS AHEAD", "f-title");
  s += tx(W, 14, "schematic · illustrative SHAs", "f-meta", { "text-anchor": "end" });
  s += ln(0, 24, W, 24, "f-stroke");
  // commit graph (shifted below the title row)
  let body = "";
  body += tx(0, 50, "main", "f-lab");
  body += ln(10, 80, 150, 80, "f-muted-line");
  [14, 72].forEach((x) => (body += el("circle", { cx: x, cy: 80, r: 5.5, class: "f-node-muted" })));
  const nodes = [
    [150, 80],
    [240, 48],
    [330, 48],
    [420, 48],
    [540, 48],
  ];
  body += el("path", { d: "M150 80 Q 176 48 206 48 H 420", class: "f-branch" });
  body += el("path", { d: "M420 48 H 540", class: "f-branch f-dashed" });
  body += tx(206, 38, "feature / worktree", "f-lab");
  nodes.forEach(([x, y], i) => {
    body += g({ class: `ov-node${i === defaultRef ? " is-on" : ""}`, "data-go": i }, el("circle", { cx: x, cy: y, r: 9, class: "ov-hit" }) + el("circle", { cx: x, cy: y, r: i === 0 ? 6.5 : 6, class: "f-node" }));
  });
  body += tx(150, 104, "6d962db", "f-head", { "text-anchor": "middle" }) + tx(150, 117, "indexed base", "f-lab", { "text-anchor": "middle" });
  body += tx(420, 76, "deadbeef2", "f-head", { "text-anchor": "middle" });
  body += tx(540, 76, "9e1ab77", "f-lab", { "text-anchor": "middle" });
  // ref pointer
  body += g({ class: "ov-ptr", transform: `translate(${nodes[defaultRef][0]},0)` }, el("path", { d: "M0 22 l-6 -9 h12 z", class: "f-sig-fill" }) + tx(0, 10, "ref", "f-sig-text", { "text-anchor": "middle" }));

  // base index tiles + masks + overlay sheet
  body += tx(0, 150, "base index (TreeDB) @ 6d962db", "f-lab");
  const X0 = 6, TW = 28, TP = 37, N = 15, TY = 186;
  const changed = { 3: 1, 8: 2, 12: 3 };
  body += r(X0 - 6, TY - 22, N * TP + 6, 64, "ov-sheet");
  for (let i = 0; i < N; i++) {
    const x = X0 + i * TP, from = changed[i] ?? 4;
    body += g({ class: `ov-tile${defaultRef > 0 && defaultRef < 4 && from <= defaultRef ? " is-masked" : ""}`, "data-from": from },
      r(x, TY, TW, 36, "ov-base") +
        el("path", { d: `M${x + 6} ${TY + 6} L ${x + TW - 6} ${TY + 30} M${x + TW - 6} ${TY + 6} L ${x + 6} ${TY + 30}`, class: "ov-x" }) +
        (changed[i] ? r(x + 7, TY - 13, TW, 36, "ov-blob") + r(x + 13, TY - 5, TW - 12, 3, "ov-blob-line") + r(x + 13, TY + 2, TW - 16, 3, "ov-blob-line") + r(x + 13, TY + 9, TW - 10, 3, "ov-blob-line") : ""),
    );
  }
  body += tx(X0 + 3 * TP + 14, 248, "vector_index_search.go", "f-lab-ink", { "text-anchor": "middle" });
  body += tx(X0 + 8 * TP + 14, 248, "caching/db.go", "f-lab-ink", { "text-anchor": "middle" });
  body += tx(X0 + 12 * TP + 14, 248, "store.go", "f-lab-ink", { "text-anchor": "middle" });
  body += g({ class: "ov-refuse" }, r(0, TY - 26, W, 72, "ov-refuse-box") + tx(W / 2, TY + 6, "REFUSED · diff exceeds overlay budget (> 500 files / 32 MiB)", "ov-refuse-text", { "text-anchor": "middle" }) + tx(W / 2, TY + 24, "fail-closed: explicit error, never a silently drifted answer", "f-lab", { "text-anchor": "middle" }));
  body += ln(0, 266, W, 266, "f-rule");
  body += tx(0, 286, "① git diff-tree base..ref masks changed paths  ② git cat-file blobs @ ref form the sheet, in RAM", "f-meta");
  s += g({ transform: "translate(0,22)" }, body);
  return el("svg", { class: "fig fig-ov", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Figure: commit-pinned overlay. Paths changed between the indexed base commit and the requested ref are masked in the base index and overlaid with exact blobs from the ref, in memory." }, s);
}

// Small "missing leaf" mark for the 404 page.
export function missingLeafMark(size = 120) {
  let leaves = "";
  const span = 26, sw = 2.3, pitch = (span - sw) / 6;
  for (let i = 0; i < 7; i++) {
    leaves += i === 4 ? r(3 + i * pitch, 22.5, sw, 7.5, "mk-missing") : r(3 + i * pitch, 22.5, sw, 7.5, "mk-sig");
  }
  return el("svg", { class: "mark", width: size, height: size, viewBox: "0 0 32 32", role: "img", "aria-label": "A packed tree with one leaf missing" },
    r(10.5, 2, 11, 6.5, "mk-ink") + el("path", { d: "M16 8.5V11.5M7.5 11.5H24.5M7.5 11.5V14.5M24.5 11.5V14.5", class: "mk-line" }) + r(3, 14.5, 9, 5, "mk-ink") + r(20, 14.5, 9, 5, "mk-ink") + leaves);
}

export { esc };
