(() => {
  // 0. Theme Toggle (follows OS prefers-color-scheme by default; click flips Light / Dark)
  const THEME_KEY = "treedb-theme";
  const themeToggles = Array.from(document.querySelectorAll("[data-theme-toggle]"));
  const favicon = document.querySelector('link[rel="icon"][data-light][data-dark]');
  const metaTheme = document.querySelector('meta[name="theme-color"][data-light][data-dark]');
  const themeMq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  const getOsTheme = () => (themeMq && themeMq.matches ? "dark" : "light");

  const readStoredTheme = () => {
    try {
      const val = window.localStorage.getItem(THEME_KEY);
      return val === "light" || val === "dark" ? val : null;
    } catch {
      return null;
    }
  };

  let syncPalette = null;

  const applyTheme = (theme) => {
    const effective = theme === "dark" ? "dark" : "light";
    const root = document.documentElement;
    root.dataset.theme = effective;
    root.style.colorScheme = effective;
    if (favicon) favicon.href = favicon.dataset[effective];
    if (metaTheme) metaTheme.setAttribute("content", metaTheme.dataset[effective]);
    const nextLabel = effective === "dark" ? "Switch to light mode" : "Switch to dark mode";
    themeToggles.forEach((btn) => {
      btn.setAttribute("aria-label", nextLabel);
      btn.setAttribute("title", nextLabel);
    });
    if (typeof syncPalette === "function") {
      syncPalette(effective);
    }
  };

  if (themeToggles.length > 0) {
    const syncTheme = () => applyTheme(readStoredTheme() || getOsTheme());
    syncTheme();

    themeToggles.forEach((btn) => {
      btn.addEventListener("click", () => {
        const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
        const next = current === "dark" ? "light" : "dark";
        try {
          if (next === getOsTheme()) {
            window.localStorage.removeItem(THEME_KEY);
          } else {
            window.localStorage.setItem(THEME_KEY, next);
          }
        } catch {
          // Storage unavailable
        }
        applyTheme(next);
      });
    });

    if (themeMq && typeof themeMq.addEventListener === "function") {
      themeMq.addEventListener("change", () => {
        if (!readStoredTheme()) {
          applyTheme(getOsTheme());
        }
      });
    }

    window.addEventListener("storage", (ev) => {
      if (ev.key === THEME_KEY || ev.key === null) {
        syncTheme();
      }
    });
  }

  // 0b. Mobile Navigation Drawer Toggle (< 1080px, zero-motion)
  const navToggle = document.querySelector("[data-nav-toggle]");
  const siteNav = document.getElementById("site-nav");
  if (navToggle && siteNav) {
    const setNavOpen = (open) => {
      if (open) {
        siteNav.style.setProperty("--menu-top", `${siteNav.parentElement.getBoundingClientRect().bottom}px`);
        siteNav.scrollTop = 0;
      }
      siteNav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    navToggle.addEventListener("click", () => {
      setNavOpen(!siteNav.classList.contains("is-open"));
    });
    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });
    const dismissOutside = ({ target }) => {
      if (siteNav.classList.contains("is-open") && !siteNav.contains(target) && !navToggle.contains(target)) {
        setNavOpen(false);
      }
    };
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("pointerdown", dismissOutside);
    window.matchMedia("(min-width: 1080px)").addEventListener("change", () => setNavOpen(false));
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && siteNav.classList.contains("is-open")) {
        setNavOpen(false);
        navToggle.focus();
      }
    });
  }

  const currentHash = () => {
    try {
      return decodeURIComponent(window.location.hash.replace(/^#/, ""));
    } catch {
      return window.location.hash.replace(/^#/, "");
    }
  };

  const setHash = (id, push = false) => {
    if (!window.history || typeof window.history.replaceState !== "function") return;
    const next = id ? `#${encodeURIComponent(id)}` : `${window.location.pathname}${window.location.search}`;
    if (push) window.history.pushState(null, "", next);
    else window.history.replaceState(null, "", next);
  };

  function wireTablistKeyboard(tabs, onSelect) {
    tabs.forEach((tab, idx) => {
      tab.addEventListener("keydown", (ev) => {
        let nextIdx = -1;
        if (ev.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
        else if (ev.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (ev.key === "Home") nextIdx = 0;
        else if (ev.key === "End") nextIdx = tabs.length - 1;
        if (nextIdx === -1) return;
        ev.preventDefault();
        tabs[nextIdx].focus({ preventScroll: tabs[nextIdx].hasAttribute("data-suite-filter") });
        onSelect(tabs[nextIdx]);
      });
    });
  }

  // 1. Interactive Tabbed Workbenches (instant switching, zero motion, WAI-ARIA tablist + deep-linkable)
  const copyFeedback = new WeakMap();
  const workbenchActivators = [];
  document.querySelectorAll("[data-workbench]").forEach((wb) => {
    const buttons = Array.from(wb.querySelectorAll("[role='tab']"));
    const panels = Array.from(wb.querySelectorAll("[role='tabpanel']"));
    const copyBtn = wb.querySelector("[data-copy-active]");
    const panelIds = new Set(panels.map((p) => p.id).filter(Boolean));

    const activate = (targetId, updateHash) => {
      if (!targetId || !panelIds.has(targetId)) return false;
      copyFeedback.get(copyBtn)?.();
      buttons.forEach((btn) => {
        const active = btn.getAttribute("aria-controls") === targetId;
        btn.setAttribute("aria-selected", active ? "true" : "false");
        btn.setAttribute("tabindex", active ? "0" : "-1");
        if (active && copyBtn) {
          const label = btn.closest('[role="tablist"]').getAttribute("aria-label");
          copyBtn.setAttribute("aria-label", `${copyBtn.textContent.trim()} · ${label} · ${btn.textContent.trim()}`);
        }
      });
      panels.forEach((panel) => {
        const active = panel.id === targetId;
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
      });
      if (updateHash) setHash(targetId);
      return true;
    };

    // Initialize roving tabindex & hidden state
    const initialBtn = buttons.find((b) => b.getAttribute("aria-selected") === "true") || buttons[0];
    if (initialBtn) {
      activate(initialBtn.getAttribute("aria-controls"), false);
    }

    workbenchActivators.push((id) => {
      if (!activate(id, false)) return false;
      // The browser can scroll to the panel again after load. Include its
      // heading and controls even when the tab list wraps onto several lines.
      const panel = document.getElementById(id);
      panel.style.scrollMarginTop = `${panel.getBoundingClientRect().top - wb.getBoundingClientRect().top}px`;
      wb.scrollIntoView();
      return true;
    });

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => activate(btn.getAttribute("aria-controls"), !wb.hasAttribute("data-no-hash")));
    });

    wireTablistKeyboard(buttons, (btn) => activate(btn.getAttribute("aria-controls"), !wb.hasAttribute("data-no-hash")));

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const activePanel = wb.querySelector(".tab-panel.is-active [data-copy-source], .tab-panel.is-active pre");
        if (!activePanel) return;
        const text = (activePanel.getAttribute("data-copy-source") || activePanel.textContent || "").trim();
        await copyText(text, copyBtn);
      });
    }
  });

  // 2. Direct Copy Buttons (CLI installer, llms.txt prompt, commands, target blocks)
  document.querySelectorAll("[data-copy-text]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy-text") || "";
      await copyText(text, btn);
    });
  });

  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-target");
      const el = targetId ? document.getElementById(targetId) : null;
      if (!el) return;
      await copyText(el.innerText.trim(), btn);
    });
  });

  async function writeClipboard(text) {
    let ok = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      const ta = document.createElement("textarea");
      const focused = document.activeElement;
      try {
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      } finally {
        ta.remove();
        focused?.focus({ preventScroll: true });
      }
    }
    return ok;
  }

  async function copyText(text, btn) {
    copyFeedback.get(btn)?.();
    const label = btn.textContent;
    const name = btn.getAttribute("aria-label");
    let timer;
    const reset = () => {
      window.clearTimeout(timer);
      btn.textContent = label;
      if (name) btn.setAttribute("aria-label", name);
      btn.classList.remove("is-copied");
      copyFeedback.delete(btn);
    };
    copyFeedback.set(btn, reset);
    const copied = await writeClipboard(text);
    if (copyFeedback.get(btn) !== reset) return;
    btn.textContent = copied ? "Copied" : "Copy failed";
    if (name) btn.removeAttribute("aria-label");
    btn.classList.toggle("is-copied", copied);
    timer = window.setTimeout(reset, 1500);
  }

  // Keep every measurement readable when scripting is unavailable.
  document.querySelectorAll("[data-comparison]").forEach(comparison => {
    const controls = comparison.querySelector(".rate-controls");
    const selects = Array.from(controls.querySelectorAll("select"));
    const readings = comparison.querySelectorAll("[data-readings]");
    const showRates = () => {
      let index = 0;
      for (const select of selects) {
        index = index * select.options.length + select.selectedIndex;
      }
      readings.forEach((panel, i) => { panel.hidden = index !== i; });
    };
    controls.addEventListener("change", showRates);
    controls.hidden = false;
    showRates();
  });

  // Give keyboard focus only to tables with off-screen content. Watching the
  // table as well as its frame handles expanding reports and late font loads.
  const frames = document.querySelectorAll(".catalog-table-wrap, .benchmark-table-wrap");
  if (frames.length) {
    // Adding the horizontal scroll hint changes the observed frame's height.
    // Batch both the frame and table notifications outside the resize callback.
    const changed = new Set();
    const updateFrames = () => {
      const sizes = Array.from(changed, frame => ({
        frame,
        wide: frame.scrollWidth > frame.clientWidth,
        tall: frame.scrollHeight > frame.clientHeight,
      }));
      changed.clear();
      for (const { frame, wide, tall } of sizes) {
        frame.toggleAttribute("data-wide", wide);
        if (wide || tall) frame.tabIndex = 0;
        else frame.removeAttribute("tabindex");
      }
    };
    const observeTables = new ResizeObserver(entries => {
      if (!changed.size) setTimeout(updateFrames, 0);
      for (const { target } of entries) changed.add(target.closest(".table-wrap"));
    });
    frames.forEach(frame => {
      observeTables.observe(frame);
      observeTables.observe(frame.querySelector("table"));
    });
  }

  // 3. Benchmark Suite Tablist (/benchmarks) — WAI-ARIA tablist, deep-linkable via #<suite> or #<section-id>
  const filterChips = Array.from(document.querySelectorAll("[data-suite-filter]"));
  const suiteSections = Array.from(document.querySelectorAll("[data-suite]"));
  const defaultSuite =
    (filterChips.find((c) => c.hasAttribute("data-default-suite")) || filterChips[0])?.getAttribute(
      "data-suite-filter",
    ) || "all";

  const applySuiteFilter = (target, updateHash, push = false) => {
    if (!target) return false;
    const chip = filterChips.find((c) => c.getAttribute("data-suite-filter") === target);
    if (!chip) return false;
    filterChips.forEach((c) => {
      const active = c === chip;
      if (c.getAttribute("role") === "tab") {
        c.setAttribute("aria-selected", active ? "true" : "false");
        c.setAttribute("tabindex", active ? "0" : "-1");
      } else {
        c.setAttribute("aria-pressed", active ? "true" : "false");
      }
    });
    suiteSections.forEach((sec) => {
      const match = target === "all" ? sec.dataset.suite !== "overview" : sec.dataset.suite === target;
      sec.hidden = !match;
    });
    if (updateHash) setHash(target === defaultSuite ? "" : target, push);
    return true;
  };

  const revealSuite = () => {
    const panel = suiteSections.find(section => !section.hidden);
    if (!panel) return;
    const heading = panel.querySelector("h2") || panel;
    const selector = filterChips[0].parentElement;
    if (heading.getBoundingClientRect().bottom > innerHeight ||
        panel.getBoundingClientRect().top < selector.getBoundingClientRect().bottom) {
      panel.scrollIntoView();
    }
  };

  if (filterChips.length || document.querySelector(".query-results")) {
    const header = document.querySelector(".site-header");
    if (header) {
      const measure = () => document.documentElement.style.setProperty("--header-height", header.offsetHeight + "px");
      measure();
      new ResizeObserver(measure).observe(header);
    }
  }
  if (filterChips.length && suiteSections.length) {
    const selector = filterChips[0].parentElement;
    const measureTabs = () => document.documentElement.style.setProperty("--suite-height", selector.offsetHeight + "px");
    measureTabs();
    new ResizeObserver(measureTabs).observe(selector);
    applySuiteFilter(defaultSuite, false);
    filterChips.forEach(chip => {
      chip.addEventListener("click", event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        applySuiteFilter(chip.dataset.suiteFilter, true, chip.getAttribute("aria-selected") !== "true");
        revealSuite();
      });
      chip.addEventListener("keydown", event => {
        if (event.key === " ") {
          event.preventDefault();
          chip.click();
        }
      });
    });
    wireTablistKeyboard(filterChips, chip => {
      applySuiteFilter(chip.dataset.suiteFilter, true);
      revealSuite();
    });
  }

  const syncFromHash = () => {
    const hash = currentHash();
    // Fragments never reach the Worker. Only forward known MCP bookmarks
    // from their original database page, including old workbench tabs.
    const moved = document.querySelector("[data-mcp-bookmarks]");
    if (hash && moved?.dataset.mcpBookmarks.split(" ").includes(hash)) {
      const destination = new URL(moved.href);
      // Bypass a cached .ai → .dev redirect and limit this to one hop.
      if (!new URLSearchParams(window.location.search).has("from-treedb-dev")) {
        destination.search = window.location.search;
        destination.searchParams.set("from-treedb-dev", "1");
        destination.hash = hash;
        window.location.replace(destination.href);
        return;
      }
    }
    if (!hash) {
      if (filterChips.length) applySuiteFilter(defaultSuite, false);
      return;
    }
    const tab = document.getElementById(hash)?.dataset?.suiteFilter;
    if (filterChips.length && applySuiteFilter(tab || hash, false)) {
      revealSuite();
      return;
    }
    const target = document.getElementById(hash);
    const suite = target?.closest("[data-suite]");
    if (suite) applySuiteFilter(suite.dataset.suite, false);
    const reveal = "details[data-ui], .query-results details";
    const disclosure = target?.closest(reveal);
    // Open every ancestor before measuring or activating a nested workbench.
    for (let panel = disclosure; panel; panel = panel.parentElement?.closest(reveal)) {
      panel.open = true;
    }
    for (const activate of workbenchActivators) {
      if (activate(target?.getAttribute("role") === "tab" ? target.getAttribute("aria-controls") : hash)) return;
    }
    if (suite || disclosure) target.scrollIntoView();
  };

  // 4. Load the interactive palette only on the two palette routes.
  const palette = document.querySelector(".palette-page");
  const paletteReady = palette && import("/palette.js").then(({ mountPalette }) => {
    syncPalette = mountPalette(palette, writeClipboard);
  }).catch(error => console.error("Could not load the palette editor", error));

  // 5. Uniform-Height Expandable SQL Blocks (.ch-bench-table)
  document.querySelectorAll(".ch-bench-table").forEach((table) => {
    const groups = Array.from(table.querySelectorAll("[data-sql-expandable]"));
    if (groups.length === 0) return;
    const toggleAllButtons = table.querySelectorAll("[data-sql-toggle-all]");

    const setGroupExpanded = (cell, expanded) => {
      const compact = cell.querySelector(".ch-sql--compact");
      const full = cell.querySelector(".ch-sql--full");
      const collapseBtn = cell.querySelector(".ch-sql-collapse");
      if (compact) compact.hidden = expanded;
      if (full) full.hidden = !expanded;
      if (collapseBtn) collapseBtn.hidden = !expanded;
      cell.dataset.sqlExpanded = expanded ? "true" : "false";
      cell.querySelectorAll("[data-sql-toggle]").forEach((btn) => {
        btn.setAttribute("aria-expanded", expanded ? "true" : "false");
      });
    };

    const syncToggleAll = () => {
      const allExpanded = groups.every((g) => g.dataset.sqlExpanded === "true");
      toggleAllButtons.forEach((button) => {
        button.setAttribute("aria-expanded", String(allExpanded));
        button.textContent = allExpanded ? "Collapse SQL" : "Expand SQL";
      });
    };

    groups.forEach((cell) => {
      let expandedFrom;
      const collapse = cell.querySelector(".ch-sql-collapse");
      cell.querySelectorAll("[data-sql-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = cell.dataset.sqlExpanded !== "true";
          const hadFocus = document.activeElement === btn;
          if (next) expandedFrom = btn;
          setGroupExpanded(cell, next);
          syncToggleAll();
          if (hadFocus) {
            const nextControl = next ? collapse : expandedFrom ?? cell.querySelector(".ch-sql-ellipsis");
            nextControl?.focus({ preventScroll: true });
          }
        });
      });
    });

    toggleAllButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const next = groups.some((group) => group.dataset.sqlExpanded !== "true");
        groups.forEach((cell) => setGroupExpanded(cell, next));
        syncToggleAll();
      });
    });
  });

  // A repeated fragment does not fire hashchange after its details were closed.
  window.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (link && link.hash && link.href === location.href && !event.defaultPrevented) syncFromHash();
  });

  // 8. Client-side Go-style documentation search
  document.querySelectorAll("[data-doc-search]").forEach((root) => {
    const input = root.querySelector("[data-doc-search-input]");
    const results = root.querySelector("[data-doc-search-results]");
    const dataNode = root.querySelector("[data-doc-search-data]");
    if (!input || !results || !dataNode) return;
    let entries = [];
    try {
      entries = JSON.parse(dataNode.textContent || "[]");
    } catch {
      entries = [];
    }
    const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
    const render = () => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        results.hidden = true;
        results.innerHTML = "";
        return;
      }
      const tokens = q.split(/\s+/).filter(Boolean);
      const scored = [];
      for (const item of entries) {
        const title = (item.title || "").toLowerCase();
        const hay = `${title} ${(item.subtitle || "").toLowerCase()} ${(item.keywords || "").toLowerCase()}`;
        if (!tokens.every((t) => hay.includes(t))) continue;
        let score = 0;
        if (title === q) score += 100;
        else if (title.startsWith(q)) score += 60;
        else if (title.includes(q)) score += 35;
        if (item.kind === "package") score += 15;
        if (item.kind === "guide" || item.kind === "concept") score += 10;
        scored.push({ item, score });
      }
      scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
      const top = scored.slice(0, 12);
      results.hidden = false;
      if (!top.length) {
        results.innerHTML = `<div class="doc-search-empty">No matching guides, packages, or symbols for “${esc(input.value.trim())}”.</div>`;
        return;
      }
      results.innerHTML = "<ul>" + top.map(({ item }) =>
        `<li><a href="${esc(item.href)}"><span class="doc-search-title">${esc(item.title)}</span><span class="doc-search-meta"><span class="doc-search-kind">${esc(item.kind)}</span> ${esc(item.subtitle || "")}</span></a></li>`
      ).join("") + "</ul>";
    };
    input.addEventListener("input", render);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        input.value = "";
        render();
        input.blur();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = document.activeElement?.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          e.preventDefault();
          input.focus();
        }
      }
    });
  });
  syncFromHash();
  window.addEventListener("hashchange", syncFromHash);

  // A late font swap can put a linked summary under the sticky header.
  // The palette editor can also grow above a linked example as it mounts.
  // Only correct the initial landing, and never after the reader takes over.
  const target = document.getElementById(currentHash());
  if (target?.matches("details[data-ui][open]")) {
    const cancel = new AbortController();
    const { signal } = cancel;
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown", "hashchange"]) {
      window.addEventListener(event, () => cancel.abort(), { signal, passive: true });
    }
    window.addEventListener("load", async () => {
      if (paletteReady) await paletteReady;
      await document.fonts.ready;
      if (signal.aborted) return;
      cancel.abort();
      const header = document.querySelector(".site-header");
      if (header && target.open && currentHash() === target.id &&
          (palette || target.getBoundingClientRect().top < header.getBoundingClientRect().bottom)) {
        target.scrollIntoView();
      }
    }, { once: true, signal });
  }
})();
