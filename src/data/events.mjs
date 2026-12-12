import { readFileSync } from "node:fs";
import { goQuickstart } from "./go.mjs";

export const eventsZip = "/examples/treedb-events.zip";
export const eventsProgram = readFileSync("examples/events/main.go", "utf8").trimEnd();
export const eventsOutput = `{"data":{"commit":{"collection":"post"}},"text":"Aloha"}
map[like:1 post:2]
Rows scanned: 3
With stored counts: 0`;

export const eventsSteps = [
  { ...goQuickstart[0], id: "events-install" },
  { id: "events-source", label: "2. main.go", code: eventsProgram, language: "go" },
  { ...goQuickstart[2], id: "events-run" },
];
