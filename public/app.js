(() => {
  // 0. Theme Toggle (follows OS prefers-color-scheme by default; click flips Light / Dark)
  const THEME_KEY = "treedb-theme";
  const themeToggles = Array.from(document.querySelectorAll("[data-theme-toggle]"));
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

  let syncBluePresetForTheme = null;

  const applyTheme = (theme) => {
    const effective = theme === "dark" ? "dark" : "light";
    const root = document.documentElement;
    root.dataset.theme = effective;
    root.style.colorScheme = effective;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", effective === "dark" ? "#111310" : "#f7f7ea");
    }
    const nextLabel = effective === "dark" ? "Switch to light mode" : "Switch to dark mode";
    themeToggles.forEach((btn) => {
      btn.setAttribute("aria-label", nextLabel);
      btn.setAttribute("title", nextLabel);
    });
    if (typeof syncBluePresetForTheme === "function") {
      syncBluePresetForTheme(effective);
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
      siteNav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    navToggle.addEventListener("click", () => {
      setNavOpen(!siteNav.classList.contains("is-open"));
    });
    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });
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

  const setHash = (id) => {
    if (!window.history || typeof window.history.replaceState !== "function") return;
    const next = id ? `#${encodeURIComponent(id)}` : `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, "", next);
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
        tabs[nextIdx].focus();
        onSelect(tabs[nextIdx]);
      });
    });
  }

  // 1. Interactive Tabbed Workbenches (instant switching, zero motion, WAI-ARIA tablist + deep-linkable)
  const workbenchActivators = [];
  document.querySelectorAll("[data-workbench]").forEach((wb) => {
    const buttons = Array.from(wb.querySelectorAll("[role='tab']"));
    const panels = Array.from(wb.querySelectorAll("[role='tabpanel']"));
    const copyBtn = wb.querySelector("[data-copy-active]");
    const panelIds = new Set(panels.map((p) => p.id).filter(Boolean));

    const activate = (targetId, updateHash) => {
      if (!targetId || !panelIds.has(targetId)) return false;
      buttons.forEach((btn) => {
        const active = btn.getAttribute("aria-controls") === targetId;
        btn.setAttribute("aria-selected", active ? "true" : "false");
        btn.setAttribute("tabindex", active ? "0" : "-1");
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

    workbenchActivators.push((id) => activate(id, false));

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => activate(btn.getAttribute("aria-controls"), !wb.hasAttribute("data-no-hash")));
    });

    wireTablistKeyboard(buttons, (btn) => activate(btn.getAttribute("aria-controls"), !wb.hasAttribute("data-no-hash")));

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const activePanel = wb.querySelector(".tab-panel.is-active [data-copy-source], .tab-panel.is-active pre");
        if (!activePanel) return;
        const text = (activePanel.getAttribute("data-copy-source") || activePanel.innerText || "").trim();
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

  async function copyText(text, btn) {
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
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      const prev = btn.textContent;
      btn.textContent = "Copied";
      btn.classList.add("is-copied");
      window.setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove("is-copied");
      }, 1500);
    }
  }

  // 3. Benchmark Suite Tablist (/benchmarks) — WAI-ARIA tablist, deep-linkable via #<suite> or #<section-id>
  const filterChips = Array.from(document.querySelectorAll("[data-suite-filter]"));
  const suiteSections = Array.from(document.querySelectorAll("[data-suite]"));
  const defaultSuite =
    (filterChips.find((c) => c.hasAttribute("data-default-suite")) || filterChips[0])?.getAttribute(
      "data-suite-filter",
    ) || "all";

  const applySuiteFilter = (target, updateHash) => {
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
      const match = target === "all" || sec.getAttribute("data-suite") === target;
      sec.hidden = !match;
    });
    if (updateHash) setHash(target === defaultSuite ? "" : target);
    return true;
  };

  if (filterChips.length > 0 && suiteSections.length > 0) {
    filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        applySuiteFilter(chip.getAttribute("data-suite-filter"), true);
      });
    });
    if (filterChips.some((c) => c.getAttribute("role") === "tab")) {
      wireTablistKeyboard(filterChips, (chip) => {
        applySuiteFilter(chip.getAttribute("data-suite-filter"), true);
      });
    }
  }

  const syncFromHash = () => {
    const hash = currentHash();
    if (!hash) {
      if (filterChips.length > 0) applySuiteFilter(defaultSuite, false);
      return;
    }
    if (filterChips.length > 0) {
      if (applySuiteFilter(hash, false)) return;
      const targetEl = document.getElementById(hash);
      const owningSuite = targetEl ? targetEl.closest("[data-suite]") : null;
      if (owningSuite) {
        applySuiteFilter(owningSuite.getAttribute("data-suite"), false);
        return;
      }
    }
    for (const activate of workbenchActivators) {
      if (activate(hash)) return;
    }
  };

  // 4. Interactive Secondary Blue Explorer (/pallette)
  const bluePresetButtons = Array.from(document.querySelectorAll("[data-blue-preset]"));
  let activeBluePresetBtn =
    bluePresetButtons.find((btn) => btn.getAttribute("aria-pressed") === "true") || bluePresetButtons[0] || null;

  syncBluePresetForTheme = (theme) => {
    if (!activeBluePresetBtn) return;
    const isDark = (theme || document.documentElement.dataset.theme) === "dark";
    const prefix = isDark ? "dark" : "light";
    const main = activeBluePresetBtn.dataset[`${prefix}Main`];
    const hover = activeBluePresetBtn.dataset[`${prefix}Hover`];
    const soft = activeBluePresetBtn.dataset[`${prefix}Soft`];
    const tint = activeBluePresetBtn.dataset[`${prefix}Tint`];
    const root = document.documentElement;
    if (main) root.style.setProperty("--accent-secondary", main);
    if (hover) root.style.setProperty("--accent-secondary-hover", hover);
    if (soft) root.style.setProperty("--accent-secondary-soft", soft);
    if (tint) root.style.setProperty("--accent-secondary-tint", tint);

    const status = document.querySelector("[data-blue-active-summary]");
    if (status) {
      status.textContent = `${activeBluePresetBtn.dataset.presetLabel} (${isDark ? "Dark" : "Light"}: ${main} · hover ${hover} · soft ${soft})`;
    }
    const hexMap = {
      main,
      hover,
      soft,
      tint,
    };
    document.querySelectorAll("[data-live-blue-hex]").forEach((el) => {
      const slot = el.getAttribute("data-live-blue-hex");
      if (slot && hexMap[slot]) el.textContent = hexMap[slot];
    });
    document.querySelectorAll("[data-live-blue-light]").forEach((el) => {
      const slot = el.getAttribute("data-live-blue-light");
      const val = activeBluePresetBtn.dataset[`light${slot[0].toUpperCase()}${slot.slice(1)}`];
      if (val) el.textContent = val;
    });
    document.querySelectorAll("[data-live-blue-dark]").forEach((el) => {
      const slot = el.getAttribute("data-live-blue-dark");
      const val = activeBluePresetBtn.dataset[`dark${slot[0].toUpperCase()}${slot.slice(1)}`];
      if (val) el.textContent = val;
    });
  }

  if (bluePresetButtons.length > 0) {
    bluePresetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBluePresetBtn = btn;
        bluePresetButtons.forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        syncBluePresetForTheme(document.documentElement.dataset.theme);
      });
    });
    syncBluePresetForTheme(document.documentElement.dataset.theme);
  }

  // 5. Uniform-Height Expandable SQL Blocks (.ch-bench-table)
  document.querySelectorAll(".ch-bench-table").forEach((table) => {
    const groups = Array.from(table.querySelectorAll("[data-sql-expandable]"));
    if (groups.length === 0) return;
    const toggleAllBtn = table.querySelector("[data-sql-toggle-all]");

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
      if (!toggleAllBtn) return;
      const allExpanded = groups.every((g) => g.dataset.sqlExpanded === "true");
      toggleAllBtn.setAttribute("aria-expanded", allExpanded ? "true" : "false");
      toggleAllBtn.textContent = allExpanded ? "Collapse SQL" : "Expand SQL";
    };

    groups.forEach((cell) => {
      cell.querySelectorAll("[data-sql-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = cell.dataset.sqlExpanded !== "true";
          setGroupExpanded(cell, next);
          syncToggleAll();
        });
      });
    });

    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", () => {
        const allExpanded = groups.every((g) => g.dataset.sqlExpanded === "true");
        const next = !allExpanded;
        groups.forEach((cell) => setGroupExpanded(cell, next));
        syncToggleAll();
      });
    }
  });

  syncFromHash();
  window.addEventListener("hashchange", syncFromHash);
})();
