// Exercise public hostnames and the same Worker as production without leaving
// the machine. Only the static assets binding is replaced with the local build.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIST = path.resolve(process.env.SITE_DIST ?? path.join(ROOT, "dist"));

export async function loadWorker() {
  const esbuild = await import("esbuild");
  const result = await esbuild.build({
    entryPoints: [path.join(ROOT, "src/index.ts")],
    bundle: true,
    format: "esm",
    write: false,
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
  return import(dataUrl);
}

export function makeMockEnv() {
  return {
    ASSETS: {
      async fetch(req) {
        const u = new URL(typeof req === "string" ? req : req.url);
        const rel = decodeURIComponent(u.pathname).replace(/^\/+/, "");
        let candidate = path.resolve(DIST, rel);
        if (candidate !== DIST && !candidate.startsWith(DIST + path.sep)) return new Response(null, { status: 404 });
        if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) candidate = path.join(candidate, "index.html");
        if (!fs.existsSync(candidate)) {
          const notFound = path.join(DIST, "404.html");
          return new Response(req.method === "HEAD" ? null : fs.readFileSync(notFound), {
            status: 404,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        }
        const ext = path.extname(candidate);
        const ct = {
          ".html": "text/html; charset=utf-8",
          ".css": "text/css",
          ".js": "application/javascript",
          ".png": "image/png",
          ".svg": "image/svg+xml",
          ".woff2": "font/woff2",
          ".otf": "font/otf",
          ".mjs": "application/javascript",
        }[ext] ?? "application/octet-stream";
        return new Response(req.method === "HEAD" ? null : fs.readFileSync(candidate), {
          status: 200,
          headers: { "Content-Type": ct },
        });
      },
    },
  };
}

let worker;
export async function useWorker(page) {
  worker ??= loadWorker();
  const { handleRequest } = await worker;
  const env = makeMockEnv();
  await page.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (!["https://treedb.dev", "https://treedb.ai"].includes(url.origin)) return route.abort();
    const response = await handleRequest(new Request(url, {
      method: request.method(), headers: request.headers(),
    }), env);
    await route.fulfill({
      status: response.status, headers: Object.fromEntries(response.headers),
      body: Buffer.from(await response.arrayBuffer()),
    });
  });
}
