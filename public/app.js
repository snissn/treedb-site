(() => {
  // 0. Theme Switcher (System default via prefers-color-scheme, overrideable to Light / Dark)
  const THEME_KEY = "treedb-theme";
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-set]"));
  const themeMq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  const normalizeThemePref = (val) => (val === "light" || val === "dark" || val === "system" ? val : "system");

  const applyTheme = (pref, persist) => {
    const nextPref = normalizeThemePref(pref);
    const effective = nextPref === "system" ? (themeMq && themeMq.matches ? "dark" : "light") : nextPref;
    const root = document.documentElement;
    root.dataset.theme = effective;
    root.dataset.themePref = nextPref;
    root.style.colorScheme = effective;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", effective === "dark" ? "#111310" : "#f7f7ea");
    }
    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-theme-set") === nextPref ? "true" : "false");
    });
    if (persist) {
      try {
        window.localStorage.setItem(THEME_KEY, nextPref);
      } catch {
        // Storage unavailable
      }
    }
  };

  if (themeButtons.length > 0) {
    applyTheme(document.documentElement.dataset.themePref || "system", false);
    themeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(btn.getAttribute("data-theme-set"), true);
      });
    });
    if (themeMq && typeof themeMq.addEventListener === "function") {
      themeMq.addEventListener("change", () => {
        if ((document.documentElement.dataset.themePref || "system") === "system") {
          applyTheme("system", false);
        }
      });
    }
    window.addEventListener("storage", (ev) => {
      if (ev.key === THEME_KEY) {
        applyTheme(ev.newValue || "system", false);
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

  // 1. Interactive Tabbed Workbenches (instant switching, zero motion, deep-linkable via #panel-id)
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
      });
      panels.forEach((panel) => {
        panel.classList.toggle("is-active", panel.id === targetId);
      });
      if (updateHash) setHash(targetId);
      return true;
    };

    workbenchActivators.push((id) => activate(id, false));

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => activate(btn.getAttribute("aria-controls"), true));
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const activePanel = wb.querySelector(".tab-panel.is-active pre");
        if (!activePanel) return;
        await copyText(activePanel.innerText.trim(), copyBtn);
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
    try {
      await navigator.clipboard.writeText(text);
      const prev = btn.textContent;
      btn.textContent = "Copied";
      btn.classList.add("is-copied");
      window.setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove("is-copied");
      }, 1500);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  }

  // 3. Benchmark Suite Filter Bar (/benchmarks) — deep-linkable via #<suite> or #<section-id>
  const filterChips = Array.from(document.querySelectorAll("[data-suite-filter]"));
  const suiteSections = Array.from(document.querySelectorAll("[data-suite]"));
  const applySuiteFilter = (target, updateHash) => {
    if (!target) return false;
    const chip = filterChips.find((c) => c.getAttribute("data-suite-filter") === target);
    if (!chip) return false;
    filterChips.forEach((c) => c.setAttribute("aria-pressed", c === chip ? "true" : "false"));
    suiteSections.forEach((sec) => {
      const match = target === "all" || sec.getAttribute("data-suite") === target;
      sec.hidden = !match;
    });
    if (updateHash) setHash(target === "all" ? "" : target);
    return true;
  };

  if (filterChips.length > 0 && suiteSections.length > 0) {
    filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        applySuiteFilter(chip.getAttribute("data-suite-filter"), true);
      });
    });
  }

  const syncFromHash = () => {
    const hash = currentHash();
    if (!hash) {
      if (filterChips.length > 0) applySuiteFilter("all", false);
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

  syncFromHash();
  window.addEventListener("hashchange", syncFromHash);
})();
