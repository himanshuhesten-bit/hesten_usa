/**
 * @fileoverview Scalable HTTP client built on Fetch API with AbortController timeouts,
 * unified JSON parsing, transient retries, and typed error normalization.
 */

import { APP_CONFIG } from "../config/env.js";
import { ApiError, TimeoutError } from "./errors.js";

/**
 * @typedef {Object} RequestOptions
 * @property {"GET" | "POST" | "PUT" | "PATCH" | "DELETE"} [method="GET"]
 * @property {Record<string, string>} [headers]
 * @property {unknown} [body]
 * @property {number} [timeoutMs]
 * @property {number} [retries]
 */

/**
 * Builds a normalized URL from `APP_CONFIG.apiBaseUrl` and an endpoint path.
 * @param {string} endpoint
 * @returns {string}
 */
function buildUrl(endpoint) {
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }
  const base = APP_CONFIG.apiBaseUrl.replace(/\/+$/, "");
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${base}${cleanEndpoint}`;
}

/**
 * Safely parses a Fetch Response body as JSON or falls back to text.
 * @param {Response} response
 * @returns {Promise<unknown>}
 */
async function parseResponseBody(response) {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json().catch(() => null);
  }
  const text = await response.text().catch(() => "");
  return text || null;
}

/**
 * Executes a single HTTP request with AbortController timeout support.
 * @template T
 * @param {string} endpoint
 * @param {RequestOptions} [options={}]
 * @returns {Promise<T>}
 */
export async function httpRequest(endpoint, options = {}) {
  const {
    method = "GET",
    headers = {},
    body,
    timeoutMs = APP_CONFIG.requestTimeoutMs,
    retries = method === "GET" ? APP_CONFIG.retryAttempts : 0
  } = options;

  const url = buildUrl(endpoint);
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timerId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method,
        headers: {
          Accept: "application/json",
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
          ...headers
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });

      const payload = await parseResponseBody(response);

      if (!response.ok) {
        const serverMessage =
          (payload && typeof payload === "object" && "message" in payload && String(payload.message)) ||
          `HTTP ${response.status} (${response.statusText || "Request failed"})`;
        throw new ApiError(serverMessage, {
          status: response.status,
          endpoint
        });
      }

      return /** @type {T} */ (payload);
    } catch (err) {
      if (err?.name === "AbortError") {
        lastError = new TimeoutError(endpoint, timeoutMs);
      } else if (err instanceof ApiError) {
        lastError = err;
      } else {
        lastError = new ApiError("Network request failed. Please check your connection.", {
          status: 0,
          endpoint,
          cause: err
        });
      }

      const shouldRetry = attempt < retries && (lastError instanceof TimeoutError || lastError.status >= 500 || lastError.status === 0);
      if (!shouldRetry) {
        throw lastError;
      }
    } finally {
      globalThis.clearTimeout(timerId);
    }
  }

  throw lastError;
}

/**
 * Reusable HTTP client helper methods.
 */
export const httpClient = Object.freeze({
  /**
   * @template T
   * @param {string} endpoint
   * @param {Omit<RequestOptions, "method" | "body">} [options]
   * @returns {Promise<T>}
   */
  get(endpoint, options = {}) {
    return httpRequest(endpoint, { ...options, method: "GET" });
  },

  /**
   * @template T
   * @param {string} endpoint
   * @param {unknown} body
   * @param {Omit<RequestOptions, "method" | "body">} [options]
   * @returns {Promise<T>}
   */
  post(endpoint, body, options = {}) {
    return httpRequest(endpoint, { ...options, method: "POST", body });
  }
});
