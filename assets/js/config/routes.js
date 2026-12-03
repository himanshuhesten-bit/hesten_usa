/**
 * @fileoverview Centralized frontend page route definitions and helpers.
 */

/**
 * Canonical route identifiers mapped to relative HTML page filenames.
 * @type {Readonly<Record<string, string>>}
 */
export const ROUTES = Object.freeze({
  HOME: "index.html",
  ABOUT: "about.html",
  SERVICES: "service.html",
  DIGITAL_MARKETING: "digital-marketing.html",
  WEB_DEVELOPMENT: "web-development.html",
  WEBSITE_DESIGN: "website-design.html",
  MOBILE_APPS: "mobile-application-development.html",
  IT_CONSULTING: "it-consulting.html",
  SOFTWARE_DEVELOPMENT: "software-development.html",
  PORTFOLIO: "portfolio.html",
  CONTACT: "contact.html"
});

/**
 * Determines the current page identifier from `document.body.dataset.page`
 * or falls back cleanly to parsing `window.location.pathname`.
 * @returns {string}
 */
export function getCurrentPageKey() {
  const declared = document.body?.dataset?.page;
  if (declared) {
    return declared;
  }

  const pathname = globalThis.location?.pathname || "";
  const filename = pathname.split("/").pop() || ROUTES.HOME;
  return filename.replace(/\.html$/i, "") || "index";
}
