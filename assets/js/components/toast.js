/**
 * @fileoverview Accessible notification toast component subscribed to `appStore.toast`.
 */

import { appActions, appStore } from "../state/appStore.js";

const AUTO_HIDE_MS = 4500;

/**
 * Mounts and subscribes a single global toast banner to `appStore`.
 * @returns {() => void} Cleanup/unsubscribe function.
 */
export function initToast() {
  let container = document.getElementById("hsToastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "hsToastContainer";
    container.className = "hs-toast-container";
    container.setAttribute("aria-live", "polite");
    container.setAttribute("aria-atomic", "true");
    document.body.appendChild(container);
  }

  let hideTimerId = null;

  return appStore.subscribe((state, prevState) => {
    if (state.toast === prevState.toast && container.childElementCount === 0 && !state.toast.visible) {
      return;
    }

    globalThis.clearTimeout(hideTimerId);
    container.replaceChildren();

    if (!state.toast.visible || !state.toast.message) {
      return;
    }

    const toastEl = document.createElement("div");
    toastEl.className = `hs-toast hs-toast--${state.toast.variant}`;
    toastEl.setAttribute("role", state.toast.variant === "error" ? "alert" : "status");

    const textEl = document.createElement("span");
    textEl.className = "hs-toast-message";
    textEl.textContent = state.toast.message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "hs-toast-close";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    closeBtn.textContent = "\u00d7";
    closeBtn.addEventListener("click", () => appActions.hideToast());

    toastEl.append(textEl, closeBtn);
    container.appendChild(toastEl);

    hideTimerId = globalThis.setTimeout(() => {
      appActions.hideToast();
    }, AUTO_HIDE_MS);
  });
}
