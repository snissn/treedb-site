// Export the live homepage artwork and headline, without adding a preview route.
import assert from "node:assert/strict";
import { once } from "node:events";
import { writeFile } from "node:fs/promises";
import { launchBrowser, server } from "./preview-server.mjs";

const browser = await launchBrowser();
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = `http://127.0.0.1:${server.address().port}`;
  const viewport = { width: 1200, height: 630 };
  const page = await browser.newPage({ viewport, colorScheme: "dark", reducedMotion: "reduce" });
  page.setDefaultTimeout(8000);
  await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  assert.equal((await page.goto(origin + "/agent-home/")).status(), 200);
  await page.locator(".intro h1 br").evaluate(br => br.replaceWith(" "));
  await page.addStyleTag({ content: `
    header, .hero { border: 0; }
    header { position: absolute; left: 62px; top: 56px; z-index: 2; }
    .topbar { margin: 0; min-height: 0; }
    .brand { font-size: 44px; gap: 12px; }
    .brand svg { width: 58px; height: 58px; }
    .topbar > :not(.brand), .intro > :not(.eyebrow, h1), main > :not(.hero), footer { display: none; }
    .hero .rail { height: 630px; margin: 0; padding: 184px 0 0 64px; }
    .intro { width: 600px; }
    .intro .eyebrow { font-size: 21px; gap: 16px; }
    .intro .eyebrow::before { width: 34px; height: 22px; }
    h1 { font-size: 68px; line-height: 1.04; margin: 24px 0 0; text-wrap: balance; }
    .field { width: 1060px; left: 858px; top: 334px; }
  ` });
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(face => face.status === "loaded").map(face => face.family);
  });
  for (const family of ["Space Grotesk", "IBM Plex Mono"]) assert.ok(loaded.includes(family), family);
  const title = page.locator(".intro h1");
  assert.equal(await title.textContent(), "Commit-exact code review for your AI agents.");
  const box = await title.boundingBox();
  assert.ok(box.height < 300 && box.y + box.height < viewport.height - 40, "Preview headline must fit");
  assert.ok(await page.locator(".tree-scene").isVisible());
  const png = await page.screenshot();
  await writeFile(new URL("../public/agent-home/share.png", import.meta.url), png);
  console.log(`agent-home/share.png  ${png.length} bytes`);
} finally {
  server.close();
  await browser.close();
}
