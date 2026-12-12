import {
  accentScale, brandGreen, collections, contrast, defaultCollection, harmonizePaper,
  ink, normalText, oklch, parseHex, weightedMix,
} from "./palette-colors.js";

// Each pattern describes one complete turn, including the last gap back to the first hue.
export const patterns = [
  { name: "Triadic", gaps: [120, 120, 120] },
  { name: "Split-complementary", gaps: [60, 150, 150] },
  { name: "Analogous", gaps: [30, 30, 300] },
];

export function measureHarmony(hues) {
  if (hues.length !== 3 || hues.some((hue) => !Number.isFinite(hue) || hue < 0 || hue >= 360)) {
    throw new RangeError("Expected three hue angles in [0, 360)");
  }
  const points = hues.map((hue, index) => ({ hue, index })).sort((a, b) => a.hue - b.hue);
  points.forEach((point, i) => {
    const next = points[(i + 1) % 3];
    point.next = next.index;
    point.gap = next.hue - point.hue + (i === 2 ? 360 : 0);
  });

  // Matching smallest to smallest minimizes absolute error. Each template has
  // two equal gaps, so this assignment is always a rotation of the template.
  const bySize = [...points].sort((a, b) => a.gap - b.gap);
  const matches = patterns.map((pattern) => ({
    ...pattern,
    error: bySize.reduce((sum, point, i) => sum + Math.abs(point.gap - pattern.gaps[i]), 0) / 3,
  }));
  const best = matches.reduce((a, b) => a.error <= b.error ? a : b);
  bySize.forEach((point, i) => { point.target = best.gaps[i]; });

  // Rotate the dashed outline to minimize the squared shifts of the three
  // vertices. The rotation has no effect on gap sizes or the match above.
  let shift = 0;
  for (const point of points) {
    point.ideal = point.hue + shift;
    shift += point.target - point.gap;
  }
  const rotation = points.reduce((sum, p) => sum + p.hue - p.ideal, 0) / 3;
  for (const point of points) point.ideal = (point.ideal + rotation + 360) % 360;
  return { best, matches, points: points.sort((a, b) => a.index - b.index) };
}

const degrees = (n) => n.toFixed(1) + "°";
const gapError = (n) => n > 0 && n < 0.05 ? "<0.1°" : degrees(n);

function describeHarmony(points, names) {
  const pair = points.find((p) => p.target === 60);
  if (pair) {
    const opposite = points[pair.next].next;
    return `${names[pair.index]} and ${names[pair.next]} sit ${degrees(pair.gap)} apart. The pattern puts them 60° apart, opposite ${names[opposite]}.`;
  }
  const outside = points.find((p) => p.target === 300);
  if (outside) return `The three hues span ${degrees(360 - outside.gap)}. This pattern places them 30° apart along a 60° arc.`;
  const gaps = points.map((p) => p.gap);
  if (gaps.every((gap) => Math.abs(gap - 120) < 0.05)) {
    return "All three hue gaps round to 120°. The accent triangle lines up with the dashed triad.";
  }
  return `A triad has three equal gaps of 120°. Your gaps range from ${degrees(Math.min(...gaps))} to ${degrees(Math.max(...gaps))}.`;
}

// Keep the swatch intact. Only the foreground adapts to contrast.
export function labelPair(fill, preferred) {
  const text = preferred && contrast(fill, preferred) >= normalText ? preferred : ink(fill);
  return { fill, text, contrast: contrast(fill, text) };
}
const chromatic = (color) => color.chroma >= 0.0001;
const hueLabel = (color) => chromatic(color) ? degrees(color.hue) : "—";
const percent = (value) => (value * 100).toFixed(1) + "%";

function renderMix(palette, colors) {
  const weights = Array.from(palette.querySelectorAll("[data-weight]"), (input) =>
    Math.max(0, Math.min(100, input.valueAsNumber || 0)));
  const mix = weightedMix(colors, weights);
  palette.querySelectorAll(".weight-strip i").forEach((segment, i) => {
    segment.style.width = mix ? mix.shares[i] * 100 + "%" : "0";
  });
  palette.querySelector("[data-mix]").textContent = mix
    ? `${percent(mix.lightness)} lightness · ${mix.chroma.toFixed(3)} chroma`
    : "Give at least one color a weight.";
}

