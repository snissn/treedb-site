import type { TableData } from "../data/table";
import { bugsCaught, leanModules, trustBoundary } from "../data/verification.mjs";

export const leanModulesTable: TableData = {
  caption: "Six Lean 4 protocol proof modules and audited theorem counts",
  stickyFirst: false,
  variant: "standard",
  columns: [
    "Domain",
    "Lean module",
    { content: "Theorems", align: "numeric" },
    "Proved invariants",
    "Go packages",
  ],
  rows: leanModules.map(item => [
    [["strong", item.domain]],
    [["link", item.href, [["code", item.module]], "external"]],
    String(item.theorems),
    item.scope,
    [["code", item.goPackages]],
  ]),
};

export const bugsCaughtTable: TableData = {
  caption: "Five genuine defects discovered and fixed by Lean-to-Go verification",
  stickyFirst: false,
  variant: "standard",
  columns: [
    "File",
    "Fix",
    "Defect caught by Lean-to-Go verification",
  ],
  rows: bugsCaught.map(bug => [
    [["code", bug.file]],
    [["link", bug.href, bug.pr, "external"]],
    bug.summary,
  ]),
};

export const trustBoundaryTable: TableData = {
  caption: "Verification scope and trusted computing base boundary",
  stickyFirst: false,
  variant: "standard",
  columns: [
    "Layer",
    "Assurance",
    "Scope and explicit limits",
  ],
  rows: trustBoundary.map(row => [
    [["strong", row.tier]],
    row.status,
    row.detail,
  ]),
};
