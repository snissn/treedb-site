import assert from "node:assert/strict";
import { clients, syncRegistry } from "../src/data/setup.ts";
import { accentText, cssText, lightPresets, presets } from "../public/agent-palette/theme.js";

async function checkWidths(page) {
  for (const width of [1440, 1280, 960, 768, 390, 381, 366, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const issues = await page.evaluate(() => {
      const clipped = [...document.querySelectorAll(".topbar, .swatch, .hex-row, .specimen, button, input, code")]
        .filter(node => node.clientWidth && node.scrollWidth > node.clientWidth + 1)
        .map(node => node.id || node.className || node.nodeName);
      if (document.documentElement.scrollWidth > innerWidth) clipped.push("page");
      return clipped;
    });
    assert.deepEqual(issues, [], "Clipped at " + width + "px");
  }
  await page.setViewportSize({ width: 1280, height: 800 });
}

export async function checkAgentPalette(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.route("**/*", route => new URL(route.request().url()).origin === new URL(url).origin ? route.continue() : route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true, value: { async writeText(text) { window.copied = text; } },
    });
  });
  const el = selector => page.locator(selector);
  const live = el('[data-example="live"]');
  const primary = el("#hex-primary");
  const copied = () => page.evaluate(() => window.copied);
  const key = value => page.keyboard.press(value);
  page.setDefaultTimeout(5000);
  try {
    assert.equal((await page.goto(url)).status(), 200);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await el("h1").innerText(), "Cyber Neon");
    assert.equal(await el("html").getAttribute("data-theme"), "dark");
    assert.equal(await el(".swatch").count(), 6);
    await checkWidths(page);

    await key("Tab");
    assert.ok(await el(".skip:focus").count());
    await key("Enter");
    assert.ok(await el("#tokens:focus").count());
    await key("Tab");
    await key("Space");
    assert.equal(await el("#contrast").getAttribute("aria-expanded"), "true");
    assert.equal(await el("#readings td[data-pass=true]").count(), 8);
    assert.equal(await el('[data-ratio="label-fill"]').getAttribute("data-pass"), "true");
    await key("Tab");
    assert.equal(await el(".chip:focus-within").evaluate(node => getComputedStyle(node).outlineWidth), "2px");
    await key("Tab");
    assert.ok(await primary.evaluate(node => document.activeElement === node));
    await primary.fill("000");
    await key("Enter");
    assert.equal(await primary.inputValue(), "#000000");
    assert.equal(await el("#contrast").getAttribute("data-pass"), "false");
    assert.equal(await el("#readings td[data-pass=false]").count(), 2);
    assert.equal(await page.evaluate(() => document.documentElement.style.getPropertyValue("--control")), presets.cyber.primary);
    await primary.fill("#aaddef");
    await key("Escape");
    assert.equal(await primary.inputValue(), "#000000");
    await primary.fill("wrong");
    await key("Tab");
    assert.match(await el("#message").textContent(), /restored/);
    assert.equal(await primary.inputValue(), "#000000");
    await el("#undo").click();
    assert.equal(await primary.inputValue(), "#72FF48");
    await el("#contrast").click();

    await primary.fill("#ffeedd");
    await page.reload();
    assert.equal(await primary.inputValue(), "#FFEEDD");
    await el("#reset").click();
    await el('[data-role="secondary"] [type="color"]').fill("#abcdff");
    await el("#glow").press("ArrowRight");
    assert.equal(await el("#hex-secondary").inputValue(), "#ABCDFF");
    assert.equal(await el("output[for=glow]").textContent(), "66%");
    await el('[data-preset="midnight"]').click();
    assert.equal(await el("#glow").inputValue(), "15");
    await el('[data-preset="overdrive"]').click();
    await page.reload();
    assert.equal(await el("h1").innerText(), "Overdrive");
    await el('[data-preset="cyber"]').click();
    await el("#reset").click();
    assert.equal(await el("#glow").inputValue(), "65");
    await el("#undo").click();
    assert.equal(await el("#glow").inputValue(), "66");
    assert.equal(await page.evaluate(() => localStorage.getItem("treedb-theme")), null);

    await el("#export").click();
    assert.equal(await copied(), cssText({ ...presets.cyber, glow: 66, secondary: "#abcdff" }));
    await el('[data-role="secondary"] button').click();
    assert.equal(await copied(), "#ABCDFF");
    await live.locator('[data-view="terminal"] [data-copy-commands]').click();
    assert.equal(await copied(), syncRegistry + "\ntreedb-repo-mcp repos status");
    await live.locator("[data-connect]").click();
    await live.locator("select").selectOption("pi");
    await live.locator('[data-view="setup"] [data-copy-commands]').click();
    assert.equal(await copied(), clients.find(client => client.id === "pi").code);

    await el("#compare").click();
    const dialog = el("#comparison");
    assert.deepEqual(await dialog.locator(".client select").evaluateAll(nodes => nodes.map(n => n.value)), ["pi", "pi"]);
    await el("#reference-mode").selectOption("light");
    await dialog.locator('[data-tab="search"]').click();
    await dialog.locator("input").first().fill("compact_storage");
    assert.equal(await dialog.locator("li:visible").count(), 2);
    await key("Tab"); // Escape in a native search input clears the filter first.
    await key("Escape");
    assert.ok(await el("#compare:focus").count());
    assert.equal(await live.locator("li:visible").count(), 1);
    await live.locator("input").fill("unmatched");
    assert.match(await live.locator("[data-result-count]").textContent(), /No matches/);

    // The original on-disk shape had only active and drafts.
    await page.evaluate(() => {
      localStorage.setItem("treedb-theme", "dark");
      localStorage.setItem("treedb.ai.palette.v1", JSON.stringify({
        active: "cyber", drafts: { cyber: { primary: "#00ff77", glow: 17, secondary: "#abcdff" } },
      }));
    });
    await page.reload();
    assert.equal(await primary.inputValue(), "#00FF77");
    const toggle = el("#switch-mode");
    assert.equal(await toggle.getAttribute("aria-label"), "Switch to light mode");
    await toggle.press("Space");
    assert.equal(await toggle.getAttribute("aria-label"), "Switch to dark mode");
    assert.equal(await el("html").getAttribute("data-theme"), "light");
    assert.equal(await el("html").evaluate(node => getComputedStyle(node).colorScheme), "light");
    assert.equal(await el("#hex-canvas").inputValue(), "#F4F9FC");
    assert.equal(await primary.inputValue(), "#72FF48");
    assert.equal(await el("#primary-text").textContent(), accentText(lightPresets.cyber).toUpperCase());
    assert.equal(await el("#contrast").getAttribute("data-pass"), "true");
    assert.ok(await el("#undo").isHidden());
    await checkWidths(page);
    await el("#export").click();
    assert.equal(await copied(), cssText(lightPresets.cyber));
    await el("#compare").click();
    assert.equal(await el("#reference-mode").inputValue(), "light");
    assert.ok(await dialog.locator(":focus").count());
    await page.evaluate(() => document.querySelector("#switch-mode").focus());
    assert.ok(await dialog.locator(":focus").count(), "The page behind a modal is inert");
    await key("Tab");
    assert.ok(await dialog.locator("[data-tab]:focus").count());
    await key("Shift+Tab");
    assert.ok(await dialog.locator(":focus").count());
    await el("#reference-mode").selectOption("dark");
    assert.equal(await dialog.locator('[data-compare="draft"]').evaluate(node => getComputedStyle(node).colorScheme), "light");
    await key("Escape");
    await el("#hex-secondary").fill("#fff");
    await key("Enter");
    assert.equal(await el("#contrast").getAttribute("data-pass"), "false");
    await toggle.press("Enter");
    assert.equal(await el("#glow").inputValue(), "17");
    assert.equal(await el("#hex-secondary").inputValue(), "#ABCDFF");
    assert.ok(await el("#undo").isHidden());
    await toggle.click();
    await el("#undo").click();
    assert.equal(await el("#hex-secondary").inputValue(), "#006A99");
    await el("#glow").press("ArrowRight");
    await page.reload();
    assert.equal(await el("html").getAttribute("data-theme"), "light");
    assert.equal(await page.evaluate(() => localStorage.getItem("treedb-theme")), "dark");
    assert.equal(await el("#glow").inputValue(), "29");
    await el("#reset").click();
    assert.equal(await el("#glow").inputValue(), "28");
    await toggle.click();
    assert.equal(await primary.inputValue(), "#00FF77");
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
    await el("#export").click();
    assert.match(await el("#copy-fallback textarea:visible").inputValue(), /--accent-secondary: #abcdff/);
    await key("Escape");
    await page.evaluate(() => localStorage.setItem("treedb.ai.palette.v1", "{broken"));
    await page.reload();
    assert.equal(await primary.inputValue(), "#72FF48");
    await page.addInitScript(() => Object.defineProperty(window, "localStorage", {
      get() { throw new Error("Storage disabled"); },
    }));
    await page.reload();
    await toggle.click();
    assert.equal(await el("#hex-canvas").inputValue(), "#F4F9FC");
    assert.match(await el("#message").textContent(), /Storage unavailable/);
    await el("#glow").press("ArrowRight");
    assert.equal(await el("#glow").inputValue(), "29");
    assert.deepEqual(errors, []);
    console.log("Agent palette checks passed for layout, keyboard, persistence, comparison and clipboard");
  } finally {
    await page.close();
  }
}
