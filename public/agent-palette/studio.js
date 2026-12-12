import { contrast, ink, parseHex } from "../palette-colors.js";
import { accentText, cssText, effects, lightPresets, presets, readings, restoreDraft, roles, sunrise, typefaces, variables } from "./theme.js";

const one = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const storageKey = "treedb.ai.palette.v1";
const keys = Object.keys(presets);
const comparison = one("#comparison");
const fallback = one("#copy-fallback");
const message = one("#message");
let timeout;

function notify(text) {
  clearTimeout(timeout);
  const owner = comparison.open ? comparison : document.body;
  if (message.parentNode !== owner) owner.append(message);
  message.textContent = text;
  timeout = setTimeout(() => { message.textContent = ""; }, 2400);
}

function openDialog(dialog, button) {
  // WebKit pointer clicks can leave focus on the body. Give the native dialog a return target.
  button.focus({ preventScroll: true });
  dialog.showModal();
}

let copyVersion = 0;
async function copy(button, text, label) {
  const version = ++copyVersion;
  const focus = document.activeElement;
  try {
    await navigator.clipboard.writeText(text);
    if (version === copyVersion) notify(label + " copied");
  } catch {
    // Permission prompts can outlive the view or a newer copy request.
    if (version !== copyVersion || document.activeElement !== focus || !button.getClientRects().length || fallback.open) return;
    const field = fallback.querySelector("textarea");
    field.value = text;
    openDialog(fallback, button);
    field.focus({ preventScroll: true });
    field.select();
  }
}

let saved;
try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch { /* Keep editing in memory. */ }
let active = typeof saved?.active === "string" && Object.hasOwn(presets, saved.active) ? saved.active : "cyber";
function workspace(defaults, stored) {
  return {
    defaults,
    drafts: Object.fromEntries(keys.map(key => [key, restoreDraft(defaults[key], stored?.[key])])),
    undo: Object.fromEntries(keys.map(key => [key, []])),
  };
}
const modes = {
  dark: workspace(presets, saved?.drafts),
  light: workspace(lightPresets, saved?.lightDrafts),
};
let mode = saved?.mode === "light" ? "light" : "dark";
let { drafts, undo, defaults } = modes[mode];
let last = { ...drafts[active] };
const fields = [...Object.keys(roles), ...Object.keys(effects), "type"];
const changed = (a, b) => fields.some(key => a[key] !== b[key]);

function remember() {
  last = { ...drafts[active] };
  const state = { mode, active, drafts: modes.dark.drafts, lightDrafts: modes.light.drafts };
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { notify("Storage unavailable. Edits last until reload."); }
}

// A color-picker drag or one hex edit is one undo step.
function commit() {
  if (!changed(last, drafts[active])) return;
  const history = undo[active];
  history.push(last);
  if (history.length > 50) history.shift();
  remember();
  updateHistory();
}

function updateHistory() {
  one("#undo").hidden = !undo[active].length;
  one(".modified").hidden = !changed(defaults[active], drafts[active]);
}

// Round down so a failing value just under 4.5 never displays as 4.50.
const ratioLabel = value => (Math.floor(value * 100) / 100).toFixed(2) + ":1";

function showReadings(theme) {
  const pairs = readings(theme);
  const minimum = Math.min(...pairs.map(pair => pair.ratio));
  const failures = pairs.filter(pair => !pair.pass);
  const control = one("#contrast");
  control.dataset.pass = String(failures.length === 0);
  const summary = failures.length ? "Low contrast" : "Min contrast";
  const label = control.querySelector("span");
  const nextLabel = summary + " · " + ratioLabel(minimum);
  if (label.textContent !== nextLabel) label.textContent = nextLabel;
  control.title = "Inspect text and button contrast";
  one("#primary-text").textContent = accentText(theme).toUpperCase();
  one("#button-ink").textContent = ink(theme.primary).toUpperCase();
  for (const { foreground, background, ratio, pass } of pairs) {
    const cell = one('[data-ratio="' + foreground + '-' + background + '"]');
    cell.textContent = ratioLabel(ratio) + " · " + (pass ? "Pass" : "Low");
    cell.dataset.pass = String(pass);
  }
}

