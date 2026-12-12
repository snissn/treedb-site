import assert from "node:assert/strict";
import { clients, cliInstall, setupScope } from "../src/data/setup.ts";
import { example, trial } from "../src/data/agents.mjs";
import { prompts, servers } from "../src/content/agent-examples.ts";
import { presets, lightPresets } from "../public/agent-palette/theme.js";

async function checkLayout(page, theme) {
  const result = await page.evaluate(() => {
    const root = document.documentElement;
    const clipped = [...document.querySelectorAll("button, pre, .table-wrap, .workbench, .actions, .topbar")]
      .filter(node => node.offsetWidth && node.scrollWidth > node.clientWidth + 1)
      .map(node => node.id || node.className || node.nodeName);
    if (Math.max(root.scrollWidth, document.body.scrollWidth) > innerWidth) clipped.push("page");
    return {
      theme: root.dataset.theme,
      canvas: getComputedStyle(root).getPropertyValue("--bg").trim(),
      meta: document.querySelector('meta[name="theme-color"]').content,
      icon: new URL(document.querySelector('link[rel="icon"]').href).pathname,
      clipped,
    };
  });
  const canvas = (theme === "light" ? lightPresets : presets).cyber.canvas;
  assert.deepEqual(result, { theme, canvas, meta: canvas, icon: "/favicon-" + theme + ".svg", clipped: [] },
    theme + " at " + page.viewportSize().width + "px");
}

async function checkWorkbench(page) {
  const el = selector => page.locator(selector);
  const copy = async (button, expected) => {
    await page.evaluate(() => { window.copied = null; });
    await button.click();
    assert.equal(await button.innerText(), "Copied");
    assert.equal(await page.evaluate(() => window.copied), expected);
  };
  const samples = el("#public-search .code-sample");
  for (const [index, code] of [cliInstall, trial.query].entries()) {
    assert.equal(await samples.nth(index).locator("pre").textContent(), code);
    await copy(samples.nth(index).getByRole("button"), code);
  }
  assert.equal(await el("#public-search strong").last().innerText(), trial.symbol);
  assert.ok((await el("#setup").innerText()).includes(setupScope));
  await el("#agents-tab-claude").press("ArrowRight");
  assert.ok(await el("#agents-tab-codex:focus").count());
  assert.ok(page.url().endsWith("#agents-codex"));
  for (const client of clients) {
    const tab = el("#agents-tab-" + client.id);
    await tab.click();
    const panel = el("#agents-" + client.id);
    assert.equal(await tab.getAttribute("aria-selected"), "true");
    assert.ok(await panel.isVisible());
    assert.equal(await panel.locator("pre").textContent(), client.code);
    await copy(el("#setup [data-copy-active]"), client.code);
    await copy(panel.locator("[data-copy-text]"), client.prompt);
  }
  for (const prompt of prompts) {
    await el("#try-tab-" + prompt.id).click();
    await copy(el("#how-it-works [data-copy-active]"), prompt.code);
  }
  await el("#search-skill details").first().locator("summary").press("Enter");
  const before = page.url();
  await el("#qs-tab-memory").press("Enter");
  await copy(el("#search-skill [data-copy-active]"), servers.memory.code);
  assert.equal(before, page.url(), "Quickstart should leave the deep link intact");
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => { throw Error("Blocked"); };
    document.execCommand = () => false;
  });
  const failed = samples.first().getByRole("button");
  await failed.press("Enter");
  assert.equal(await failed.innerText(), "Copy failed");
  assert.ok(await failed.evaluate(node => node === document.activeElement));
  assert.equal(await samples.first().locator("pre").textContent(), cliInstall);
}

