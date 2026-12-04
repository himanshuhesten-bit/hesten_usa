/**
 * @fileoverview Reusable "Book A Strategy Call" modal component.
 * Renders the accessible dialog UI, syncs visibility with `appStore`,
 * and delegates validation + API submission to `formSubmissionService`.
 */

import { submitLeadForm } from "../services/formSubmissionService.js";
import { appActions, appStore } from "../state/appStore.js";

const FORM_ID = "bookCallForm";

/**
 * Ensures the modal element exists in `document.body` and returns it.
 * @returns {HTMLDivElement}
 */
function ensureModalElement() {
  const existing = /** @type {HTMLDivElement | null} */ (document.getElementById("bookCallModal"));
  if (existing) return existing;

  const modal = document.createElement("div");
  modal.id = "bookCallModal";
  modal.className = "book-call-backdrop";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "bookCallModalTitle");
  modal.setAttribute("aria-hidden", "true");

  modal.innerHTML = `
    <div class="book-call-dialog">
      <div class="book-call-header">
        <div class="book-call-header-text">
          <span class="book-call-kicker"><i class="bi bi-telephone-outbound-fill"></i> Free Consultation</span>
          <h2 id="bookCallModalTitle">Book A Strategy Call</h2>
          <p>Share your contact details—we'll reach out within 24 business hours.</p>
        </div>
        <button type="button" class="book-call-close" aria-label="Close booking popup">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <div class="book-call-body">
        <form id="bookCallForm" class="book-call-form" novalidate>
          <div class="book-call-row-2">
            <div class="book-call-field">
              <i class="bi bi-person book-call-input-icon" aria-hidden="true"></i>
              <input type="text" id="bcName" name="name" placeholder="Name *" required autocomplete="name" aria-label="Name">
            </div>
            <div class="book-call-field">
              <i class="bi bi-telephone book-call-input-icon" aria-hidden="true"></i>
              <input type="tel" id="bcPhone" name="phone" placeholder="Phone No. *" required autocomplete="tel" aria-label="Phone Number">
            </div>
          </div>

          <div class="book-call-field">
            <i class="bi bi-envelope book-call-input-icon" aria-hidden="true"></i>
            <input type="email" id="bcEmail" name="email" placeholder="Email *" required autocomplete="email" aria-label="Email">
          </div>

          <div class="book-call-field book-call-textarea-wrap">
            <i class="bi bi-chat-dots book-call-input-icon" aria-hidden="true"></i>
            <textarea id="bcMessage" name="message" rows="2" placeholder="Message (optional — tell us briefly what you need)" aria-label="Message"></textarea>
          </div>

          <p class="book-call-error" id="bookCallError" role="alert" hidden></p>

          <button type="submit" class="book-call-submit">
            <span>Request Free Call</span>
            <i class="bi bi-arrow-up-right"></i>
          </button>

          <div class="book-call-trust">
            <span><i class="bi bi-shield-check"></i> No obligation</span>
            <span><i class="bi bi-clock"></i> Response in 24h</span>
            <span><i class="bi bi-geo-alt"></i> US &amp; Global Delivery</span>
          </div>
        </form>

        <div class="book-call-success" id="bookCallSuccess" hidden>
          <div class="book-call-success-badge">
            <i class="bi bi-check-lg"></i>
          </div>
          <h3>Call Request Confirmed!</h3>
          <p id="bookCallSuccessText">Thank you! Our team has received your consultation request and will reach out within one business day.</p>
          <button type="button" class="book-call-done-btn" id="bookCallDoneBtn">Done</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  return modal;
}

/**
 * Mounts and wires the global Book a Call modal UI component.
 */
export function initBookCallModal() {
  const modal = ensureModalElement();
  const form = /** @type {HTMLFormElement} */ (modal.querySelector(`#${FORM_ID}`));
  const successBox = /** @type {HTMLElement} */ (modal.querySelector("#bookCallSuccess"));
  const successText = /** @type {HTMLElement} */ (modal.querySelector("#bookCallSuccessText"));
  const errorEl = /** @type {HTMLElement} */ (modal.querySelector("#bookCallError"));
  const closeBtn = /** @type {HTMLButtonElement} */ (modal.querySelector(".book-call-close"));
  const doneBtn = /** @type {HTMLButtonElement} */ (modal.querySelector("#bookCallDoneBtn"));
  const submitBtn = /** @type {HTMLButtonElement} */ (modal.querySelector(".book-call-submit"));
  const nameInput = /** @type {HTMLInputElement} */ (modal.querySelector("#bcName"));

  /** @type {HTMLElement | null} */
  let lastTrigger = null;

  appStore.subscribe((state, prevState) => {
    if (state.bookCallModalOpen !== prevState.bookCallModalOpen) {
      const isOpen = state.bookCallModalOpen;
      modal.classList.toggle("is-open", isOpen);
      modal.setAttribute("aria-hidden", String(!isOpen));
      document.body.classList.toggle("book-call-lock", isOpen);

      if (isOpen) {
        form.hidden = false;
        successBox.hidden = true;
        errorEl.hidden = true;
        globalThis.setTimeout(() => nameInput.focus(), 140);
      } else if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    const formState = state.forms[FORM_ID];
    const prevFormState = prevState.forms[FORM_ID];
    if (formState && formState !== prevFormState) {
      const isSubmitting = formState.status === "submitting";
      submitBtn.disabled = isSubmitting;
      submitBtn.classList.toggle("is-loading", isSubmitting);

      if (formState.status === "error") {
        errorEl.textContent = formState.message;
        errorEl.hidden = false;
      } else if (formState.status === "success") {
        errorEl.hidden = true;
        successText.textContent = formState.message;
        form.hidden = true;
        successBox.hidden = false;
        form.reset();
      }
    }
  });

  document.addEventListener(
    "click",
    (event) => {
      const trigger = /** @type {HTMLElement | null} */ (
        /** @type {Element} */ (event.target).closest("nav.site-nav a.button-link, [data-open-book-call]")
      );
      if (!trigger) return;

      event.preventDefault();
      event.stopPropagation();
      lastTrigger = trigger;
      appActions.setBookCallModalOpen(true);
    },
    true
  );

  closeBtn.addEventListener("click", () => appActions.setBookCallModalOpen(false));
  doneBtn.addEventListener("click", () => appActions.setBookCallModalOpen(false));

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      appActions.setBookCallModalOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && appStore.getState().bookCallModalOpen) {
      appActions.setBookCallModalOpen(false);
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (appStore.getState().forms[FORM_ID]?.status === "submitting") return;

    const formData = new FormData(form);
    await submitLeadForm(
      "bookCall",
      FORM_ID,
      {
        name: formData.get("name"),
        phone: formData.get("phone"),
        email: formData.get("email"),
        message: formData.get("message")
      },
      { requirePhone: true }
    );
  });
}