function paint() {
  const theme = drafts[active];
  const root = document.documentElement;
  for (const [name, value] of Object.entries(variables(theme))) root.style.setProperty(name, value);
  // Keep the editor usable when a preview color is intentionally illegible.
  const light = mode === "light";
  const color = accentText(theme);
  const accent = contrast(color, light ? "#e2eff6" : "#1a2732") >= 4.5 ? color : accentText(defaults.cyber);
  root.style.setProperty("--control", accent);
  root.style.setProperty("--control-fill", light ? defaults.cyber.primary : accent);
  root.style.setProperty("--control-ink", light ? "#0c1923" : ink(accent));
  for (const select of all("[data-typeface]")) select.value = theme.type;
  for (const note of all("[data-pairing]")) {
    const text = typefaces[theme.type].notes;
    if (text !== note.textContent) note.textContent = text;
  }
  for (const cell of all(".swatch")) {
    const hex = theme[cell.dataset.role];
    const chip = cell.querySelector(".chip");
    chip.style.backgroundColor = hex;
    chip.style.color = ink(hex);
    const picker = chip.querySelector("input");
    if (picker.value !== hex) picker.value = hex;
    const input = cell.querySelector('[type="text"]');
    if (input !== document.activeElement) input.value = hex.toUpperCase();
  }
  for (const key of Object.keys(effects)) {
    const slider = document.getElementById(key);
    slider.value = String(theme[key]);
    slider.style.setProperty("--level", slider.value + "%");
    slider.setAttribute("aria-valuetext", slider.value + "%");
    slider.closest("label").querySelector("output").value = slider.value + "%";
  }
  showReadings(theme);
  updateHistory();
}

function selectPreset(key) {
  active = key;
  const name = drafts[key].name;
  for (const button of all("[data-preset]")) {
    button.setAttribute("aria-pressed", String(button.dataset.preset === active));
  }
  one("#ordinal").textContent = String(keys.indexOf(key) + 1).padStart(2, "0");
  const title = one("#preset-title");
  const highlight = document.createElement("span");
  highlight.textContent = name.split(" ").pop();
  title.replaceChildren(name.slice(0, name.length - highlight.textContent.length), highlight);
  paint();
}

function applyMode() {
  const light = mode === "light";
  document.documentElement.dataset.theme = mode;
  one('meta[name="theme-color"]').content = light ? "#f4f9fc" : "#080e14";
  one('link[rel="icon"]').href = "/favicon-" + mode + ".svg";
  const toggle = one("#switch-mode");
  toggle.title = "Switch to " + (light ? "dark" : "light") + " mode";
  toggle.setAttribute("aria-label", toggle.title);
  toggle.querySelector("span").textContent = light ? "Dark mode" : "Light mode";
  one("#reference-mode").value = mode;
}

one("#switch-mode").addEventListener("click", () => {
  commit();
  mode = mode === "light" ? "dark" : "light";
  ({ drafts, undo, defaults } = modes[mode]);
  applyMode();
  paint();
  remember();
});

for (const button of all("[data-preset]")) {
  button.addEventListener("click", () => {
    selectPreset(button.dataset.preset);
    remember();
  });
}

for (const cell of all(".swatch")) {
  const key = cell.dataset.role;
  const picker = cell.querySelector('[type="color"]');
  const hex = cell.querySelector('[type="text"]');
  const button = cell.querySelector("button");
  picker.addEventListener("input", () => {
    drafts[active][key] = picker.value;
    paint();
  });
  picker.addEventListener("change", commit);
  hex.addEventListener("focus", () => hex.select());
  hex.addEventListener("input", () => {
    const color = parseHex(hex.value);
    hex.setAttribute("aria-invalid", String(!color));
    if (color && hex.value.trim().replace(/^#/, "").length === 6) {
      drafts[active][key] = color;
      paint();
    }
  });
  function finishHex() {
    const color = parseHex(hex.value);
    if (!color) notify("Use three or six hex digits. Previous color restored.");
    drafts[active][key] = color ?? last[key];
    hex.value = drafts[active][key].toUpperCase();
    hex.removeAttribute("aria-invalid");
    paint();
    commit();
  }
  hex.addEventListener("blur", finishHex);
  hex.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== "Escape") return;
    event.preventDefault();
    if (event.key === "Escape") hex.value = last[key];
    finishHex();
    hex.select();
  });
  button.addEventListener("click", () => copy(button, drafts[active][key].toUpperCase(), roles[key]));
}

for (const key of Object.keys(effects)) {
  const slider = document.getElementById(key);
  slider.addEventListener("input", () => {
    drafts[active][key] = slider.valueAsNumber;
    paint();
  });
  slider.addEventListener("change", commit);
}

