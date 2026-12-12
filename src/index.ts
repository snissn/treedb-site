import { goPackage, goReference } from "./data/go-package";

const CANONICAL_ORIGIN = "https://treedb.dev";
const AGENT_ORIGIN = "https://treedb.ai";
const AGENT_ROUTES = new Map([
  ["/", "/agent-home"],
  ["/index.md", "/agents.md"],
  ["/llms.txt", "/agents-llms.txt"],
  ["/palette", "/agent-palette"],
  ["/palette/", "/agent-palette"],
  ["/pallette", "/agent-palette"],
  ["/pallette/", "/agent-palette"],
]);
const AGENT_ASSETS = new Set([
  "/agents.md", "/install.sh", "/llms-full.txt", "/styles.css", "/app.js",
  "/favicon.svg", "/favicon-dark.svg", "/favicon-light.svg", "/og-agents.png",
  "/treedb-logo-light.svg", "/treedb-logo-dark.svg",
  "/palette-colors.js", "/agent-palette/studio.css", "/agent-palette/studio.js", "/agent-palette/theme.js",
  "/agent-palette/fonts.css", "/agent-palette/font-licenses.txt",
  "/agent-palette/space-grotesk.woff2", "/agent-palette/ibm-plex-mono.woff2",
  "/agent-palette/source-sans-400.woff2", "/agent-palette/source-sans-600.woff2", "/agent-palette/source-sans-700.woff2",
  "/agent-home/home.css", "/agent-home/share.png",
]);
const GO_MODULE_NAME = "treedb.dev";
const GO_VCS_REPO = "https://github.com/snissn/treedb";
// The vanity path is reserved for a future module. Send people to the
// published API, falling back to its package list for other paths.
const PUBLISHED_GO_PATHS = new Set(["", "/db", "/collections", "/nativewire"]);

const DATABASE_PAGES = {
  "/": "/index.md",
  "/use-cases": "/use-cases.md",
  "/engine": "/engine.md",
  "/object-storage": "/object-storage.md",
  "/analytics": "/analytics.md",
  "/benchmarks": "/benchmarks.md",
  "/clickbench": "/clickbench.md",
  "/docs": "/docs.md",
  "/pallette": "/pallette.md",
};

const MARKDOWN_ALTERNATES: Record<string, string> = {
  ...DATABASE_PAGES,
  "/agent-home": "/agents.md",
  "/agents": "/agents.md",
  "/palette": DATABASE_PAGES["/pallette"],
};

