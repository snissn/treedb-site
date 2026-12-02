(() => {
  // 1. Interactive Tabbed Workbenches (instant switching, zero motion)
  document.querySelectorAll("[data-workbench]").forEach((wb) => {
    const buttons = Array.from(wb.querySelectorAll("[role='tab']"));
    const panels = Array.from(wb.querySelectorAll("[role='tabpanel']"));
    const copyBtn = wb.querySelector("[data-copy-active]");

    const activate = (targetId) => {
      buttons.forEach((btn) => {
        const active = btn.getAttribute("aria-controls") === targetId;
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((panel) => {
        panel.classList.toggle("is-active", panel.id === targetId);
      });
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => activate(btn.getAttribute("aria-controls")));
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

  // 3. Benchmark Suite Filter Bar (/benchmarks)
  const filterChips = Array.from(document.querySelectorAll("[data-suite-filter]"));
  const suiteSections = Array.from(document.querySelectorAll("[data-suite]"));
  if (filterChips.length > 0 && suiteSections.length > 0) {
    filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const target = chip.getAttribute("data-suite-filter");
        filterChips.forEach((c) => c.setAttribute("aria-pressed", c === chip ? "true" : "false"));
        suiteSections.forEach((sec) => {
          const match = target === "all" || sec.getAttribute("data-suite") === target;
          sec.hidden = !match;
        });
      });
    });
  }
})();
