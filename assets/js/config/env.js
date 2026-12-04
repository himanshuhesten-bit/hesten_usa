/**
 * @fileoverview Runtime environment configuration separated from application logic.
 * Detects the active host environment (development, staging, production) and
 * exposes immutable configuration for API calls, UI behavior, and site metadata.
 */

/**
 * @typedef {"development" | "staging" | "production"} EnvironmentName
 */

/**
 * @typedef {Object} AppConfig
 * @property {EnvironmentName} env - Active runtime environment name.
 * @property {boolean} isDevelopment - True when running locally.
 * @property {string} apiBaseUrl - Base URL for backend API requests.
 * @property {"demo" | "live"} submissionMode - "demo" simulates async API success on static hosting; "live" sends HTTP POST requests.
 * @property {number} requestTimeoutMs - Network request timeout in milliseconds.
 * @property {number} retryAttempts - Number of automatic retries for transient GET/idempotent failures.
 * @property {Object} brand - Centralized brand & legal links/metadata.
 * @property {string} brand.name - Company display name.
 * @property {string} brand.privacyPolicyUrl - URL to the company privacy policy.
 * @property {string} brand.responseSla - Standard SLA copy shown in confirmations.
 * @property {Object} features - Feature flags controlling optional UI enhancements.
 * @property {boolean} features.enableSmoothScroll - Enables Lenis smooth scrolling when available.
 * @property {boolean} features.enableAnimations - Enables GSAP ScrollTrigger animations when reduced motion is off.
 * @property {boolean} features.enableDebugLogs - Enables debug-level console logging.
 */

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", ""]);

/**
 * Resolves the active environment from optional window overrides or hostname.
 * @returns {EnvironmentName}
 */
function resolveEnvironment() {
  const override = globalThis.__HESTEN_ENV__?.env;
  if (override === "development" || override === "staging" || override === "production") {
    return override;
  }

  const hostname = globalThis.location?.hostname ?? "";
  if (LOCAL_HOSTS.has(hostname) || hostname.endsWith(".local")) {
    return "development";
  }
  if (hostname.includes("staging") || hostname.includes("test.")) {
    return "staging";
  }
  return "production";
}

const activeEnv = resolveEnvironment();
const runtimeOverride = globalThis.__HESTEN_ENV__ || {};

const ENV_DEFAULTS = Object.freeze({
  development: Object.freeze({
    apiBaseUrl: "/hesten-usa/api",
    submissionMode: "demo",
    enableDebugLogs: true
  }),
  staging: Object.freeze({
    apiBaseUrl: "/api",
    submissionMode: "demo",
    enableDebugLogs: true
  }),
  production: Object.freeze({
    apiBaseUrl: "https://api.hestensolutions.com",
    submissionMode: "demo",
    enableDebugLogs: false
  })
});

const selectedDefaults = ENV_DEFAULTS[activeEnv];

/**
 * Immutable frontend runtime configuration.
 * Individual properties can be overridden before bootstrap via `window.__HESTEN_ENV__`.
 * @type {Readonly<AppConfig>}
 */
export const APP_CONFIG = Object.freeze({
  env: activeEnv,
  isDevelopment: activeEnv === "development",
  apiBaseUrl: runtimeOverride.apiBaseUrl || selectedDefaults.apiBaseUrl,
  submissionMode: runtimeOverride.submissionMode || selectedDefaults.submissionMode,
  requestTimeoutMs: Number(runtimeOverride.requestTimeoutMs) || 10000,
  retryAttempts: Number(runtimeOverride.retryAttempts) || 1,
  brand: Object.freeze({
    name: "Hesten Solutions",
    privacyPolicyUrl: runtimeOverride.privacyPolicyUrl || "https://arventa.webflow.io/privacy-policy",
    responseSla: "one business day",
    social: Object.freeze({
      linkedin: "https://www.linkedin.com/company/hesten-solutions-pvt-ltd/",
      instagram: "https://www.instagram.com/hestensolutions/",
      facebook: "https://www.facebook.com/hestensolutions/"
    })
  }),
  features: Object.freeze({
    enableSmoothScroll: runtimeOverride.enableSmoothScroll ?? true,
    enableAnimations: runtimeOverride.enableAnimations ?? true,
    enableDebugLogs: runtimeOverride.enableDebugLogs ?? selectedDefaults.enableDebugLogs
  })
});
