/**
 * @fileoverview Centralized vendor dependency registry (Bootstrap 5, Icons, GSAP, Lenis, Swiper)
 * and non-blocking runtime availability verification.
 */

import { logger } from "../core/logger.js";

/**
 * Canonical pinned CDN versions used across all HTML pages.
 * Mirrors `package.json` dependencies cleanly for zero-build deployments.
 */
export const VENDOR_DEPENDENCIES = Object.freeze({
  bootstrap: Object.freeze({
    version: "5.3.3",
    css: "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css",
    js: "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js",
    globalKey: "bootstrap",
    required: true
  }),
  bootstrapIcons: Object.freeze({
    version: "1.11.3",
    css: "https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css",
    required: false
  }),
  gsap: Object.freeze({
    version: "3.12.5",
    js: "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js",
    globalKey: "gsap",
    required: false
  }),
  scrollTrigger: Object.freeze({
    version: "3.12.5",
    js: "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js",
    globalKey: "ScrollTrigger",
    required: false
  }),
  lenis: Object.freeze({
    version: "1.3.15",
    js: "https://unpkg.com/lenis@1.3.15/dist/lenis.min.js",
    globalKey: "Lenis",
    required: false
  }),
  swiper: Object.freeze({
    version: "11.x",
    css: "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css",
    js: "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js",
    globalKey: "Swiper",
    required: false
  })
});

/**
 * Verifies loaded vendor JS globals on startup and logs diagnostics without throwing.
 * @returns {{ loaded: string[], missing: string[] }}
 */
export function verifyVendorDependencies() {
  /** @type {string[]} */
  const loaded = [];
  /** @type {string[]} */
  const missing = [];

  for (const [name, meta] of Object.entries(VENDOR_DEPENDENCIES)) {
    if (!meta.globalKey) continue;
    if (name === "swiper" && !document.querySelector(".blog-slider")) continue;

    if (globalThis[meta.globalKey]) {
      loaded.push(`${name}@${meta.version}`);
    } else {
      missing.push(name);
      if (meta.required) {
        logger.warn(`Required vendor dependency "${name}" (${meta.version}) failed to load.`);
      } else {
        logger.debug(`Optional vendor dependency "${name}" not loaded; fallback enabled.`);
      }
    }
  }

  logger.debug("Vendor dependencies checked", { loaded, missing });
  return { loaded, missing };
}
