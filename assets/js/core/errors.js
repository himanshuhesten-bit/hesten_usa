/**
 * @fileoverview Application-wide typed error classes and global error boundary listeners.
 */

/**
 * Base application error with normalized code and optional context metadata.
 */
export class AppError extends Error {
  /**
   * @param {string} message - Human-readable error message.
   * @param {Object} [options]
   * @param {string} [options.code="APP_ERROR"] - Machine-readable error code.
   * @param {unknown} [options.cause] - Underlying caught error.
   * @param {Record<string, unknown>} [options.context] - Non-sensitive debugging metadata.
   */
  constructor(message, { code = "APP_ERROR", cause = undefined, context = {} } = {}) {
    super(message, cause !== undefined ? { cause } : undefined);
    this.name = this.constructor.name;
    this.code = code;
    this.context = context;
  }
}

/**
 * Error thrown when user input or business validation fails.
 */
export class ValidationError extends AppError {
  /**
   * @param {string} message
   * @param {Record<string, string>} [fieldErrors={}]
   */
  constructor(message, fieldErrors = {}) {
    super(message, { code: "VALIDATION_ERROR", context: { fieldErrors } });
    this.fieldErrors = fieldErrors;
  }
}

/**
 * Error thrown when an HTTP/API request returns a non-OK response or network failure.
 */
export class ApiError extends AppError {
  /**
   * @param {string} message
   * @param {Object} [options]
   * @param {number} [options.status=0]
   * @param {string} [options.endpoint=""]
   * @param {unknown} [options.cause]
   */
  constructor(message, { status = 0, endpoint = "", cause = undefined } = {}) {
    super(message, { code: "API_ERROR", cause, context: { status, endpoint } });
    this.status = status;
    this.endpoint = endpoint;
  }
}

/**
 * Error thrown when an async operation exceeds the configured timeout.
 */
export class TimeoutError extends ApiError {
  /**
   * @param {string} endpoint
   * @param {number} timeoutMs
   */
  constructor(endpoint, timeoutMs) {
    super(`Request to "${endpoint}" timed out after ${timeoutMs}ms.`, {
      status: 408,
      endpoint
    });
    this.code = "TIMEOUT_ERROR";
    this.timeoutMs = timeoutMs;
  }
}

/**
 * Extracts a safe user-facing message from an unknown thrown value.
 * @param {unknown} error
 * @param {string} [fallback="Something went wrong. Please try again."]
 * @returns {string}
 */
export function getUserFriendlyErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error instanceof ValidationError) {
    return error.message;
  }
  if (error instanceof TimeoutError) {
    return "The request took too long to respond. Please check your connection and try again.";
  }
  if (error instanceof ApiError) {
    return error.status >= 500
      ? "Our server encountered an issue processing your request. Please try again shortly."
      : error.message || fallback;
  }
  if (error instanceof AppError && error.message) {
    return error.message;
  }
  return fallback;
}

/**
 * Wraps an initialization step in a safe boundary so non-critical UI failures
 * do not break the rest of the page.
 * @param {string} featureName
 * @param {() => void} fn
 * @param {{ error: (msg: string, meta?: unknown) => void }} logger
 * @returns {boolean} True when the feature initialized cleanly.
 */
export function safeRun(featureName, fn, logger) {
  try {
    fn();
    return true;
  } catch (err) {
    logger?.error?.(`Failed to initialize "${featureName}"`, err);
    return false;
  }
}

/**
 * Registers global `error` and `unhandledrejection` handlers once per page load.
 * @param {{ error: (msg: string, meta?: unknown) => void }} logger
 * @param {(message: string) => void} [onCriticalError]
 */
export function installGlobalErrorHandlers(logger, onCriticalError) {
  if (globalThis.__hestenErrorHandlersInstalled) return;
  globalThis.__hestenErrorHandlersInstalled = true;

  window.addEventListener("error", (event) => {
    logger.error("Uncaught runtime error", {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno
    });
  });

  window.addEventListener("unhandledrejection", (event) => {
    logger.error("Unhandled promise rejection", event.reason);
    if (event.reason instanceof ApiError && typeof onCriticalError === "function") {
      onCriticalError(getUserFriendlyErrorMessage(event.reason));
    }
  });
}
