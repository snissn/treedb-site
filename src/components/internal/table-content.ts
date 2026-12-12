import type { TableContent, TablePart } from "../../data/table";

function escape(text: string) {
  return text.replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isTableLink(href: string) {
  if (/[\x00-\x20\x7f\\]/.test(href)) return false;
  if (href.startsWith("/") || href.startsWith("#")) return !href.startsWith("//");
  return /^https:\/\//i.test(href) && URL.canParse(href);
}

function renderPart(part: TablePart): string {
  if (typeof part === "string") return escape(part);

  switch (part[0]) {
    case "strong":
    case "em":
    case "code":
      return `<${part[0]}>${renderTableContent(part[1])}</${part[0]}>`;
    case "sub":
      return `<span class="cell-sub">${renderTableContent(part[1])}</span>`;
    case "win":
      return `<span class="win">${renderTableContent(part[1])}</span>`;
    case "muted":
      return `<span class="table-muted">${renderTableContent(part[1])}</span>`;
    case "status":
      return `<span class="dashboard-pill dashboard-pill--ok"><span class="dashboard-pill-dot" aria-hidden="true"></span>${renderTableContent(part[1])}</span>`;
    case "title":
      return `<div class="ch-query-head"><span class="ch-query-title">${renderTableContent(part[1])}</span></div>`;
    case "br":
      return "<br>";
    case "link": {
      const [, href, label, style] = part;
      if (!isTableLink(href)) {
        throw new Error(`Unsafe table link: ${href}`);
      }
      const external = style === "external" || style === "external-action";
      const action = style === "action" || style === "external-action";
      return `<a href="${escape(href)}"${external ? ' target="_blank" rel="noopener"' : ""}${action ? ' class="link-action"' : ""}>${renderTableContent(label)}</a>`;
    }
    case "details":
      return `<details class="workload-details"><summary>${escape(part[1])}</summary><span>${renderTableContent(part[2])}</span></details>`;
    case "sql":
      return `<pre class="ch-sql"><code>${part[1].map((token) =>
        typeof token === "string" ? escape(token) : `<span class="ch-sql-kw">${escape(token[1])}</span>`
      ).join("")}</code></pre>`;
    default:
      throw new Error("Unknown table content part");
  }
}

// Only fixed markup above is emitted. Content strings and link attributes are escaped.
export function renderTableContent(content: TableContent): string {
  return typeof content === "string" ? escape(content) : content.map(renderPart).join("");
}
