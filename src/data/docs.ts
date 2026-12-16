import guidesData from "./treedb-guides.json";
import apiData from "./treedb-api.json";

export interface DocHeading {
  level: number;
  id: string;
  text: string;
}

export interface DocGuide {
  slug: string;
  route: string;
  markdownPath: string;
  section: "Concepts" | "Guides";
  shortTitle: string;
  order: number;
  title: string;
  summary: string;
  sourcePath: string;
  githubUrl: string;
  headings: DocHeading[];
  body: string;
}

export interface GoExampleDoc {
  name: string;
  suffix?: string;
  doc?: string;
  code: string;
  output?: string;
}

export interface GoValueDoc {
  names: string[];
  decl: string;
  doc?: string;
  file: string;
  line: number;
}

export interface GoFuncDoc {
  name: string;
  recv?: string;
  decl: string;
  doc?: string;
  file: string;
  line: number;
  examples?: GoExampleDoc[];
}

export interface GoTypeDoc {
  name: string;
  decl: string;
  doc?: string;
  file: string;
  line: number;
  consts?: GoValueDoc[];
  vars?: GoValueDoc[];
  funcs?: GoFuncDoc[];
  methods?: GoFuncDoc[];
  examples?: GoExampleDoc[];
}

export interface GoPackageDoc {
  importPath: string;
  slug: string;
  group: string;
  name: string;
  synopsis: string;
  doc: string;
  pkgGoDevUrl: string;
  githubUrl: string;
  consts?: GoValueDoc[];
  vars?: GoValueDoc[];
  funcs?: GoFuncDoc[];
  types?: GoTypeDoc[];
  examples?: GoExampleDoc[];
}

export const docsMeta = {
  repo: guidesData.repo,
  commit: guidesData.commit,
  module: apiData.module,
  version: apiData.version,
  githubRepo: apiData.githubRepo,
};

export const docsGuides: DocGuide[] = guidesData.guides as DocGuide[];
export const docsConcepts: DocGuide[] = docsGuides.filter((g) => g.section === "Concepts");
export const docsHowToGuides: DocGuide[] = docsGuides.filter((g) => g.section === "Guides");
export const docsPackages: GoPackageDoc[] = apiData.packages as GoPackageDoc[];

export const docsPackageGroups = (() => {
  const order = ["Core", "Collections & Search", "SQL & Query", "Storage & Replication", "Protocols"];
  const map = new Map<string, GoPackageDoc[]>();
  for (const name of order) map.set(name, []);
  for (const pkg of docsPackages) {
    const list = map.get(pkg.group) ?? [];
    list.push(pkg);
    map.set(pkg.group, list);
  }
  return [...map.entries()].filter(([, pkgs]) => pkgs.length > 0);
})();

export function pkgRoute(slug: string): string {
  return `/docs/pkg/${slug}`;
}

export function pkgMarkdownPath(slug: string): string {
  return `/docs/pkg/${slug}.md`;
}

export const docsSidebarLinks: readonly (readonly [string, string])[] = [
  ["/docs", "Documentation hub"],
  ["/docs#engine-quickstart", "Quickstart (Go)"],
  ["/docs/pkg", "Go package reference"],
  ...docsConcepts.map((g) => [g.route, g.shortTitle] as const),
  ...docsHowToGuides.map((g) => [g.route, g.shortTitle] as const),
];

export interface SearchEntry {
  kind: "guide" | "concept" | "package" | "symbol";
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
}

export function buildSearchEntries(): SearchEntry[] {
  const items: SearchEntry[] = [];
  for (const g of docsGuides) {
    items.push({
      kind: g.section === "Concepts" ? "concept" : "guide",
      title: g.title,
      subtitle: g.section,
      href: g.route,
      keywords: [g.shortTitle, g.summary, ...g.headings.map((h) => h.text)].join(" "),
    });
  }
  for (const pkg of docsPackages) {
    items.push({
      kind: "package",
      title: pkg.importPath,
      subtitle: pkg.synopsis || `${pkg.group} package`,
      href: pkgRoute(pkg.slug),
      keywords: `${pkg.name} ${pkg.group} ${pkg.synopsis}`,
    });
    for (const fn of pkg.funcs ?? []) {
      items.push({
        kind: "symbol",
        title: `${pkg.name}.${fn.name}`,
        subtitle: pkg.importPath,
        href: `${pkgRoute(pkg.slug)}#${fn.name}`,
        keywords: `${fn.name} ${fn.doc ?? ""}`.slice(0, 100),
      });
    }
    for (const t of pkg.types ?? []) {
      items.push({
        kind: "symbol",
        title: `${pkg.name}.${t.name}`,
        subtitle: `type · ${pkg.importPath}`,
        href: `${pkgRoute(pkg.slug)}#${t.name}`,
        keywords: `${t.name} ${t.doc ?? ""}`.slice(0, 90),
      });
      for (const fn of t.funcs ?? []) {
        items.push({
          kind: "symbol",
          title: `${pkg.name}.${fn.name}`,
          subtitle: `func · ${pkg.importPath}`,
          href: `${pkgRoute(pkg.slug)}#${fn.name}`,
          keywords: `${t.name} ${fn.name} ${fn.doc ?? ""}`.slice(0, 90),
        });
      }
    }
  }
  return items;
}

