// Export the catalog’s actual component. The deployed site never needs a browser to build.
import assert from "node:assert/strict";
import { once } from "node:events";
import { writeFile } from "node:fs/promises";
import { previews } from "../src/data/share.mjs";
import { launchBrowser, server } from "./preview-server.mjs";

const browser = await launchBrowser();
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = `http://127.0.0.1:${server.address().port}`;
  const viewport = { width: 1200, height: 630 };
  const page = await browser.newPage({ viewport, colorScheme: "light" });
  page.setDefaultTimeout(8000);
  await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await page.goto(origin + "/palette/");
  await page.locator("#share-previews").evaluate(el => { el.open = true; });
  await page.addStyleTag({ content: `
    .share-preview { display: none; }
    .share-preview[data-export] {
      display: block; position: fixed; inset: 0; z-index: 1000;
      width: 1200px; height: 630px; outline: none;
    }` });
  for (const { image, lines } of previews) {
    const card = page.locator(`.share-preview[data-image="${image}"]`);
    await card.evaluate(el => el.setAttribute("data-export", ""));
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await card.locator("strong span").allTextContents(), lines);
    assert.deepEqual(await card.boundingBox(), { x: 0, y: 0, ...viewport });
    const gap = await card.evaluate(el => {
      const title = el.querySelector("strong").getBoundingClientRect();
      return el.querySelector("svg").getBoundingClientRect().left - title.right;
    });
    assert.ok(gap >= 16, image + " needs space between the title and logo");
    const png = await page.screenshot();
    await writeFile(new URL("../public/" + image, import.meta.url), png);
    console.log(`${image}  ${png.length} bytes`);
    await card.evaluate(el => el.removeAttribute("data-export"));
  }
} finally {
  server.close();
  await browser.close();
}
