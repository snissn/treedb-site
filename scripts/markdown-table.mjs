export const layoutMarkdown = (columns, rows) =>
  [columns, ["---", ...columns.slice(1).map(() => "---:")], ...rows]
    .map(row => "| " + row.join(" | ") + " |").join("\n");
