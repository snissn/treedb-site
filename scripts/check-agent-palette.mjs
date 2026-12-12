import assert from "node:assert/strict";
import { clients, syncRegistry } from "../src/data/setup.ts";
import { example } from "../src/data/agents.mjs";
import { accentText, cssText, lightPresets, presets } from "../public/agent-palette/theme.js";
import { collections, defaultCollection } from "../public/palette-colors.js";

async function checkWidths(page) {
  for (const width of [1440, 1280, 960, 768, 421, 390, 381, 366, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const issues = await page.evaluate(() => {
      const clipped = [...document.querySelectorAll(".topbar, .swatch, .hex-row, .view-switch, .specimen, dialog, button, input, code")]
        .filter(node => node.clientWidth && node.scrollWidth > node.clientWidth + 1)
        .map(node => node.id || node.className || node.nodeName);
      if (document.documentElement.scrollWidth > innerWidth) clipped.push("page");
      return clipped;
    });
    assert.deepEqual(issues, [], "Clipped at " + width + "px");
  }
  await page.setViewportSize({ width: 1280, height: 800 });
}

export async function checkPaletteDialogs(browser, url) {
  const page = await browser.newPage();
  const compare = page.locator("#compare");
  const dialog = page.locator("#comparison");
  const css = page.locator("#export");
  const commands = dialog.locator('[data-compare="draft"] [data-view="terminal"] [data-copy-commands]');
  const fallback = page.locator("#copy-fallback");
  const text = fallback.locator("textarea");
  // HTMLElement.click() models a WebKit pointer click without implicit button focus.
  const activate = button => button.evaluate(node => node.click());
  const focused = button => button.evaluate(node => document.activeElement === node);
  const denyLast = () => page.evaluate(() => window.pendingCopies.pop()(new Error("Denied")));
  const escape = () => page.keyboard.press("Escape");
  page.setDefaultTimeout(5000);
  try {
    await page.addInitScript(() => {
      window.pendingCopies = [];
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: () => new Promise((_, reject) => window.pendingCopies.push(reject)) },
      });
    });
    await page.goto(url);
    await page.locator("#hex-primary").focus();
    await activate(compare);
    await escape();
    assert.ok(await focused(compare), "Escape should return focus to Compare");
    await page.keyboard.press(browser.browserType().name() === "webkit" ? "Alt+Tab" : "Tab");
    assert.ok(await focused(css));

    await page.locator("#hex-primary").focus();
    await activate(css);
    await denyLast();
    assert.equal(await text.inputValue(), cssText(presets.cyber));
    assert.ok(await text.evaluate(node => node.selectionStart === 0 && node.selectionEnd === node.value.length));
    await escape();
    assert.ok(await focused(css), "Escape should return focus to Copy CSS");

    await compare.click();
    await activate(commands);
    await denyLast();
    assert.equal(await text.inputValue(), syncRegistry + "\ntreedb-repo-mcp repos status");
    await fallback.locator("form button").click();
    assert.ok(await focused(commands), "The nested copy button should regain focus inside Compare");

    await activate(commands);
    await dialog.locator("form button").click();
    await denyLast();
    assert.ok(await fallback.isHidden());
    assert.ok(await focused(compare));

    // A later comparison, even with the very same DOM button, is a new interaction.
    await compare.click();
    await commands.focus();
    await activate(commands);
    await escape();
    await compare.click();
    await commands.focus();
    await denyLast();
    assert.ok(await fallback.isHidden());
    assert.ok(await focused(commands));
    await escape();

    // Reject out of order. The older copy must leave the current selection intact.
    await activate(css);
    await activate(page.locator('[data-role="primary"] button'));
    await denyLast();
    await denyLast();
    assert.equal(await text.inputValue(), presets.cyber.primary.toUpperCase());
    assert.ok(await focused(text));
    assert.ok(await text.evaluate(node => node.selectionStart === 0 && node.selectionEnd === node.value.length));
    await escape();
    assert.ok(await focused(page.locator('[data-role="primary"] button')));
  } finally {
    await page.close();
  }
}

