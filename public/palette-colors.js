// Build the palette as ordinary sRGB hex values so CSS, copy and contrast agree.
// Convert polar OKLab to linear sRGB. Reduce chroma at fixed lightness and hue
// for out-of-gamut colors instead of clipping channels and shifting the hue.
function swatch(hue, lightness, chroma) {
  const angle = hue * Math.PI / 180;
  for (let c = chroma; c >= 0; c = Math.max(0, c - 0.001)) {
    const a = c * Math.cos(angle);
    const b = c * Math.sin(angle);
    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
    ];
    if (rgb.every((v) => v >= 0 && v <= 1)) {
      return "#" + rgb.map((v) => {
        const srgb = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
        return Math.round(srgb * 255).toString(16).padStart(2, "0");
      }).join("");
    }
    if (c === 0) throw new RangeError("Invalid OKLCH lightness");
  }
}

// CSS conic gradients advance clockwise. OKLCH hue increases counterclockwise
// from the right edge of the wheel. Keep all stops at the same lightness.
export const wheelStops = Array.from({ length: 25 }, (_, i) => swatch(360 - i * 15, 0.74, 0.18)).join(", ");

// Pacific Teal #0e789c and #36b9e0 have OKLCH hues of 228.55° and 222.62°.
// Reuse the same hue offset for each pair of light and dark scales.
function variation(id, name, offset, light, dark) {
  const scale = (hue, stops) => stops.map(([l, c]) => swatch(hue + offset, l, c)).join(" ");
  return [id, name, scale(228.55, light), scale(222.62, dark)];
}

function accent(id, name, offset, lightness, chroma) {
  return variation(id, name, offset,
    [[lightness, chroma], [lightness + 0.08, chroma], [0.91, 0.06], [0.97, 0.023]],
    [[0.76, chroma], [0.84, chroma], [0.28, 0.045], [0.23, 0.026]]);
}

const channels = (hex) => hex.slice(1).match(/../g).map((pair) => parseInt(pair, 16));

const brightStep = 0.08;

export function brandGreen(hex, theme = "light", bright) {
  // Start from the actual Bright swatch so a manual edit also moves the mark.
  if (theme === "dark") {
    const { hue, lightness, chroma } = oklch(bright ?? accentScale(hex, theme)[1]);
    return swatch(hue, Math.min(1, lightness + brightStep), chroma);
  }
  // Hold HSL hue and saturation fixed as lightness drops to 70% of its base.
  // In sRGB byte units, HSL chroma is proportional to min(L, 255 − L).
  const rgb = channels(hex);
  const lightness = (Math.max(...rgb) + Math.min(...rgb)) / 2;
  const darker = lightness * 0.7;
  const span = (l) => Math.min(l, 255 - l);
  const scale = span(lightness) ? span(darker) / span(lightness) : 0;
  // Truncate to bytes so Lime Leaf's 49.7, 149.1, 29.4 becomes #31951d.
  return "#" + rgb.map((v) => {
    const channel = darker + (v - lightness) * scale;
    return Math.floor(channel + 1e-9).toString(16).padStart(2, "0");
  }).join("");
}