function renderHarmony(palette, colors) {
  const rows = Array.from(palette.querySelectorAll("[data-accent]"));
  const accents = colors.slice(0, 3);
  const match = accents.every(chromatic) ? measureHarmony(accents.map((c) => c.hue)) : null;
  const names = rows.map((row) => row.querySelector("[data-preset-name]").textContent);
  const announce = (selector, value) => {
    const el = palette.querySelector(selector);
    if (el.textContent !== value) el.textContent = value;
  };
  announce("[data-match]", match?.best.name ?? "Neutral accent");
  announce("[data-description]", match ? describeHarmony(match.points, names) :
    "Gray has no hue. Choose three chromatic accents to compare hue gaps.");
  announce("[data-error]", match ? gapError(match.best.error) : "—");
  const gaps = palette.querySelector("[data-gaps]");
  gaps.hidden = !match;
  if (match) {
    gaps.textContent = "Accent gaps and targets · " + match.points.map((p) =>
      `${p.index + 1} → ${p.next + 1}  ${degrees(p.gap)} / ${p.target}°`).join(" · ");
  }
  palette.querySelectorAll("[data-pattern-error]").forEach((el, i) => {
    el.textContent = match ? gapError(match.matches[i].error) : "—";
  });

  // Use the same chroma for each actual and ideal point so only hue shifts.
  const outer = Math.max(0.22, ...colors.map((c) => c.chroma));
  const position = (color, hue = color.hue) => {
    const angle = hue * Math.PI / 180;
    const radius = 100 * color.chroma / outer;
    return [radius * Math.cos(angle), -radius * Math.sin(angle)];
  };
  const points = colors.map((c) => position(c));
  palette.querySelector("[data-actual-line]").setAttribute("points", match ? points.slice(0, 3).join(" ") : "");
  palette.querySelector("[data-target-line]").setAttribute("points", match ?
    match.points.map((p, i) => position(colors[i], p.ideal)).join(" ") : "");

  // Fan out overlapping labels and draw leaders back to the true positions.
  const labels = [];
  rows.forEach((row, i) => {
    const [x, y] = points[i];
    let dx = 0, dy = 0;
    for (let n = 0; n < 36; n++) {
      if (Math.hypot(x + dx, y + dy) <= 104 &&
        labels.every(([a, b]) => Math.hypot(x + dx - a, y + dy - b) >= 30)) break;
      const distance = 32 * (1 + Math.floor(n / 12));
      dx = distance * Math.cos(n * Math.PI / 6);
      dy = distance * Math.sin(n * Math.PI / 6);
    }
    labels.push([x + dx, y + dy]);
    const marker = palette.querySelector(`[data-point="${row.dataset.accent}"]`);
    marker.setAttribute("transform", `translate(${x + dx},${y + dy})`);
    marker.querySelector("line").setAttribute("x2", -dx);
    marker.querySelector("line").setAttribute("y2", -dy);
    row.querySelector("[data-angle]").textContent = hueLabel(colors[i]);
    row.querySelector("[data-chroma]").textContent = colors[i].chroma.toFixed(3);
    row.querySelector("[data-lightness]").textContent = percent(colors[i].lightness);
  });
  renderMix(palette, colors);
}

const families = Object.keys(collections[defaultCollection]);
const toRow = ([, name, light, dark]) => ({
  light: { name, values: light.split(" ") },
  dark: { name, values: dark.split(" ") },
});
const sets = Object.fromEntries(Object.entries(collections).map(([name, palette]) =>
  [name, Object.fromEntries(families.map((family) => [family, toRow(palette[family])]))]));

// Derive both themes together so a pin or lock preserves what was on screen.
function linkedPaper(set) {
  const derive = (theme) => {
    const base = (family) => set[family][theme].values[0];
    const values = harmonizePaper(base("paper"), base("green"), base("blue"), base("red"));
    return { name: set.paper[theme].name, values };
  };
  return { light: derive("light"), dark: derive("dark") };
}