export async function checkAgentPalette(browser, url) {
  await checkPaletteDialogs(browser, url);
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
    const components = el('.preview [data-tab="components"]');
    const typography = el('.preview [data-tab="type"]');
    assert.equal(await components.count(), 1, "Components preview missing");
    assert.equal(await typography.count(), 1, "Type preview missing");
    await components.press("Space");
    const controls = live.locator('[data-view="components"]');
    assert.ok(await controls.isVisible());
    assert.equal(await components.evaluate(node => getComputedStyle(node).outlineWidth), "2px");
    assert.equal(await controls.getByRole("button", { name: "Disabled" }).isDisabled(), true);
    assert.ok(await controls.getByLabel("Focus example").isVisible());
    await checkWidths(page);
    await primary.fill("#2233aa");
    await key("Enter");
    assert.equal(await controls.locator("[data-show-search]").evaluate(node => getComputedStyle(node).backgroundColor), "rgb(34, 51, 170)");
    await controls.getByRole("button", { name: "Copy path" }).click();
    assert.equal(await copied(), example.steps[0].code);
    await controls.locator("[data-show-search]").click();
    assert.ok(await live.locator('input[type="search"]:focus').count());
    await el("#reset").click();
    await typography.press("Enter");
    const face = live.getByLabel("Typeface");
    const headingFont = selector => el(selector + " .sample-title").evaluate(node => getComputedStyle(node).fontFamily.replaceAll('"', ''));
    assert.match(await headingFont(".preview"), /Space Grotesk/);
    await face.selectOption("system");
    assert.match(await live.locator("[data-pairing]").textContent(), /System mono/);
    await checkWidths(page);
    assert.match(await headingFont(".preview"), /^system-ui/);
    await el("#compare").click();
    assert.match(await headingFont('[data-example="reference"]'), /^Source Sans Pro,/);
    assert.match(await headingFont('[data-example="draft"]'), /^system-ui/);
    await el('#comparison [data-typeface]').selectOption("geometric");
    assert.match(await headingFont('[data-example="reference"]'), /^Source Sans Pro,/);
    assert.match(await headingFont('[data-example="draft"]'), /Space Grotesk/);
    assert.equal(await face.inputValue(), "geometric");
    assert.match(await live.locator("[data-pairing]").textContent(), /IBM Plex Mono/);
    await checkWidths(page);
    await key("Escape");
    await el("#undo").click();
    assert.equal(await face.inputValue(), "system");
    await el("#export").click();
    assert.equal(await copied(), cssText({ ...presets.cyber, type: "system" }));
    await el("#switch-mode").click();
    assert.equal(await face.inputValue(), "geometric");
    await face.selectOption("source");
    await checkWidths(page);
    await components.click();
    await checkWidths(page);
    await el("#compare").click();
    await checkWidths(page);
    await key("Escape");
    await page.reload();
    assert.equal(await face.inputValue(), "source");
    await el("#reset").click();
    await el("#switch-mode").click();
    assert.equal(await face.inputValue(), "system");
    await el("#reset").click();
    await page.reload();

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
    await live.locator(".client select").selectOption("pi");
    await live.locator('[data-view="setup"] [data-copy-commands]').click();
    assert.equal(await copied(), clients.find(client => client.id === "pi").code);

    await el("#compare").click();
    const dialog = el("#comparison");
    const checkReference = async index => {
      const palette = collections[defaultCollection];
      const [canvas, , surface, text] = palette.paper[index].split(" ");
      const colors = await dialog.locator('[data-compare="reference"]').evaluate(node =>
        ["--bg", "--surface", "--text", "--accent", "--accent-secondary", "--accent-red"]
          .map(token => node.style.getPropertyValue(token).trim()));
      assert.deepEqual(colors, [canvas, surface, text, ...[palette.green, palette.blue, palette.red].map(row => row[index].split(" ")[0])]);
      assert.equal(await dialog.locator('[data-compare="draft"]').evaluate(node =>
        node.style.getPropertyValue("--accent-secondary").trim()), "#abcdff");
    };
    assert.deepEqual(await dialog.locator(".client select").evaluateAll(nodes => nodes.map(n => n.value)), ["pi", "pi"]);
    await checkReference(3);
    await el("#reference-mode").selectOption("light");
    await checkReference(2);
    await dialog.locator('[data-tab="search"]').click();
    await dialog.locator('input[type="search"]').first().fill("compact_storage");
    assert.equal(await dialog.locator("li:visible").count(), 2);
    await key("Tab"); // Escape in a native search input clears the filter first.
    await key("Escape");
    assert.ok(await el("#compare:focus").count());
    assert.equal(await live.locator("li:visible").count(), 1);
    await live.locator('input[type="search"]').fill("unmatched");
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
    assert.equal(await face.inputValue(), "geometric");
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
    await page.route("**/*.woff2", route => route.abort());
    await page.reload();
    await typography.click();
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await live.getByText("Find every caller.").isVisible());
    await face.selectOption("system");
    assert.match(await headingFont(".preview"), /^system-ui/);
    await checkWidths(page);
    assert.deepEqual(errors, []);
    console.log("Agent palette checks passed for layout, keyboard, persistence, comparison and clipboard");
  } finally {
    await page.close();
  }
}