function linearRGB(hex) {
  return channels(hex).map((channel) => {
    const v = channel / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
}

export function luminance(hex) {
  const [r, g, b] = linearRGB(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const normalText = 4.5;
export function contrast(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function ink(hex) {
  const y = luminance(hex);
  return (y + 0.05) / 0.05 >= 1.05 / (y + 0.05) ? "#000000" : "#ffffff";
}

function oklab(hex) {
  const [r, g, b] = linearRGB(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { lightness, a, b: bAxis };
}

export function oklch(hex) {
  const { lightness, a, b } = oklab(hex);
  return { lightness, chroma: Math.hypot(a, b), hue: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360 };
}

// A low-chroma interpretation of the palette. In the OKLab a/b plane,
// negating a vector gives its complement and gray contributes no hue.
export function harmonizePaper(canvas, green, blue, red) {
  const [paper, leaf, ocean, flower] = [canvas, green, blue, red].map(oklab);
  const fallback = ink(canvas);
  const dark = fallback === "#ffffff";
  const sand = (k) => 0.25 * paper[k] + 0.1 * (leaf[k] + flower[k] - ocean[k]);
  const mist = (k) => dark
    ? paper[k] + 0.02 * leaf[k] + 0.06 * ocean[k]
    : 0.25 * paper[k] + 0.02 * (leaf[k] + ocean[k]);
  const tint = (axis, lightness, limit) => {
    const a = axis("a");
    const b = axis("b");
    const hue = Math.atan2(b, a) * 180 / Math.PI;
    const chroma = Math.min(limit, Math.hypot(a, b));
    return swatch(hue, lightness, chroma);
  };
  const oceanInk = tint((k) => 0.12 * ocean[k], dark ? 0.95 : 0.17, 0.02);
  const text = contrast(oceanInk, canvas) >= normalText ? oceanInk : fallback;

  // Near black, leave room for distinct tones after rounding. For mid-tone
  // canvases, move the two fills together to preserve their lightness gap.
  let l = Math.max(0.1, paper.lightness);
  let recessed, surface;
  do {
    if (dark) {
      // Lift cards off the canvas and headers off cards using the same tint.
      surface = tint(mist, l + 0.055, 0.022);
      recessed = tint(mist, l + 0.105, 0.022);
    } else {
      recessed = tint(sand, l - 0.055, 0.045);
      // Use white so cards stay lighter than near-white paper.
      surface = l >= 0.99 ? "#ffffff" : tint(mist, Math.min(0.995, l + 0.025), 0.012);
    }
    l += dark ? -0.01 : 0.01;
  } while (contrast(text, recessed) < normalText || contrast(text, surface) < normalText);
  return [canvas, recessed, surface, text];
}

// Adjust one dimension at a time, always from the original swatch in that theme.
// Keep each hue, including the different hues used by the original soft and tint stops.
function fineSteps(original, family, step) {
  const [id, , light, dark] = original;
  function adjust(scale, delta) {
    return scale.split(" ").map((hex) => {
      const { hue, lightness, chroma } = oklch(hex);
      if (delta === 0) return swatch(hue, lightness, chroma - Math.min(step, chroma * 0.25));
      return swatch(hue, Math.min(1, lightness + delta), chroma);
    }).join(" ");
  }
  return [original, ...[["Lighter", step], ["Deeper", -step], ["Softer", 0]].map(([label, delta]) =>
    [id + "-" + label.toLowerCase(), label + " " + family, adjust(light, delta), adjust(dark, delta)]
  )];
}

// Each list starts with the original. Values follow the respective swatch columns.
export const blues = [
  ["pacific-teal", "Pacific Teal", "#0e789c #1492bc #c5eef7 #ebf7fa", "#36b9e0 #68cdeb #142a33 #121f25"],
  accent("lagoon", "Lagoon", -24, 0.53, 0.115),
  accent("fjord", "Fjord", 30, 0.47, 0.13),
  ["sky-cerulean", "Sky Cerulean", "#0b75b8 #008ee0 #c8eaff #edf7fd", "#3cb4ff #6ec9ff #152b3a #142029"],
  ["deep-azure", "Deep Azure", "#0c6ca8 #1282c8 #c3ebff #ebf6fc", "#38aef5 #6bc5fa #142936 #131f27"],
  ["electric-sky", "Electric Sky", "#007ec7 #00aaff #c3ebff #eaf7ff", "#29b6ff #66ccff #122c3d #111f2a"],
  ["crisp-cobalt", "Crisp Cobalt", "#1568b5 #1f80db #cce8ff #edf5fd", "#52a8ff #7fc0ff #17273b #141d29"],
  ["legacy-indigo", "Legacy Indigo", "#3435b4 #4748cc #dcdcfa #f2f2fc", "#7b7df2 #9a9cf7 #23233d #1c1c2e"],
];

export const greens = fineSteps(
  ["botanical", "Botanical Green", "#2d9e2c #35b434 #d6f1d4 #eef8ed", "#35b434 #43c942 #1a2b19 #172216"],
  "Green", 0.016,
);

export const reds = fineSteps(
  ["crimson", "Warm Crimson", "#c32f2c #d94139 #ffdcd6 #fcebe8", "#f36358 #f78177 #321c1a #261918"],
  "Crimson", 0.016,
);

export const papers = fineSteps(
  ["ivory", "Warm Ivory", "#f7f7ea #e8e8c2 #ffffff #0b0b0b", "#111310 #1b1e19 #171a15 #f3f3e6"],
  "Ivory", 0.012,
);

export function parseHex(text) {
  const hex = text.trim().replace(/^#/, "").toLowerCase();
  if (/^[a-f0-9]{6}$/.test(hex)) return "#" + hex;
  if (/^[a-f0-9]{3}$/.test(hex)) return "#" + hex.replace(/./g, "$&$&");
  return null;
}

// Keep user-entered bases exact. Step Bright down near white to avoid clipping and
// limit chroma on pale and dark surfaces. Grays stay gray.
export function accentScale(hex, theme) {
  const { hue, lightness, chroma } = oklch(hex);
  const bright = lightness > 0.9 ? lightness - brightStep : lightness + brightStep;
  const stops = theme === "dark" ? [[0.28, 0.045], [0.23, 0.026]] : [[0.91, 0.06], [0.97, 0.023]];
  return [hex, swatch(hue, bright, chroma), ...stops.map(([l, c]) => swatch(hue, l, Math.min(c, chroma)))];
}

// The split complement of a pair at teal and teal − 60° lies at teal + 150°.
// Lagoon aims at that geometry. The other directions vary foliage and flower
// around it, keeping the ocean and paper identical for comparison.
function botanical(id, name, offset, lightness, chroma) {
  const scale = (index, theme, l) => {
    const teal = oklch(blues[0][index].split(" ")[0]);
    return accentScale(swatch(teal.hue + offset, l, chroma), theme).join(" ");
  };
  return [id, name, scale(2, "light", lightness), scale(3, "dark", lightness + 0.16)];
}

const pacific = { green: greens[0], blue: blues[0], red: reds[1], paper: papers[1] };

function sunriseAccent(name, base) {
  const id = name.toLowerCase().replaceAll(" ", "-");
  return [id, name, accentScale(base, "light").join(" "), accentScale(base, "dark").join(" ")];
}

const sunrise = {
  green: sunriseAccent("Lime Leaf", "#47d52a"),
  blue: sunriseAccent("Island Sky", "#00a0f0"),
  red: sunriseAccent("Papaya", "#c55316"),
  paper: ["mint", "Mint Paper", "#f1fff0 #ececc6 #ffffff #0e0e0e", pacific.paper[3]],
};

// Keep the leaf fixed. These two short arcs stay within 0–360°.
// Move only hue, retaining lightness and as much chroma as sRGB allows.
function towardTriad(row, name, offset, amount = 1) {
  const leaf = oklch(sunrise.green[2].split(" ")[0]);
  const { hue, lightness, chroma } = oklch(row[2].split(" ")[0]);
  const target = leaf.hue + offset;
  return sunriseAccent(name, swatch(hue + (target - hue) * amount, lightness, chroma));
}

function sunriseMix() {
  // Keep the light hues, soften the dark accents and tint the fills toward slate.
  const withDark = ([id, name, light], dark) => [id, name, light, dark];
  const green = withDark(sunrise.green, "#7dd36f #97ee88 #1e372d #16281f");
  const blue = withDark(towardTriad(sunrise.blue, "Reef Blue", 120, 0.5), "#82bcfc #b0d5fe #1e344b #152536");
  const red = withDark(sunriseAccent("Blood Orange", "#ce5e4b"), "#ee8774 #ffa796 #432c2b #302121");
  // Store the same starting swatches for Manual, comparison and CSS export.
  const paper = (index, canvas) => {
    const base = (row) => row[index].split(" ")[0];
    return harmonizePaper(canvas, base(green), base(blue), base(red)).join(" ");
  };
  return {
    green, blue, red,
    paper: ["soft-mint", "Soft Mint", paper(2, "#fafffa"), paper(3, "#0f1419")],
  };
}

export const defaultCollection = "Sunrise Mix";
export const collections = {
  [defaultCollection]: sunriseMix(),
  Sunrise: sunrise,
  "Sunrise Triad": {
    ...sunrise,
    blue: towardTriad(sunrise.blue, "Ocean Blue", 120),
    red: towardTriad(sunrise.red, "Guava", -120),
  },
  Pacific: pacific,
  Lagoon: {
    ...pacific,
    green: botanical("mangrove", "Mangrove", -60, 0.59, 0.14),
    red: botanical("coral", "Reef Coral", 150, 0.54, 0.19),
  },
  Rainforest: {
    ...pacific,
    green: botanical("fern", "Tree Fern", -76, 0.49, 0.15),
    red: botanical("ginger", "Red Ginger", 143, 0.48, 0.17),
  },
  Hibiscus: {
    ...pacific,
    green: botanical("palm", "Fan Palm", -88, 0.63, 0.17),
    red: botanical("bloom", "Hibiscus", 161, 0.55, 0.218),
  },
  Atoll: {
    ...pacific,
    green: botanical("sea-grass", "Sea Grass", -70, 0.65, 0.095),
    red: botanical("shell", "Pink Shell", 153, 0.6, 0.135),
  },
};

// Area-weighted lightness and mean chroma describe a distribution of colors,
// not a new blended color. Weights are relative and need not sum to 100.
export function weightedMix(colors, weights) {
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (total === 0) return null;
  const mean = (key) => colors.reduce((sum, color, i) => sum + weights[i] * color[key], 0) / total;
  return { lightness: mean("lightness"), chroma: mean("chroma"), shares: weights.map((w) => w / total) };
}
