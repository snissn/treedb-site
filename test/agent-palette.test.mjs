import assert from "node:assert/strict";
import test from "node:test";
import { contrast } from "../public/palette-colors.js";
import { presets, lightPresets, readings, restoreDraft, roles, sunrise, variables, cssText } from "../public/agent-palette/theme.js";

test("the three agent presets have readable foregrounds on each surface", () => {
  assert.deepEqual(Object.keys(presets), ["midnight", "cyber", "overdrive"]);
  assert.deepEqual(Object.keys(roles).map(key => presets.cyber[key]),
    ["#72ff48", "#3bc5ff", "#ff735e", "#070d12", "#0d1922", "#e5f0fb"]);
  assert.deepEqual(Object.keys(lightPresets), Object.keys(presets));
  for (const preset of [...Object.values(presets), ...Object.values(lightPresets)]) {
    const pairs = readings(preset);
    assert.equal(pairs.length, 9);
    assert.ok(pairs.every(pair => pair.pass && pair.ratio >= 4.5), preset.name);
    assert.ok(contrast(preset.primary, variables(preset)["--accent-ink"]) >= 4.5);
  }
  const failed = readings({ ...presets.cyber, text: presets.cyber.canvas }).filter(pair => !pair.pass);
  assert.deepEqual(failed.map(pair => pair.foreground), ["text", "text"]);
  assert.equal(failed[0].ratio, 1);
});

test("light palettes distinguish lime fill, button label and primary text", () => {
  const light = lightPresets.cyber;
  const css = variables(light);
  assert.equal(light.primary, presets.cyber.primary);
  assert.equal(css["--accent"], light.primary);
  assert.equal(css["--brand-green"], css["--accent-text"]);
  assert.ok(contrast(light.primary, light.surface) < 2);
  assert.ok(contrast(css["--accent-text"], light.surface) >= 4.5);
  assert.equal(variables(presets.cyber)["--accent-text"], presets.cyber.primary);
  const modified = restoreDraft(light, { primary: "#ee0099", mode: "dark" });
  assert.equal(modified.mode, "light");
  assert.notEqual(variables(modified)["--accent-text"], css["--accent-text"]);
  assert.equal(readings(modified).find(p => p.foreground === "primary" && p.background === "canvas").ratio,
    contrast(variables(modified)["--accent-text"], modified.canvas));
  assert.equal(readings({ ...light, alert: light.surface }).filter(p => !p.pass).length, 2);
});

test("restoring a draft validates each field and never changes the original presets", () => {
  const original = { ...presets.cyber };
  const draft = restoreDraft(presets.cyber, {
    name: "Corrupt", brand: "#ffffff", primary: "AbC", secondary: "var(--x)", text: 99,
    glow: 101, border: 1.5, shadow: 0,
  });
  assert.deepEqual(draft, { ...original, primary: "#aabbcc", shadow: 0 });
  assert.deepEqual(presets.cyber, original);
  assert.deepEqual(restoreDraft(presets.midnight, null), presets.midnight);
  assert.notEqual(sunrise("light").canvas, sunrise("dark").canvas);
  assert.equal(sunrise("dark").name, "Sunrise Mix");
});

test("type choices only restore approved family stacks and keep the reference fixed", () => {
  const defaults = variables(presets.cyber);
  assert.match(defaults["--font-display"], /^"Space Grotesk", "Source Sans Pro", system-ui, sans-serif$/);
  assert.match(defaults["--font-body"], /^"Source Sans Pro", system-ui, sans-serif$/);
  assert.match(defaults["--font-code"], /^"IBM Plex Mono", .*monospace$/);
  assert.equal(variables(sunrise("light"))["--font-display"], defaults["--font-body"]);
  for (const type of ["geometric", "source", "system"]) {
    const draft = restoreDraft(lightPresets.cyber, { type });
    assert.equal(draft.type, type);
    assert.match(cssText(draft), /--font-body: .*sans-serif;/);
    assert.match(cssText(draft), /--font-code: .*monospace;/);
  }
  for (const type of [null, "bad", "__proto__", "constructor", ["system"], "x; background:url(evil)"]) {
    const draft = restoreDraft(presets.cyber, { type, primary: "#def" });
    assert.equal(draft.type, "geometric");
    assert.equal(draft.primary, "#ddeeff");
  }
});

test("exported CSS uses the same tokens as the live preview", () => {
  const theme = restoreDraft(presets.cyber, { primary: "#000", glow: 18, border: 0, shadow: 100 });
  const output = cssText(theme);
  assert.match(output, /^:root \{\n/);
  for (const [property, value] of Object.entries(variables(theme))) {
    assert.ok(output.includes(property + ": " + value + ";"), property);
  }
  assert.equal(variables(theme)["--accent-ink"], "#ffffff");
  assert.match(output, /--glow: 0\.18;/);
  assert.match(output, /--border-contrast: 0%;/);
  assert.match(output, /--shadow-depth: 100%;/);
});