export async function checkAgentHome(browser, url) {
  const origin = new URL(url).origin;
  const errors = [];
  const open = async (options = {}) => {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 }, colorScheme: "light", reducedMotion: "reduce", ...options,
    });
    page.setDefaultTimeout(6000);
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => { if (response.status() >= 400) errors.push(response.url()); });
    await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    return page;
  };
  const page = await open();
  const el = selector => page.locator(selector);
  const mode = el("[data-agent-mode]");
  try {
    await page.addInitScript(() => {
      localStorage.setItem("treedb.ai.palette.v1", JSON.stringify({ mode: "light", preset: "midnight" }));
      Object.defineProperty(navigator, "clipboard", { value: { async writeText(text) { window.copied = text; } } });
    });
    assert.equal((await page.goto(url)).status(), 200);
    await page.evaluate(() => document.fonts.ready);
    await checkLayout(page, "dark");
    assert.deepEqual(await el(".trace li a").evaluateAll(nodes => nodes.map(n => n.href)), example.steps.map(s => s.href));
    await page.keyboard.press("Tab");
    assert.ok(await el(".skip-link:focus").count());
    await page.keyboard.press("Enter");
    assert.ok(await el("main:focus").count());
    await mode.press("Enter");
    assert.equal(await mode.getAttribute("aria-label"), "Switch to dark mode");
    assert.equal(await page.evaluate(() => localStorage.getItem("treedb-theme")), "light");
    await page.reload();
    await checkLayout(page, "light");
    await page.emulateMedia({ colorScheme: "dark" });
    await checkLayout(page, "light");
    await mode.click();
    await page.reload();
    assert.equal(await page.evaluate(() => localStorage.getItem("treedb-theme")), "dark");
    await checkLayout(page, "dark");
    await page.evaluate(() => localStorage.setItem("treedb-theme", "broken"));
    await page.goto(url + "#agents-pi");
    await page.reload();
    await checkLayout(page, "dark");
    assert.ok(await el("#agents-pi").isVisible());
    await page.goto(url);
    await el('.actions a[href="#public-search"]').click();
    assert.ok(page.url().endsWith("#public-search"));
    await checkWorkbench(page);
    await el("#multi-agent-coordination summary").click();
    for (const theme of ["dark", "light"]) {
      if (theme === "light") await mode.click();
      for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: 844 });
        await checkLayout(page, theme);
      }
    }
    const menu = el("[data-nav-toggle]");
    await menu.press("Space");
    await page.keyboard.press("Tab");
    assert.ok(await el('#site-nav a[href="#public-search"]:focus').count());
    await page.keyboard.press("Escape");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    assert.ok(await menu.evaluate(node => document.activeElement === node));
    await menu.click();
    await el('#site-nav a[href="#setup"]').click();
    assert.ok(page.url().endsWith("#setup"));
    assert.ok(await el("#site-nav").isHidden());
  } finally {
    await page.close();
  }

  const blocked = await open();
  try {
    await blocked.addInitScript(() => Object.defineProperty(window, "localStorage", {
      get() { throw new Error("Storage unavailable"); },
    }));
    await blocked.goto(url);
    await checkLayout(blocked, "dark");
    await blocked.locator("[data-agent-mode]").click();
    await checkLayout(blocked, "light");
  } finally {
    await blocked.close();
  }

  const plain = await open({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    await plain.goto(url);
    await checkLayout(plain, "dark");
    for (const { id, code } of clients) {
      const pre = plain.locator("#agents-" + id + " pre");
      assert.ok(await pre.isVisible(), "Missing setup without JS for " + id);
      assert.equal(await pre.textContent(), code);
    }
    assert.ok(await plain.locator('footer a[href="/agents.md"]').isVisible());
    assert.ok(await plain.locator('#setup a[href="https://treedb.dev/docs#install"]').isVisible());
    assert.equal(await plain.locator("button:visible").count(), 0);
  } finally {
    await plain.close();
  }
  assert.deepEqual(errors, [], "Unexpected agent page errors");
  console.log("Agent home checks passed for content, navigation, modes, setup, clipboard and script-free access");
}