export function mountPalette(palette, writeClipboard) {
  const root = document.documentElement;
  const find = (selector) => palette.querySelector(selector);
  const all = (selector) => Array.from(palette.querySelectorAll(selector));
  const rows = families.map((family) => ({
    family,
    lock: find(`[data-lock="${family}"]`),
    options: all(`[data-preset-group="${family}"] button`),
    labels: all(`[data-preset-name="${family}"]`),
    cells: all(`[data-family="${family}"] td`).map((cell) => ({
      cell,
      picker: cell.querySelector('input[type="color"]'),
      field: cell.querySelector(".swatch-hex"),
      chip: cell.querySelector("[data-token]"),
    })),
  }));
  const chips = all("[data-token]");
  const status = find(".palette-feedback");
  const reference = find("#reference");
  const editHint = find("[data-edit-hint]");
  const hexHint = editHint.textContent;
  const [live, comparison] = all(".palette-mini");
  const undo = find("[data-undo]");
  const history = [];
  const params = new URLSearchParams(location.search);
  const start = params.get("palette");
  const compare = params.get("compare");
  let current = Object.hasOwn(sets, start) ? sets[start] : sets[defaultCollection];
  if (Object.hasOwn(sets, compare)) reference.value = compare;
  const paperModes = all("[data-paper-mode]");
  const paperHint = find("[data-paper-hint]");
  const harmonizedHint = paperHint.textContent;
  let harmonized = params.get("paper") !== "manual";
  let locks = new Map();
  let preview;
  let pinned;
  let theme = root.dataset.theme;
  let format = "hex";
  let colors;
  let feedbackTimer;

  function feedback(message) {
    window.clearTimeout(feedbackTimer);
    status.textContent = message;
    feedbackTimer = window.setTimeout(() => { status.textContent = ""; }, 2400);
  }

  function remember() {
    history.push({ current, locks, harmonized });
    if (history.length > 50) history.shift();
  }

  function restore() {
    ({ current, locks, harmonized } = history.pop());
  }

  function applySet(next) {
    remember();
    current = Object.fromEntries(families.map((key) => [key, locks.has(key) ? current[key] : next[key]]));
    refresh();
  }

  const labelRows = all("[data-label-pair]");
  function showContrast(pairs) {
    const reading = (pair) => pair.contrast.toFixed(2) + "∶1";
    const swatch = (cell, pair) => {
      cell.style.background = pair.fill;
      cell.style.color = pair.text;
      cell.querySelector("small").textContent = pair.fill;
    };
    for (const row of labelRows) {
      const [rest, hover] = pairs[row.dataset.labelPair];
      swatch(row.cells[0], rest);
      row.cells[1].textContent = rest.text;
      row.cells[2].textContent = reading(rest);
      if (hover) {
        swatch(row.cells[3], hover);
        row.cells[3].querySelector("span").textContent = reading(hover);
      }
    }
  }

  function paint(target, set) {
    const [canvas, recessed, surface, text] = set.paper[theme].values;
    const pairs = {
      surface: [labelPair(surface, text), labelPair(canvas, text)],
      recessed: [labelPair(recessed, text)],
    };
    const put = (key, value) => target.style.setProperty(key, value);
    const [green, greenBright] = set.green[theme].values;
    put("--brand-green", brandGreen(green, theme, greenBright));
    for (const { family, cells } of rows) {
      const values = set[family][theme].values;
      cells.forEach(({ chip }, i) => put(chip.dataset.token, values[i]));
      if (family === "paper") continue;
      const token = cells[0].chip.dataset.token;
      const rest = labelPair(values[0]);
      const bright = labelPair(values[1]);
      const badge = labelPair(values[2], text);
      pairs[family] = [rest, bright];
      pairs[family + "-soft"] = [badge];
      put(token + "-ink", rest.text);
      put(token + "-hover-ink", bright.text);
      put(token + "-icon-ink", bright.text);
      put(token + "-soft-ink", badge.text);
      put(token + "-tint-ink", labelPair(values[3], text).text);
    }
    // Links keep the blue underline even when the blue itself is too light for text.
    const [blue, blueBright] = set.blue[theme].values;
    const linkText = ({ fill, text }) =>
      [blue, blueBright].find((color) => contrast(color, fill) >= normalText) ?? text;
    put("--link-ink", linkText(pairs.surface[1]));
    put("--surface-link-ink", linkText(pairs.surface[0]));
    put("--on-surface", pairs.surface[0].text);
    put("--on-canvas", pairs.surface[1].text);
    put("--on-recessed", pairs.recessed[0].text);
    if (target === root) showContrast(pairs);
  }

  function refresh() {
    // Keep the editable row intact so Manual always recovers its three colors.
    preview = harmonized ? { ...current, paper: locks.get("paper") ?? linkedPaper(current) } : current;
    paint(root, preview);
    paint(live, preview);
    paint(comparison, reference.value === "pinned" ? pinned : sets[reference.value]);
    const [canvas, recessed, surface, text] = preview.paper[theme].values;
    const readings = Object.entries({ canvas, recessed, surface })
      .map(([label, bg]) => ({ label, value: contrast(text, bg) }));
    const failing = readings.filter(({ value }) => value < normalText).map(({ label }) => label);
    const minimum = Math.min(...readings.map(({ value }) => value));
    find("[data-paper-contrast]").textContent = minimum.toFixed(2) + "∶1";
    for (const button of paperModes) {
      button.disabled = locks.has("paper");
      const mode = harmonized ? "harmonized" : "manual";
      button.setAttribute("aria-pressed", String(button.dataset.paperMode === mode));
    }
    paperHint.textContent = locks.has("paper") ? "Unlock Paper & Ink to change these colors." :
      harmonized ? harmonizedHint : "Edit each swatch independently. Harmonized derives Recessed, Surface and Text from Canvas and the accents.";
    const alert = find(".palette-alert");
    palette.toggleAttribute("data-low-contrast", failing.length > 0);
    alert.hidden = !failing.length;
    alert.textContent = failing.length ? `Text contrast falls below 4.5∶1 on ${failing.join(", ")}. Adjust Paper & Ink or undo.` : "";
    document.querySelector('meta[name="theme-color"]').content = canvas;
    const active = Object.keys(sets).find((name) => families.every((family) =>
      sets[name][family][theme].values.join() === current[family][theme].values.join())) ?? "Custom";
    find("[data-active]").textContent = `${active} · ${theme === "light" ? "Light" : "Dark"}`;
    find("[data-live-name]").textContent = harmonized ? active + " · Harmonized" : active;
    undo.disabled = !history.length;
    all("[data-collection]").forEach((button) => {
      button.setAttribute("aria-pressed", String(active === button.dataset.collection));
      button.disabled = locks.size === rows.length;
    });
    colors = families.map((family) => oklch(current[family][theme].values[0]));
    rows.forEach(({ family, lock, labels, options, cells }) => {
      const locked = locks.has(family);
      const { name, values } = preview[family][theme];
      lock.setAttribute("aria-pressed", String(locked));
      lock.title = (locked ? "Unlock " : "Lock ") + name + " in both themes";
      labels.forEach((label) => { label.textContent = name; });
      // Lime Leaf has two dark scales. Match the saved row before checking
      // the preview, where harmonization can change the paper colors.
      const saved = current[family][theme].values.join(" ");
      const selected = options.find((option) => option.textContent.trim() === name && option.dataset[theme] === saved)
        ?? options.find((option) => option.dataset[theme] === values.join(" "));
      options.forEach((option) => {
        option.disabled = locked;
        option.setAttribute("aria-pressed", String(option === selected));
      });
      cells.forEach(({ cell, picker, field }, i) => {
        const hex = values[i];
        cell.style.color = ink(hex);
        field.disabled = picker.disabled = locked || (harmonized && family === "paper" && i > 0);
        if (field !== document.activeElement) field.value = hex;
        if (picker.value !== hex) picker.value = hex;
      });
      const token = cells[0].chip.dataset.token;
      palette.style.setProperty(token + "-label", ink(values[0]));
    });
    for (const chip of chips) {
      const token = chip.dataset.token;
      const hex = root.style.getPropertyValue(token);
      const value = format === "hex" ? hex : token;
      chip.querySelector("[data-value]").textContent = value;
      chip.setAttribute("aria-label", `Copy ${value} (${format === "hex" ? token : hex})`);
      chip.title = `Copy ${value}`;
    }
    all("[data-measure]").forEach((measurement) => {
      const hex = root.style.getPropertyValue(measurement.dataset.measure);
      const reading = (bg) => contrast(hex, bg).toFixed(2) + "∶1";
      measurement.querySelector("[data-hue]").textContent = hueLabel(oklch(hex));
      measurement.querySelector("[data-canvas]").textContent = reading(canvas);
      measurement.querySelector("[data-surface]").textContent = reading(surface);
    });
    renderHarmony(palette, colors);
  }

  // Rows are replaced rather than mutated so pinned views and undo snapshots
  // never drift. A picker drag or a single text edit counts as one change.
  rows.forEach(({ family, lock, options, cells }) => {
    lock.addEventListener("click", () => {
      remember();
      locks = new Map(locks);
      if (locks.has(family)) locks.delete(family);
      else locks.set(family, preview[family]);
      refresh();
    });
    options.forEach((button) => button.addEventListener("click", () => {
      remember();
      current = { ...current, [family]: toRow([null, button.textContent.trim(), button.dataset.light, button.dataset.dark]) };
      refresh();
    }));
    cells.forEach(({ picker, field }, i) => {
      let editing = false;
      const edit = (hex) => {
        const row = current[family];
        if (row[theme].values[i] === hex || locks.has(family)) return;
        if (!editing) remember();
        editing = true;
        const values = i === 0 && family !== "paper" ? accentScale(hex, theme) : [...row[theme].values];
        values[i] = hex;
        const name = "Custom " + family;
        current = { ...current, [family]: { ...row, [theme]: { name, values } } };
        refresh();
      };
      picker.addEventListener("input", () => edit(picker.value));
      picker.addEventListener("change", () => { editing = false; });
      picker.addEventListener("blur", () => { editing = false; });
      field.addEventListener("focus", () => field.select());
      field.addEventListener("input", () => {
        const hex = parseHex(field.value);
        if (hex && field.value.trim().replace(/^#/, "").length === 6) edit(hex);
        field.setAttribute("aria-invalid", String(!hex));
      });
      field.addEventListener("blur", () => {
        const hex = parseHex(field.value);
        if (hex) edit(hex);
        else feedback("Enter a three- or six-digit hex color, such as #0e789c.");
        editing = false;
        field.removeAttribute("aria-invalid");
        field.value = current[family][theme].values[i];
      });
      field.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          if (editing) restore();
          field.value = current[family][theme].values[i];
          refresh();
          field.blur();
        }
        if (event.key === "Enter") field.blur();
      });
    });
  });

  all("[data-collection]").forEach((button) => button.addEventListener("click", () => {
    applySet(sets[button.dataset.collection]);
  }));
  paperModes.forEach((button) => button.addEventListener("click", () => {
    const next = button.dataset.paperMode === "harmonized";
    if (next === harmonized) return;
    remember();
    harmonized = next;
    refresh();
  }));
  undo.addEventListener("click", () => {
    restore();
    refresh();
  });
  find("[data-reset]").addEventListener("click", () => {
    remember();
    locks = new Map();
    harmonized = true;
    current = sets[defaultCollection];
    refresh();
  });
  reference.addEventListener("change", refresh);
  const table = find("#table-specimens");
  const layouts = all("[data-bench-layout]");
  function selectLayout(button) {
    table.dataset.layout = button.dataset.benchLayout;
    layouts.forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
  }
  const requestedLayout = layouts.find((button) => button.dataset.benchLayout === params.get("layout"));
  if (requestedLayout) selectLayout(requestedLayout);
  layouts.forEach((button) => button.addEventListener("click", () => {
    selectLayout(button);
    const url = new URL(location.href);
    url.searchParams.set("layout", table.dataset.layout);
    window.history.replaceState(window.history.state, "", url);
  }));
  find("[data-pin]").addEventListener("click", () => {
    pinned = preview;
    reference.querySelector('[value="pinned"]').hidden = false;
    reference.value = "pinned";
    refresh();
    feedback("Pinned both themes for this visit.");
  });
  all("[data-weight]").forEach((input) => {
    input.addEventListener("input", () => renderMix(palette, colors));
    input.addEventListener("blur", () => {
      input.value = Math.round(Math.max(0, Math.min(100, input.valueAsNumber || 0)));
      renderMix(palette, colors);
    });
  });
  const formats = all("[data-format]");
  formats.forEach((btn) => btn.addEventListener("click", () => {
    format = btn.dataset.format;
    palette.dataset.format = format;
    editHint.textContent = format === "hex" ? hexHint : "Select a swatch to copy its variable. Switch to Hex to edit colors.";
    formats.forEach((option) => option.setAttribute("aria-pressed", String(option === btn)));
    refresh();
  }));
  const copyColor = async (text, message) => {
    feedback(await writeClipboard(text) ? message : "Unable to copy. Check clipboard access.");
  };
  chips.forEach((chip) => chip.addEventListener("click", () => {
    const value = chip.querySelector("[data-value]").textContent;
    copyColor(value, `Copied ${value}`);
  }));
  find("[data-palette-copy]").addEventListener("click", () => {
    const rules = chips.map(({ dataset: { token } }) => `  ${token}: ${root.style.getPropertyValue(token)};`);
    for (const { family, cells } of rows) {
      if (family === "paper") continue;
      const token = cells[0].chip.dataset.token;
      rules.push(`  ${token}-hover: var(${token}-bright);`, `  ${token}-icon: var(${token}-bright);`);
    }
    copyColor(`:root {\n${rules.join("\n")}\n}`, `Copied ${rules.length} CSS variables`);
  });
  refresh();
  return (activeTheme) => {
    theme = activeTheme;
    refresh();
  };
}
