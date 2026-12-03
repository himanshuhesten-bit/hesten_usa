/**
 * @fileoverview Portfolio page (`portfolio.html`) iframe preview scaler, modal controller, and animations.
 */

import { canAnimate, initFooterAnimations } from "../components/animations.js";
import { initCounters } from "../components/counters.js";

const DESKTOP_PREVIEW_WIDTH = 1280;

/**
 * Scales embedded website iframes to fit cleanly inside each portfolio card preview stage.
 * @returns {() => void} Callback to recalculate scale across visible preview stages.
 */
function initPortfolioIframePreviews() {
  const previews = [...document.querySelectorAll(".lp-card-preview")];
  if (!previews.length) return () => {};

  const updateScale = (preview) => {
    const width = preview.clientWidth;
    if (!width) return;
    const scale = width / DESKTOP_PREVIEW_WIDTH;
    preview.style.setProperty("--lp-scale", scale.toFixed(4));
  };

  const refreshScales = () => previews.forEach(updateScale);
  refreshScales();

  if (typeof globalThis.ResizeObserver === "function") {
    const observer = new globalThis.ResizeObserver((entries) => {
      entries.forEach((entry) => updateScale(entry.target));
    });
    previews.forEach((preview) => observer.observe(preview));
  } else {
    globalThis.addEventListener("resize", refreshScales, { passive: true });
  }

  return refreshScales;
}

/**
 * Filters project portfolio cards by category pill selection, highlights matches,
 * replays staggered entrance animations when cards reappear, and refreshes iframe scales.
 * @param {() => void} refreshScales
 */
function initPortfolioCategoryFilter(refreshScales) {
  const grid = /** @type {HTMLElement | null} */ (document.querySelector("#featured-work .lp-grid"));
  const buttons = [...document.querySelectorAll("[data-lp-filter]")];
  const cards = [...document.querySelectorAll("#featured-work .lp-card[data-categories]")];
  if (!grid || !buttons.length || !cards.length) return;

  const getCategories = (card) => (card.dataset.categories || "").split(/\s+/).filter(Boolean);

  buttons.forEach((btn) => {
    const countEl = btn.querySelector(".lp-filter-count");
    if (!countEl) return;
    const category = btn.dataset.lpFilter || "all";
    const count = category === "all"
      ? cards.length
      : cards.filter((card) => getCategories(card).includes(category)).length;
    countEl.textContent = String(count);
  });

  cards.forEach((card) => {
    card.addEventListener("animationend", () => {
      card.classList.remove("is-reappearing");
    });
  });

  let currentCategory = "all";

  const applyFilter = (activeCategory) => {
    currentCategory = activeCategory;
    const isFiltered = activeCategory !== "all";
    grid.classList.toggle("is-filtered", isFiltered);

    buttons.forEach((btn) => {
      const isActive = btn.dataset.lpFilter === activeCategory;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    const visibleCards = [];
    cards.forEach((card) => {
      const isMatch = !isFiltered || getCategories(card).includes(activeCategory);
      card.hidden = !isMatch;
      card.classList.remove("is-reappearing");
      card.classList.toggle("is-highlighted", isFiltered && isMatch);

      if (isMatch) {
        visibleCards.push(card);
      }
    });

    // Force style/layout flush so CSS stagger animation replays reliably whenever options are chosen
    void grid.offsetWidth;
    visibleCards.forEach((card, index) => {
      card.style.setProperty("--lp-stagger-index", String(index));
      card.classList.add("is-reappearing");
    });

    refreshScales();
    globalThis.requestAnimationFrame(() => {
      refreshScales();
      globalThis.ScrollTrigger?.refresh?.();
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const clicked = btn.dataset.lpFilter || "all";
      const nextCategory = clicked !== "all" && clicked === currentCategory ? "all" : clicked;
      applyFilter(nextCategory);
    });
  });
}

/**
 * Controls the Download Portfolio PDF popup without mutating body scrollbar/padding (zero screen jump).
 */
function initPortfolioPdfModal() {
  const modal = /** @type {HTMLElement | null} */ (document.getElementById("portfolioPdfModal"));
  const triggers = [...document.querySelectorAll("[data-open-portfolio-pdf]")];
  if (!modal || !triggers.length) return;

  const closeBtn = /** @type {HTMLButtonElement | null} */ (modal.querySelector("[data-close-portfolio-pdf]"));
  /** @type {HTMLElement | null} */
  let lastTrigger = null;

  const setOpen = (isOpen) => {
    modal.classList.toggle("is-open", isOpen);
    modal.setAttribute("aria-hidden", String(!isOpen));

    if (isOpen) {
      globalThis.__hsLenis?.stop?.();
      globalThis.setTimeout(() => closeBtn?.focus({ preventScroll: true }), 80);
    } else {
      globalThis.__hsLenis?.start?.();
      lastTrigger?.focus?.({ preventScroll: true });
    }
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      lastTrigger = /** @type {HTMLElement} */ (trigger);
      setOpen(true);
    });
  });

  closeBtn?.addEventListener("click", () => setOpen(false));

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      setOpen(false);
    }
  });

  modal.addEventListener("wheel", (event) => {
    if (event.target === modal) {
      event.preventDefault();
    }
  }, { passive: false });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      setOpen(false);
    }
  });
}

/**
 * Initializes iframe previews, category filters, PDF modal, hero entrance, and footer animations for the Portfolio page.
 */
export function initPortfolioPage() {
  initCounters(".portfolio-metric-value", ".portfolio-showcase-grid");
  const refreshScales = initPortfolioIframePreviews();
  initPortfolioCategoryFilter(refreshScales);
  initPortfolioPdfModal();
  initFooterAnimations({ includeTopParallax: true, includeBottomTilt: true });
  if (!canAnimate()) return;

  if (document.querySelector(".portfolio-about-inner")) {
    globalThis.gsap.from(".portfolio-about-inner > *", {
      y: 16,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: "power3.out",
      clearProps: "all"
    });
  }
}