function normalizeRoute(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

function wantsMarkdown(request: Request): boolean {
  const accept = (request.headers.get("accept") || "").toLowerCase();
  return accept.includes("text/markdown");
}

function renderGoImportHtml(pathname: string): string {
  const path = pathname.replace(/^\/TreeDB(?=\/|$)/, "").replace(/\/$/, "");
  const pkgUrl = goReference + (PUBLISHED_GO_PATHS.has(path) ? path : "#section-directories");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="go-import" content="${GO_MODULE_NAME} git ${GO_VCS_REPO}">
  <meta name="go-source" content="${GO_MODULE_NAME} ${GO_VCS_REPO} ${GO_VCS_REPO}/tree/main{/dir} ${GO_VCS_REPO}/blob/main{/dir}/{file}#L{line}">
  <meta http-equiv="refresh" content="0; url=${pkgUrl}">
  <title>TreeDB Go package</title>
</head>
<body>
  Read the <a href="${pkgUrl}">${goPackage} API reference</a> or <a href="/docs#engine-quickstart">run the Go example</a>.
</body>
</html>
`;
}

function redirectPermanent(targetUrl: string): Response {
  return new Response(null, {
    status: 301,
    headers: {
      Location: targetUrl,
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function withSecurityHeaders(response: Response, pathname: string, varyAccept = false): Response {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "DENY");
  if (varyAccept) {
    headers.set("Vary", "Accept");
  }

  if (["/install.sh", "/llms.txt", "/agents-llms.txt", "/llms-full.txt"].includes(pathname)) {
    headers.set("Content-Type", "text/plain; charset=utf-8");
    headers.set("Cache-Control", "public, max-age=300");
  } else if (pathname.endsWith(".md")) {
    headers.set("Content-Type", "text/markdown; charset=utf-8");
    headers.set("Cache-Control", "public, max-age=300");
  }

  // A change to the engine or its glue always gets a fresh versioned path.
  if (response.ok && /^\/demo\/[0-9a-f]{7,40}\/(?:worker\.js|opfs\.js|wasm_exec\.js|treedb\.wasm\.gz)$/.test(pathname)) {
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function discoveryResponse(request: Request, pathname: string, agentSite: boolean): Response {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
  }

  const origin = agentSite ? AGENT_ORIGIN : CANONICAL_ORIGIN;
  const paths = agentSite ? ["/"] : Object.keys(DATABASE_PAGES);
  const robots = pathname === "/robots.txt";
  // Only advertise the sitemap. Leave crawler permissions to the zone's managed policy.
  const body = robots
    ? `Sitemap: ${origin}/sitemap.xml\n`
    : `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}
</urlset>
`;
  return withSecurityHeaders(new Response(request.method === "HEAD" ? null : body, {
    headers: {
      "Content-Type": robots ? "text/plain; charset=utf-8" : "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  }), pathname);
}

export async function handleRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const host = url.hostname.toLowerCase();

  if (host === "www.treedb.ai") {
    return redirectPermanent(`${AGENT_ORIGIN}${url.pathname}${url.search}`);
  }

  const agentSite = host === "treedb.ai";
  const discovery = url.pathname === "/robots.txt" || url.pathname === "/sitemap.xml";
  if (agentSite && !discovery) {
    // Keep /agents on .dev as a 200 alias. Clients may still have the old
    // .ai -> .dev/agents permanent redirect cached.
    const path = normalizeRoute(url.pathname);
    if (path === "/agents" || path === "/agents/index.html" || path === "/index.html") {
      return redirectPermanent(`${AGENT_ORIGIN}/${url.search}`);
    }
    if (path === "/install") {
      return redirectPermanent(`${AGENT_ORIGIN}/install.sh${url.search}`);
    }
    const asset = AGENT_ROUTES.get(url.pathname);
    if (asset) {
      url.pathname = asset;
      request = new Request(url.toString(), request);
    } else if (!AGENT_ASSETS.has(url.pathname) && !url.pathname.startsWith("/fonts/")) {
      return redirectPermanent(`${CANONICAL_ORIGIN}${url.pathname}${url.search}`);
    }
  }

  // treedb.cloud -> 301 to canonical root until hosted SaaS tier launches
  if (host === "treedb.cloud" || host === "www.treedb.cloud") {
    return redirectPermanent(`${CANONICAL_ORIGIN}/`);
  }

  // www.treedb.dev -> 301 to apex treedb.dev
  if (host === "www.treedb.dev") {
    return redirectPermanent(`${CANONICAL_ORIGIN}${url.pathname}${url.search}`);
  }

  // Go vanity module protocol (?go-get=1) across root and all subpackages
  if (!agentSite && url.searchParams.get("go-get") === "1") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }
    const html = renderGoImportHtml(url.pathname);
    return new Response(request.method === "HEAD" ? null : html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  if (discovery) {
    return discoveryResponse(request, url.pathname, agentSite);
  }

  // Don't expose the agent site's backing files on .dev. With drop-trailing-slash
  // the asset binding serves the existing 404 document at /404.
  if (!agentSite && /^\/agent-(?:home|palette)(?:\/|$)/.test(url.pathname)) {
    url.pathname = "/404";
    const page = await env.ASSETS.fetch(new Request(url.toString(), request));
    return withSecurityHeaders(new Response(request.method === "HEAD" ? null : page.body, {
      status: 404, headers: page.headers,
    }), url.pathname);
  }

  // Short CLI installer alias (/install -> /install.sh)
  if (url.pathname === "/install") {
    return redirectPermanent(`${CANONICAL_ORIGIN}/install.sh`);
  }

  // Content negotiation: serve clean Markdown alternates when clients send Accept: text/markdown
  const normalized = normalizeRoute(url.pathname);
  const mdPath = MARKDOWN_ALTERNATES[normalized];
  if (mdPath && (request.method === "GET" || request.method === "HEAD") && wantsMarkdown(request)) {
    const mdUrl = new URL(mdPath, url.origin);
    const mdReq = new Request(mdUrl.toString(), { method: request.method, headers: request.headers });
    const mdRes = await env.ASSETS.fetch(mdReq);
    return withSecurityHeaders(mdRes, mdPath, true);
  }

  // Delegate static pages & artifacts to Cloudflare Static Assets binding
  const assetResponse = await env.ASSETS.fetch(request);
  return withSecurityHeaders(assetResponse, url.pathname, Boolean(mdPath));
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
} satisfies ExportedHandler<Env>;