// Reloading with a text input still focused need not fire blur or change.
window.addEventListener("pagehide", () => {
  if (document.activeElement?.matches(".hex-row input")) document.activeElement.blur();
  commit();
});

one("#reset").addEventListener("click", () => {
  drafts[active] = { ...defaults[active] };
  commit();
  paint();
  notify(drafts[active].name + " " + mode + " reset");
});
one("#undo").addEventListener("click", () => {
  drafts[active] = undo[active].pop() ?? drafts[active];
  remember();
  paint();
  if (one("#undo").hidden) one("#contrast").focus();
  notify("Change undone");
});
one("#export").addEventListener("click", event => copy(event.currentTarget, cssText(drafts[active]), "CSS"));
one("#contrast").addEventListener("click", event => {
  const panel = one("#readings");
  panel.hidden = !panel.hidden;
  event.currentTarget.setAttribute("aria-expanded", String(!panel.hidden));
});

// Keep the content and the selected client identical on both sides.
function showExample(view) {
  for (const tab of all("[data-tab]")) tab.setAttribute("aria-pressed", String(tab.dataset.tab === view));
  for (const panel of all("[data-view]")) panel.hidden = panel.dataset.view !== view;
  for (const brand of all(".sample-brand")) brand.hidden = view === "components" || view === "type";
  for (const button of all("[data-connect]")) button.hidden = view === "setup";
}

function switchFrom(button, view) {
  showExample(view);
  const container = button.closest("[data-example]");
  container.querySelector('[data-view="' + view + '"] :is(input,select)').focus();
}

for (const tab of all("[data-tab]")) tab.addEventListener("click", () => showExample(tab.dataset.tab));
for (const button of all("[data-connect]")) button.addEventListener("click", () => switchFrom(button, "setup"));
for (const button of all("[data-show-search]")) button.addEventListener("click", () => switchFrom(button, "search"));
for (const button of all("[data-copy-path]")) button.addEventListener("click", () => copy(button, button.dataset.copyPath, "Source location"));
for (const select of all("[data-typeface]")) {
  select.addEventListener("change", () => {
    drafts[active].type = select.value;
    commit();
    paint();
    if (comparison.open) refreshComparison();
  });
}

function filterExamples(value) {
  const query = value.trim().toLowerCase();
  for (const panel of all('[data-view="search"]')) {
    panel.querySelector("input").value = value;
    const results = panel.querySelectorAll("li");
    let count = 0;
    for (const result of results) {
      result.hidden = !result.textContent.toLowerCase().includes(query);
      if (!result.hidden) count++;
    }
    const summary = panel.querySelector("[data-result-count]");
    summary.textContent = count ? count + " of " + results.length + " example files" : "No matches. Clear the filter to see all files.";
    summary.dataset.empty = String(count === 0);
  }
}
for (const input of all('input[type="search"]')) input.addEventListener("input", () => filterExamples(input.value));
for (const select of all(".client select")) {
  select.addEventListener("change", () => {
    for (const other of all(".client select")) other.value = select.value;
    for (const code of all("[data-client]")) code.hidden = code.dataset.client !== select.value;
  });
}
for (const button of all("[data-copy-commands]")) {
  button.addEventListener("click", () => {
    const code = button.parentElement.querySelector("code:not([hidden])");
    const lines = Array.from(code.querySelectorAll(".command"), line => line.textContent.replace(/^\$\s*/, ""));
    copy(button, lines.length ? lines.join("\n") : code.textContent, "Commands");
  });
}

function refreshComparison() {
  const original = sunrise(one("#reference-mode").value);
  for (const side of all("[data-compare]")) {
    const isReference = side.dataset.compare === "reference";
    const theme = isReference ? original : drafts[active];
    side.style.colorScheme = theme.mode ?? "dark";
    for (const [name, value] of Object.entries(variables(theme))) side.style.setProperty(name, value);
    side.querySelector("h3").textContent = theme.name;
    for (const color of side.querySelectorAll("[data-color]")) {
      color.style.backgroundColor = theme[color.dataset.color];
      color.title = roles[color.dataset.color] + " " + theme[color.dataset.color].toUpperCase();
    }
  }
  comparison.dataset.mode = one("#reference-mode").value;
}

one("#compare").addEventListener("click", event => {
  copyVersion++; // Discard pending requests even when reopening the same comparison.
  refreshComparison();
  openDialog(comparison, event.currentTarget);
});
one("#reference-mode").addEventListener("change", refreshComparison);
applyMode();
selectPreset(active);
filterExamples(one('[type="search"]').value);
