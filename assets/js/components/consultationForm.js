/**
 * @fileoverview Reusable consultation and contact form UI component.
 * Replaces inline `onsubmit="alert(...)"` handlers with centralized validation,
 * environment-configured privacy links, `appStore` state, and inline/toast status UI.
 */

import { APP_CONFIG } from "../config/env.js";
import { submitLeadForm } from "../services/formSubmissionService.js";
import { appStore } from "../state/appStore.js";

/**
 * Ensures an accessible inline status banner exists inside the given form.
 * @param {HTMLFormElement} form
 * @returns {HTMLElement}
 */
function ensureStatusElement(form) {
  const existingContactStatus = form.querySelector("#contactFormStatus");
  if (existingContactStatus instanceof HTMLElement) {
    return existingContactStatus;
  }

  let feedbackEl = form.querySelector("[data-form-feedback]");
  if (feedbackEl instanceof HTMLElement) {
    return feedbackEl;
  }

  feedbackEl = document.createElement("div");
  feedbackEl.setAttribute("data-form-feedback", "true");
  feedbackEl.className = "hs-form-status";
  feedbackEl.setAttribute("role", "status");
  feedbackEl.setAttribute("aria-live", "polite");
  form.appendChild(feedbackEl);
  return /** @type {HTMLElement} */ (feedbackEl);
}

/**
 * Hydrates `.review-privacy-link` anchors from `APP_CONFIG.brand.privacyPolicyUrl`.
 * @param {ParentNode} root
 */
function syncPrivacyLinks(root) {
  root.querySelectorAll(".review-privacy-link").forEach((anchor) => {
    if (anchor instanceof HTMLAnchorElement) {
      anchor.href = APP_CONFIG.brand.privacyPolicyUrl;
    }
  });
}

/**
 * Attaches centralized submission handling to `#consultationForm` and `#contactPageForm`.
 */
export function initConsultationForms() {
  syncPrivacyLinks(document);

  const forms = Array.from(document.querySelectorAll("#consultationForm, #contactPageForm"));
  if (!forms.length) return;

  forms.forEach((formEl) => {
    if (!(formEl instanceof HTMLFormElement)) return;

    // Strip any legacy inline handler and enforce custom JS validation feedback.
    formEl.removeAttribute("onsubmit");
    formEl.setAttribute("novalidate", "novalidate");

    const formId = formEl.id || "consultationForm";
    const isContactPage = formId === "contactPageForm";
    const statusEl = ensureStatusElement(formEl);
    const submitBtn = formEl.querySelector('button[type="submit"]');
    const defaultBtnText = submitBtn ? submitBtn.textContent.trim() : "";

    appStore.subscribe((state, prevState) => {
      const formState = state.forms[formId];
      const prevFormState = prevState.forms[formId];
      if (!formState || formState === prevFormState) return;

      const isSubmitting = formState.status === "submitting";
      if (submitBtn instanceof HTMLButtonElement) {
        submitBtn.disabled = isSubmitting;
        submitBtn.textContent = isSubmitting ? "Sending..." : defaultBtnText;
      }

      if (formState.status === "success") {
        statusEl.className = isContactPage
          ? "contact-form-status is-visible"
          : "hs-form-status hs-form-status--success is-visible";
        statusEl.textContent = formState.message;
        formEl.reset();
      } else if (formState.status === "error") {
        statusEl.className = "hs-form-status hs-form-status--error is-visible";
        statusEl.textContent = formState.message;
      } else if (isSubmitting) {
        statusEl.className = "hs-form-status";
        statusEl.textContent = "";
      }
    });

    formEl.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (appStore.getState().forms[formId]?.status === "submitting") return;

      const formData = new FormData(formEl);
      const serviceSelect = formEl.querySelector('select[name="service"]');
      const agreementInput = formEl.querySelector('input[name="agreement"]');
      const phoneInput = formEl.querySelector('input[name="phone"]');
      const messageInput = formEl.querySelector('textarea[name="message"]');

      await submitLeadForm(
        isContactPage ? "contact" : "consultation",
        formId,
        {
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          service: formData.get("service"),
          message: formData.get("message"),
          agreement: agreementInput instanceof HTMLInputElement ? agreementInput.checked : true
        },
        {
          requirePhone: phoneInput instanceof HTMLInputElement && phoneInput.required,
          requireService: serviceSelect instanceof HTMLSelectElement && serviceSelect.required,
          requireMessage: messageInput instanceof HTMLTextAreaElement && messageInput.required,
          requireAgreement: agreementInput instanceof HTMLInputElement && agreementInput.required
        }
      );
    });
  });
}
