/**
 * @fileoverview Environment-aware structured frontend logger.
 */

import { APP_CONFIG } from "../config/env.js";

const PREFIX = "[Hesten]";

/**
 * Lightweight structured logger gated by `APP_CONFIG.features.enableDebugLogs`.
 */
export const logger = Object.freeze({
  /**
   * Emits debug messages only in development / debug-enabled environments.
   * @param {string} message
   * @param {unknown} [meta]
   */
  debug(message, meta) {
    if (!APP_CONFIG.features.enableDebugLogs) return;
    if (meta !== undefined) {
      console.debug(PREFIX, message, meta);
    } else {
      console.debug(PREFIX, message);
    }
  },

  /**
   * Emits informational logs in debug-enabled environments.
   * @param {string} message
   * @param {unknown} [meta]
   */
  info(message, meta) {
    if (!APP_CONFIG.features.enableDebugLogs) return;
    if (meta !== undefined) {
      console.info(PREFIX, message, meta);
    } else {
      console.info(PREFIX, message);
    }
  },

  /**
   * Emits non-fatal warnings across all environments.
   * @param {string} message
   * @param {unknown} [meta]
   */
  warn(message, meta) {
    if (meta !== undefined) {
      console.warn(PREFIX, message, meta);
    } else {
      console.warn(PREFIX, message);
    }
  },

  /**
   * Emits error diagnostics across all environments.
   * @param {string} message
   * @param {unknown} [meta]
   */
  error(message, meta) {
    if (meta !== undefined) {
      console.error(PREFIX, message, meta);
    } else {
      console.error(PREFIX, message);
    }
  }
});
