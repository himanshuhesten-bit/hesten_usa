/**
 * @fileoverview Centralized frontend application state store and domain actions.
 */

import { APP_CONFIG } from "../config/env.js";
import { Store } from "./store.js";

/**
 * @typedef {"idle" | "submitting" | "success" | "error"} AsyncStatus
 */

/**
 * @typedef {Object} FormState
 * @property {AsyncStatus} status
 * @property {string} message
 * @property {string | null} requestId
 */

/**
 * @typedef {Object} ToastState
 * @property {boolean} visible
 * @property {"success" | "error" | "info"} variant
 * @property {string} message
 */

/**
 * @typedef {Object} AppState
 * @property {string} activePage
 * @property {string} env
 * @property {boolean} navMenuOpen
 * @property {boolean} servicesDropdownOpen
 * @property {boolean} bookCallModalOpen
 * @property {Record<string, FormState>} forms
 * @property {ToastState} toast
 */

const initialState = {
  activePage: "index",
  env: APP_CONFIG.env,
  navMenuOpen: false,
  servicesDropdownOpen: false,
  bookCallModalOpen: false,
  forms: {},
  toast: {
    visible: false,
    variant: "info",
    message: ""
  }
};

export const appStore = new Store(initialState);

/**
 * State actions mutating `appStore` consistently across UI components.
 */
export const appActions = Object.freeze({
  /** @param {string} activePage */
  setActivePage(activePage) {
    appStore.setState({ activePage });
  },

  /** @param {boolean} [force] */
  toggleNavMenu(force) {
    appStore.setState((prev) => ({
      navMenuOpen: typeof force === "boolean" ? force : !prev.navMenuOpen
    }));
  },

  /** @param {boolean} [force] */
  toggleServicesDropdown(force) {
    appStore.setState((prev) => ({
      servicesDropdownOpen: typeof force === "boolean" ? force : !prev.servicesDropdownOpen
    }));
  },

  /** @param {boolean} isOpen */
  setBookCallModalOpen(isOpen) {
    appStore.setState((prev) => ({
      bookCallModalOpen: isOpen,
      navMenuOpen: isOpen ? false : prev.navMenuOpen,
      servicesDropdownOpen: isOpen ? false : prev.servicesDropdownOpen
    }));
  },

  /**
   * Updates submission status for a specific form (`consultationForm`, `contactPageForm`, `bookCallForm`).
   * @param {string} formId
   * @param {FormState} formState
   */
  setFormState(formId, formState) {
    appStore.setState((prev) => ({
      forms: {
        ...prev.forms,
        [formId]: Object.freeze({ ...formState })
      }
    }));
  },

  /**
   * Shows a temporary toast notification.
   * @param {string} message
   * @param {"success" | "error" | "info"} [variant="info"]
   */
  showToast(message, variant = "info") {
    appStore.setState({
      toast: Object.freeze({
        visible: true,
        variant,
        message
      })
    });
  },

  /** Hides the active toast notification. */
  hideToast() {
    appStore.setState((prev) => ({
      toast: Object.freeze({
        ...prev.toast,
        visible: false
      })
    }));
  }
});
