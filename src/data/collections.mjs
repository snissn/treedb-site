import { readFileSync } from "node:fs";
import { goQuickstart } from "./go.mjs";

function collectionExample(name) {
  const program = readFileSync(`examples/collections/${name}/main.go`, "utf8").trimEnd();
  const steps = [
    { ...goQuickstart[0], id: `${name}-install` },
    { id: `${name}-source`, label: "2. main.go", code: program, language: "go" },
    { ...goQuickstart[2], id: `${name}-run` },
  ];
  return { zip: `/examples/treedb-${name}.zip`, program, steps };
}

export const { zip: eventsZip, program: eventsProgram, steps: eventsSteps } = collectionExample("events");
export const eventsOutput = `{"data":{"commit":{"collection":"post"}},"text":"Aloha"}
map[like:1 post:2]
Rows scanned: 3
With stored counts: 0`;

export const { zip: indexZip, program: indexProgram, steps: indexSteps } = collectionExample("index");
export const indexOutput = `Found Ada (ID u1)
Duplicate email rejected`;
