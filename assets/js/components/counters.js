/**
 * @fileoverview Animated numeric counter component for `.about-metric-number` cards.
 */

/**
 * Formats an animated metric value with decimals, zero-padding, and suffix.
 * @param {number} value
 * @param {{ decimals: number, padStart: number, suffix: string, isFinal: boolean }} opts
 * @returns {string}
 */
function formatCounterValue(value, { decimals, padStart, suffix, isFinal }) {
  if (decimals > 0) {
    return value.toFixed(decimals) + suffix;
  }
  const rounded = isFinal ? Math.round(value) : Math.floor(value);
  if (padStart > 0) {
    return String(rounded).padStart(padStart, "0") + suffix;
  }
  return Math.round(value).toLocaleString("en-US") + suffix;
}

/**
 * Runs the quartic ease-out animation for a set of metric elements.
 * @param {NodeListOf<Element>} counters
 */
function animateCounterElements(counters) {
  const reducedMotion = Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);

  counters.forEach((counter) => {
    const target = parseFloat(counter.getAttribute("data-target") || "0");
    if (Number.isNaN(target)) return;

    const suffix = counter.getAttribute("data-suffix") || "";
    const decimals = parseInt(counter.getAttribute("data-decimals") || "0", 10);
    const padStart = parseInt(counter.getAttribute("data-pad-start") || "0", 10);
    const duration = parseInt(counter.getAttribute("data-duration") || "500", 10);
    const opts = { decimals, padStart, suffix, isFinal: false };

    if (reducedMotion || duration <= 0) {
      counter.textContent = formatCounterValue(target, { ...opts, isFinal: true });
      return;
    }

    counter.textContent = formatCounterValue(0, opts);
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      const current = ease * target;

      if (progress < 1) {
        counter.textContent = formatCounterValue(current, opts);
        requestAnimationFrame(step);
      } else {
        counter.textContent = formatCounterValue(target, { ...opts, isFinal: true });
      }
    };

    requestAnimationFrame(step);
  });
}

/**
 * Initializes scroll-triggered counter animations when metrics enter the viewport.
 * @param {string} [selector=".about-metric-number"]
 * @param {string} [containerSelector=".about-metrics-grid"]
 */
export function initCounters(
  selector = ".about-metric-number",
  containerSelector = ".about-metrics-grid"
) {
  const counters = document.querySelectorAll(selector);
  if (!counters.length) return;

  let started = false;
  const startOnce = () => {
    if (started) return;
    started = true;
    animateCounterElements(counters);
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startOnce();
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    const grid = document.querySelector(containerSelector);
    if (grid) {
      observer.observe(grid);
    } else {
      startOnce();
    }
  } else {
    startOnce();
  }
}