export function escapeHtml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderInlineMarkdown(raw: string): string {
  const codeSlots: string[] = [];
  let text = raw.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeSlots.length;
    codeSlots.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });
  text = escapeHtml(text);
  // Links: [label](href)
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const cleanHref = href.replaceAll("&amp;", "&");
    const ext = /^https?:\/\//.test(cleanHref) && !cleanHref.startsWith("https://treedb.dev/");
    const attrs = ext ? ' target="_blank" rel="noopener"' : "";
    return `<a href="${escapeHtml(cleanHref)}"${attrs}>${label}</a>`;
  });
  // Bold & italic
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeSlots[Number(i)]);
  return text;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s/g, "-");
}

export function renderMarkdownToHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  const usedIds = new Map<string, number>();
  let i = 0;

  const nextId = (rawHeading: string) => {
    const base = slugify(rawHeading) || "section";
    const count = usedIds.get(base) ?? 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    const fence = trimmed.match(/^```([a-zA-Z0-9_+-]*)/);
    if (fence) {
      const lang = fence[1] || "";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // closing fence
      const label = lang ? `<div class="doc-code-lang">${escapeHtml(lang)}</div>` : "";
      out.push(`<div class="doc-code">${label}<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre></div>`);
      continue;
    }

    // Headings (H1-H6; clamp to h2-h4 inside doc body)
    const hm = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (hm) {
      const level = Math.min(4, Math.max(2, hm[1].length));
      const clean = hm[2].replace(/[?？]+/g, "").trim();
      const id = nextId(clean);
      out.push(`<h${level} id="${id}">${renderInlineMarkdown(clean)} <a class="doc-anchor" href="#${id}" aria-label="Link to section">#</a></h${level}>`);
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      out.push("<hr>");
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      out.push(`<blockquote><p>${renderInlineMarkdown(quoteLines.join(" "))}</p></blockquote>`);
      continue;
    }

    // Markdown table
    if (trimmed.startsWith("|") && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());
      const headers = parseRow(trimmed);
      i += 2; // skip header and separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInlineMarkdown(h)}</th>`).join("")}</tr></thead>`;
      const tbody = `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${renderInlineMarkdown(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;
      out.push(`<div class="doc-table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        let itemText = lines[i].trim().replace(/^[-*]\s+/, "");
        i++;
        while (i < lines.length && lines[i].trim() && !/^\s*[-*]\s+/.test(lines[i]) && !lines[i].trim().startsWith("#") && !lines[i].trim().startsWith("```")) {
          if (/^\s{2,}/.test(lines[i])) {
            itemText += " " + lines[i].trim();
            i++;
          } else {
            break;
          }
        }
        items.push(`<li>${renderInlineMarkdown(itemText)}</li>`);
      }
      out.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        let itemText = lines[i].trim().replace(/^\d+\.\s+/, "");
        i++;
        while (
          i < lines.length &&
          /^\s{2,}\S/.test(lines[i]) &&
          !/^\s*\d+\.\s+/.test(lines[i]) &&
          !lines[i].trim().startsWith("```")
        ) {
          itemText += " " + lines[i].trim();
          i++;
        }
        items.push(`<li>${renderInlineMarkdown(itemText)}</li>`);
      }
      out.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Paragraph (always consume at least one line so the loop strictly progresses)
    const paraLines: string[] = [lines[i].trim()];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith(">") &&
      !lines[i].trim().startsWith("|") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${renderInlineMarkdown(paraLines.join(" "))}</p>`);
  }

  return out.join("\n");
}

export function renderGoDocComment(raw: string): string {
  if (!raw || !raw.trim()) return "";
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    // Go 1.19+ doc heading: "# Heading"
    const hm = line.match(/^#\s+(.+)$/);
    if (hm) {
      const clean = hm[1].replace(/[?？]+/g, "").trim();
      out.push(`<h4>${escapeHtml(clean)}</h4>`);
      i++;
      continue;
    }
    // Indented code block (tab or >=2 spaces, not a bullet list)
    if ((line.startsWith("\t") || line.startsWith("    ")) && !/^\s*[-*]\s+/.test(line)) {
      const codeLines: string[] = [];
      while (i < lines.length && (!lines[i].trim() || lines[i].startsWith("\t") || lines[i].startsWith("    "))) {
        codeLines.push(lines[i].replace(/^\t/, "").replace(/^    /, ""));
        i++;
      }
      while (codeLines.length && !codeLines[codeLines.length - 1].trim()) codeLines.pop();
      out.push(`<pre class="godoc-pre"><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
      continue;
    }
    // Bullet list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        let item = lines[i].trim().replace(/^[-*]\s+/, "");
        i++;
        while (i < lines.length && lines[i].trim() && !/^\s*[-*]\s+/.test(lines[i]) && !lines[i].startsWith("#")) {
          if (/^\s{2,}/.test(lines[i])) {
            item += " " + lines[i].trim();
            i++;
          } else {
            break;
          }
        }
        items.push(`<li>${escapeHtml(item)}</li>`);
      }
      out.push(`<ul>${items.join("")}</ul>`);
      continue;
    }
    // Normal paragraph
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith("# ") &&
      !lines[i].startsWith("\t") &&
      !lines[i].startsWith("    ") &&
      !/^\s*[-*]\s+/.test(lines[i])
    ) {
      para.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${escapeHtml(para.join(" "))}</p>`);
  }

  return out.join("\n");
}
