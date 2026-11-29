// treedb.dev — progressive enhancement only. Every page reads fine without JS.
(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Clipboard ----------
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
      // Clipboard unavailable (insecure context or denied) — leave the text selectable.
    }
  }

  document.querySelectorAll("[data-copy-text]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.getAttribute("data-copy-text") || "", btn));
  });

  // Copy buttons for documentation code blocks.
  document.querySelectorAll(".docs-body pre").forEach((pre) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy pre-copy";
    btn.textContent = "Copy";
    btn.addEventListener("click", () => copyText(pre.querySelector("code")?.innerText.trim() || pre.innerText.trim(), btn));
    pre.appendChild(btn);
  });

  // ---------- Tabbed workbenches ----------
  document.querySelectorAll("[data-workbench]").forEach((wb) => {
    const tabs = Array.from(wb.querySelectorAll("[role='tab']"));
    const panels = Array.from(wb.querySelectorAll("[role='tabpanel']"));
    const activate = (tab, focus = false) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach((p) => (p.hidden = p.id !== tab.getAttribute("aria-controls")));
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        activate(next, true);
      });
    });
    const copyBtn = wb.querySelector("[data-copy-active]");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const panel = panels.find((p) => !p.hidden);
        if (panel) copyText(panel.innerText.trim(), copyBtn);
      });
    }
  });

  // ---------- Benchmark suite filter ----------
  const chips = Array.from(document.querySelectorAll("[data-suite-filter]"));
  const suites = Array.from(document.querySelectorAll("[data-suite]"));
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const target = chip.getAttribute("data-suite-filter");
      chips.forEach((c) => c.setAttribute("aria-pressed", c === chip ? "true" : "false"));
      suites.forEach((s) => (s.hidden = !(target === "all" || s.getAttribute("data-suite") === target)));
    });
  });

  // ---------- Section reveals ----------
  const reveals = document.querySelectorAll(".reveal");
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" },
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  // ---------- FIG. 2 — Follow a write ----------
  document.querySelectorAll(".wp").forEach((wp) => {
    const stepBtns = Array.from(wp.querySelectorAll("[data-wp-step]"));
    const modeBtns = Array.from(wp.querySelectorAll("[data-wp-mode]"));
    const caps = Array.from(wp.querySelectorAll("[data-cap]"));
    let step = 0;
    let mode = "treedb";

    const render = () => {
      wp.dataset.step = String(step);
      wp.dataset.mode = mode;
      stepBtns.forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.wpStep) === step ? "true" : "false"));
      modeBtns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.wpMode === mode ? "true" : "false"));
      const key = mode === "treedb" ? String(step) : mode;
      caps.forEach((c) => (c.hidden = c.dataset.cap !== key));
    };
    const go = (n) => {
      step = (n + 7) % 7;
      if (mode !== "treedb") mode = "treedb";
      render();
    };

    stepBtns.forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.wpStep))));
    modeBtns.forEach((b) =>
      b.addEventListener("click", () => {
        mode = b.dataset.wpMode;
        render();
      }),
    );
    wp.querySelector("[data-wp-prev]")?.addEventListener("click", () => go(step - 1));
    wp.querySelector("[data-wp-next]")?.addEventListener("click", () => go(step + 1));
    wp.addEventListener("keydown", (e) => {
      if (e.target.closest("[role='tab']")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(step + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(step - 1);
      }
    });
    render();
  });

  // ---------- /agents — Three commits ahead ----------
  document.querySelectorAll(".ov").forEach((ov) => {
    const tiles = Array.from(ov.querySelectorAll(".ov-tile"));
    const nodes = Array.from(ov.querySelectorAll(".ov-node"));
    const ptr = ov.querySelector(".ov-ptr");
    const refBtns = Array.from(ov.querySelectorAll("[data-ov-ref]"));
    const laneBtns = Array.from(ov.querySelectorAll("[data-ov-lane]"));
    const resps = Array.from(ov.querySelectorAll("[data-resp]"));
    const nodeX = nodes.map((n) => Number(n.querySelector(".f-node").getAttribute("cx")));
    let ref = Number(ov.dataset.ref || 3);
    let lane = ov.dataset.lane || "mcp";

    const render = () => {
      ov.dataset.ref = String(ref);
      ov.dataset.lane = lane;
      const mcp = lane === "mcp";
      ov.classList.toggle("is-sheet", mcp && ref > 0 && ref < 4);
      ov.classList.toggle("is-refuse", mcp && ref === 4);
      tiles.forEach((t) => {
        const from = Number(t.dataset.from);
        const changed = from <= ref;
        t.classList.toggle("is-masked", mcp && ref < 4 && changed);
        t.classList.toggle("is-refused", mcp && ref === 4);
        t.classList.toggle("is-stale", !mcp && changed && from < 4);
      });
      nodes.forEach((n, i) => n.classList.toggle("is-on", i === ref));
      if (ptr) ptr.style.transform = `translate(${nodeX[ref]}px, 0px)`;
      refBtns.forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.ovRef) === ref ? "true" : "false"));
      laneBtns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.ovLane === lane ? "true" : "false"));
      resps.forEach((r) => (r.hidden = r.dataset.resp !== `${lane}-${ref}`));
    };

    refBtns.forEach((b) =>
      b.addEventListener("click", () => {
        ref = Number(b.dataset.ovRef);
        render();
      }),
    );
    nodes.forEach((n) =>
      n.addEventListener("click", () => {
        ref = Number(n.dataset.go);
        render();
      }),
    );
    laneBtns.forEach((b) =>
      b.addEventListener("click", () => {
        lane = b.dataset.ovLane;
        render();
      }),
    );
    ov.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      ref = Math.min(4, Math.max(0, ref + (e.key === "ArrowRight" ? 1 : -1)));
      render();
    });
    render();
  });
})();
