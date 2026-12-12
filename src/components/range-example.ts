import { atlas, atlasBlockBytes, atlasRange, atlasSources } from "../data/atlas.mjs";

class ReadError extends Error {}

export async function readAtlasBlock(signal: AbortSignal) {
  const options = { signal, cache: "no-store", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer" } as const;
  const manifest = await fetch(atlasSources.manifest, options);
  if (!manifest.ok) throw new ReadError("Couldn’t load the Atlas file list.");
  const index = await manifest.json();
  const file = index?.remote_segments?.[0];
  // Restrict even a changed manifest to versioned Atlas log files on math.treedb.dev.
  if (index?.block_size !== atlasBlockBytes || !Number.isSafeInteger(file?.size) || file.size < atlasBlockBytes ||
      typeof file.url !== "string" || !/^\.\/release\/segments\/(leaf|value)_vlog\/value-l\d+-\d+\.log$/.test(file.url) ||
      typeof file.sha256 !== "string" || !/^[0-9a-f]{64}$/.test(file.sha256)) {
    throw new ReadError("The Atlas index format changed. Open the live search instead.");
  }
  const url = new URL(file.url, atlas);
  url.searchParams.set("v", file.sha256.slice(0, 12));
  const response = await fetch(url, { ...options, headers: { Range: "bytes=" + atlasRange } });
  if (response.status !== 206 || !response.body) {
    void response.body?.cancel().catch(() => {});
    throw new ReadError(response.status === 200
      ? "The host offered the full file. The download was stopped."
      : `HTTP ${response.status}. The host didn’t return a block.`);
  }

  // Cross-origin requests don't always expose Content-Range. Count the body
  // in every case and stop immediately if it grows beyond the requested block.
  const range = response.headers.get("Content-Range");
  const length = response.headers.get("Content-Length");
  const reader = response.body.getReader();
  const mismatch = new ReadError("The response didn’t match the requested block.");
  let received = 0;
  try {
    if ((range !== null && range !== `bytes ${atlasRange}/${file.size}`) ||
        (length !== null && Number(length) !== atlasBlockBytes)) throw mismatch;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > atlasBlockBytes) throw mismatch;
    }
    if (received !== atlasBlockBytes) throw mismatch;
    return { received, size: file.size as number };
  } finally {
    void reader.cancel().catch(() => {});
  }
}

export function connectRangeExample(root: HTMLElement) {
  if (!window.fetch || !window.ReadableStream || !window.AbortController) return;
  const button = root.querySelector("button")!;
  const label = button.textContent;
  const title = root.querySelector("strong")!;
  const detail = root.querySelector("span")!;
  const update = (state: string, message: string, description: string) => {
    root.dataset.state = state;
    title.textContent = message;
    detail.textContent = description;
  };
  root.querySelector<HTMLElement>("[data-activate]")!.hidden = false;
  update("ready", "", "To fetch a block, your browser reads the Atlas file list and requests bytes 0–131,071.");
  button.addEventListener("click", async () => {
    if (root.dataset.state === "loading") return;
    button.setAttribute("aria-disabled", "true");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    update("loading", "Reading from math.treedb.dev…", "Range: bytes=" + atlasRange);
    try {
      const { received, size } = await readAtlasBlock(controller.signal);
      const fraction = (received / size).toLocaleString("en-US", { style: "percent", maximumSignificantDigits: 2 });
      update("success", `HTTP 206 · ${received.toLocaleString("en-US")} bytes received`,
        `Requested bytes 0–131,071 · ${fraction} of a ${size.toLocaleString("en-US")}-byte file.`);
      button.textContent = label;
    } catch (error) {
      const reason = controller.signal.aborted ? "The request timed out." :
        error instanceof ReadError ? error.message : "Couldn’t reach the Atlas. Check your connection.";
      update("error", "Block unavailable", reason);
      button.textContent = "Retry fetch (128 KiB)";
    } finally {
      clearTimeout(timeout);
      button.removeAttribute("aria-disabled");
    }
  });
}
