// The editor has its own presets. Sunrise Mix stays read-only and comes from
// the same collection as the database studio, including its derived colors.
import { brandGreen, collections, contrast, defaultCollection, ink, normalText, parseHex } from "../palette-colors.js";

export const roles = {
  primary: "Primary",
  secondary: "Secondary",
  alert: "Alert",
  canvas: "Canvas",
  surface: "Surface",
  text: "Text",
};
export const effects = { glow: "Glow intensity", border: "Border contrast", shadow: "Shadow depth" };

const system = 'system-ui, sans-serif';
const source = '"Source Sans Pro", ' + system;
const mono = 'ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace';
export const typefaces = {
  geometric: {
    name: "Space Grotesk", display: '"Space Grotesk", ' + source,
    body: source, code: '"IBM Plex Mono", ' + mono, notes: "Source Sans Pro body · IBM Plex Mono code",
  },
  source: { name: "Source Sans Pro", display: source, body: source, code: mono, notes: "Source Sans Pro body · System mono code" },
  system: { name: "System", display: system, body: system, code: mono, notes: "System sans body · System mono code" },
};

export const presets = {
  midnight: {
    name: "Midnight", icon: "moon", type: "geometric",
    primary: "#8adfa6", secondary: "#89baff", alert: "#f0a191",
    canvas: "#0b1121", surface: "#141e32", text: "#e1e8f6",
    glow: 15, border: 15, shadow: 24,
  },
  cyber: {
    name: "Cyber Neon", icon: "bolt", type: "geometric",
    primary: "#72ff48", secondary: "#3bc5ff", alert: "#ff735e",
    canvas: "#070d12", surface: "#0d1922", text: "#e5f0fb",
    glow: 65, border: 24, shadow: 45,
  },
  overdrive: {
    name: "Overdrive", icon: "flame", type: "geometric",
    primary: "#adff00", secondary: "#00f0ff", alert: "#ff5380",
    canvas: "#080619", surface: "#18122f", text: "#f4efff",
    glow: 100, border: 52, shadow: 82,
  },
};

export const lightPresets = {
  midnight: {
    ...presets.midnight, mode: "light",
    canvas: "#eff3fa", surface: "#fafcff", text: "#122038",
    secondary: "#325ba6", alert: "#a33c37",
    glow: 6, border: 19, shadow: 10,
  },
  cyber: {
    ...presets.cyber, mode: "light",
    canvas: "#f4f9fc", surface: "#ffffff", text: "#0c1923",
    secondary: "#006a99", alert: "#b43528",
    glow: 28, border: 22, shadow: 14,
  },
  overdrive: {
    ...presets.overdrive, mode: "light",
    canvas: "#f7f4ff", surface: "#ffffff", text: "#17132c",
    secondary: "#00657e", alert: "#bc1251",
    glow: 55, border: 38, shadow: 23,
  },
};

export function sunrise(mode) {
  const palette = collections[defaultCollection];
  const step = mode === "light" ? 2 : 3;
  const [canvas, , surface, text] = palette.paper[step].split(" ");
  const [primary, bright] = palette.green[step].split(" ");
  return {
    name: defaultCollection, mode, canvas, surface, text, primary, type: "source",
    secondary: palette.blue[step].split(" ")[0], alert: palette.red[step].split(" ")[0],
    brand: brandGreen(primary, mode, bright), glow: 0, border: 30, shadow: 0,
  };
}

// Restore only the editable values, never CSS or markup from local storage.
export function restoreDraft(preset, draft) {
  const result = { ...preset };
  if (typeof draft?.type === "string" && Object.hasOwn(typefaces, draft.type)) result.type = draft.type;
  for (const key of Object.keys(roles)) {
    if (typeof draft?.[key] === "string") result[key] = parseHex(draft[key]) ?? preset[key];
  }
  for (const key of Object.keys(effects)) {
    const value = draft?.[key];
    if (Number.isInteger(value) && value >= 0 && value <= 100) result[key] = value;
  }
  return result;
}

// Use the neon swatch for fills. On ice, mix its hue into deep blue-green
// ink for lettering. Keep dark swatches and the read-only reference intact.
export function accentText({ mode, primary, brand }) {
  if (mode !== "light" || brand || contrast(primary, "#ffffff") >= normalText) return primary;
  return "#" + primary.slice(1).match(/../g).map((byte, i) => {
    const channel = parseInt(byte, 16) * .37 + [0, 32, 40][i] * .63;
    return Math.round(channel).toString(16).padStart(2, "0");
  }).join("");
}

export function readings(theme) {
  const colors = { ...theme, primary: accentText(theme), label: ink(theme.primary), fill: theme.primary };
  const pair = (foreground, background) => {
    const ratio = contrast(colors[foreground], colors[background]);
    return { foreground, background, ratio, pass: ratio >= normalText };
  };
  return [
    ...["canvas", "surface"].flatMap(bg => ["text", "primary", "secondary", "alert"].map(fg => pair(fg, bg))),
    pair("label", "fill"),
  ];
}

export function variables(theme) {
  const primaryText = accentText(theme);
  const fonts = typefaces[theme.type] ?? typefaces.geometric;
  return {
    "--bg": theme.canvas, "--surface": theme.surface, "--text": theme.text,
    "--brand-green": theme.brand ?? primaryText, "--accent-text": primaryText,
    "--accent": theme.primary, "--accent-ink": ink(theme.primary),
    "--accent-secondary": theme.secondary, "--accent-red": theme.alert,
    "--glow": String(theme.glow / 100), "--border-contrast": theme.border + "%",
    "--shadow-depth": theme.shadow + "%",
    "--font-display": fonts.display, "--font-body": fonts.body, "--font-code": fonts.code,
  };
}

export function cssText(theme) {
  const lines = Object.entries(variables(theme)).map(([key, value]) => '  ' + key + ': ' + value + ';');
  return ':root {\n' + lines.join('\n') + '\n}';
}
