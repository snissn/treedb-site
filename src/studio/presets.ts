import {
  blues, brandGreen, collections, defaultCollection, greens, papers, reds,
} from "../../public/palette-colors.js";

export { collections, defaultCollection };

const initial = collections[defaultCollection];
export const initialBrand = brandGreen(initial.green[2].split(" ")[0]);
export const collectionEntries = Object.entries(collections);

export const accents = [
  { family: "green", name: initial.green[1], role: "Actions and results", color: "--accent", weight: 10 },
  { family: "blue", name: initial.blue[1], role: "Links and info", color: "--accent-secondary", weight: 7 },
  { family: "red", name: initial.red[1], role: "Warm runs & alerts", color: "--accent-red", weight: 3 },
] as const;
export const paper = {
  family: "paper", name: initial.paper[1], role: "Surfaces and text", color: "--bg-secondary", weight: 80,
} as const;

export type ColorRow = (typeof accents)[number] | typeof paper;
export type Family = ColorRow["family"];
export type Preset = readonly string[];

const lighterFirst = ([original, lighter, ...rest]: Preset[]) => [lighter, original, ...rest];
export const presetGroups = [
  { family: "blue", label: "Blue preset", options: [initial.blue, ...blues] },
  { family: "green", label: "Green preset", options: [initial.green, ...greens] },
  { family: "red", label: "Red preset", options: [initial.red, ...lighterFirst(reds)] },
  { family: "paper", label: "Paper & Ink", options: [initial.paper, collections.Sunrise.paper, ...lighterFirst(papers)] },
] as const;

export function sampleStyle(light: string, dark: string) {
  return `--sample-light:${light.split(" ")[0]};--sample-dark:${dark.split(" ")[0]}`;
}
