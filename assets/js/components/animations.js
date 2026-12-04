/**
 * @fileoverview Shared smooth scrolling (Lenis) and GSAP ScrollTrigger footer parallax.
 */

import { APP_CONFIG } from "../config/env.js";
import { logger } from "../core/logger.js";

/**
 * Checks if user prefers reduced motion.
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  return Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
}

/**
 * Checks if GSAP + ScrollTrigger are loaded and animations are enabled.
 * @returns {boolean}
 */
export function canAnimate() {
  return (
    APP_CONFIG.features.enableAnimations &&
    !prefersReducedMotion() &&
    Boolean(globalThis.gsap && globalThis.ScrollTrigger)
  );
}

/**
 * Initializes Lenis smooth scroll synced with GSAP ScrollTrigger.
 * Gracefully degrades to native browser scroll if CDN scripts fail to load.
 */
export function initSmoothScroll() {
  if (!APP_CONFIG.features.enableSmoothScroll || prefersReducedMotion()) return;
  if (!globalThis.Lenis || !globalThis.gsap || !globalThis.ScrollTrigger) return;

  try {
    const lenis = new globalThis.Lenis({
      duration: 1.2,
      smoothWheel: true,
      wheelMultiplier: 1
    });
    globalThis.__hsLenis = lenis;
    lenis.on("scroll", globalThis.ScrollTrigger.update);
    globalThis.gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    globalThis.gsap.ticker.lagSmoothing(0);
  } catch (err) {
    logger.warn("Lenis smooth scroll disabled due to initialization error", err);
  }
}

/**
 * Initializes shared footer parallax animations across all pages.
 * @param {{ includeTopParallax?: boolean, includeBottomTilt?: boolean }} [options]
 */
export function initFooterAnimations({ includeTopParallax = false, includeBottomTilt = false } = {}) {
  if (!canAnimate()) return;

  const { gsap, ScrollTrigger } = globalThis;
  gsap.registerPlugin(ScrollTrigger);

  if (document.querySelector(".footer-bg-image") && document.querySelector(".footer-visual")) {
    gsap.fromTo(
      ".footer-bg-image",
      { yPercent: -10 },
      {
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: ".footer-visual",
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      }
    );
  }

  if (includeTopParallax && document.querySelector(".footer-top") && document.querySelector(".footer-visual")) {
    gsap.fromTo(
      ".footer-top",
      { y: 15 },
      {
        y: -10,
        ease: "none",
        scrollTrigger: {
          trigger: ".footer-visual",
          start: "top bottom",
          end: "bottom bottom",
          scrub: 0.8
        }
      }
    );
  }

  if (includeBottomTilt && document.querySelector(".footer-bottom")) {
    gsap.fromTo(
      ".footer-bottom",
      {
        rotateX: 16,
        y: 20,
        opacity: 0.8,
        transformPerspective: 1200,
        transformOrigin: "50% 100%"
      },
      {
        rotateX: 0,
        y: 0,
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".footer-bottom",
          start: "top 95%",
          end: "top 65%",
          scrub: 0.8
        }
      }
    );
  }

  if (document.readyState === "complete") {
    ScrollTrigger.refresh();
  } else {
    globalThis.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  }
}
