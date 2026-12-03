/**
 * @fileoverview Reusable flip-card toggle component for `.flywheel-card` and `.usm-flip-card`.
 */

/**
 * Attaches click handlers to flip cards while ignoring nested anchor clicks.
 */
export function initFlipCards() {
  document.querySelectorAll(".flywheel-card, .usm-flip-card").forEach((card) => {
    card.addEventListener("click", (event) => {
      const target = /** @type {Element | null} */ (event.target);
      if (target?.closest("a")) return;
      card.classList.toggle("is-flipped");
    });
  });
}
