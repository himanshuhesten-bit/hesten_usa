/**
 * @fileoverview Reusable tabbed switcher component for `.dm-diff-stage-grid` sections.
 */

/**
 * Initializes all `.dm-diff-stage-grid` tab switchers on the page.
 */
export function initDiffSwitchers() {
  document.querySelectorAll(".dm-diff-stage-grid").forEach((stage) => {
    const triggers = stage.querySelectorAll("[data-diff-tab]");
    const panes = stage.querySelectorAll(".dm-diff-pane");
    const tabs = stage.querySelectorAll(".dm-diff-tab");
    const dots = stage.querySelectorAll(".dm-pane-dot");
    if (!triggers.length || !panes.length) return;

    /** @param {number} idx */
    const activate = (idx) => {
      if (Number.isNaN(idx) || idx < 0 || idx >= panes.length) return;

      tabs.forEach((tab, i) => {
        const active = i === idx;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === idx));
      panes.forEach((pane, i) => {
        const active = i === idx;
        /** @type {HTMLElement} */ (pane).hidden = !active;
        pane.classList.toggle("is-active", active);
      });
    };

    triggers.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(/** @type {HTMLElement} */ (btn).dataset.diffTab);
        activate(idx);
      });
    });
  });
}
