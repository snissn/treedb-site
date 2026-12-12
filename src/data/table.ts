import type { Variant } from "../design/catalog";

export type TableContent = string | readonly TablePart[];

export type TablePart =
  | string
  | readonly ["strong" | "em" | "code" | "sub" | "win" | "muted" | "status" | "title", TableContent]
  | readonly ["br"]
  | readonly ["link", href: string, label: TableContent, style?: "external" | "external-action" | "action"]
  | readonly ["details", summary: string, body: TableContent]
  | readonly ["sql", content: readonly (string | readonly ["keyword", string])[]];

export type TableAlignment = "left" | "numeric" | "center";

export type TableCell =
  | TableContent
  | {
      content: TableContent;
      // Body cells inherit the alignment of their first column.
      align?: TableAlignment;
      span?: number;
      stack?: true;
    };

export type TableRow =
  | readonly TableCell[]
  | {
      cells: readonly TableCell[];
      highlight?: boolean;
      kind?: "parallel-load";
    };

export type TableGroup = {
  title?: TableContent;
  rows: readonly TableRow[];
};

export type TableData = {
  caption: string;
  columns: readonly TableCell[];
  stickyFirst?: boolean;
  variant?: Variant<"DataTable">;
  spacing?: "normal" | "large";
} & (
  | { rows: readonly TableRow[]; groups?: never }
  | { groups: readonly TableGroup[]; rows?: never }
);
