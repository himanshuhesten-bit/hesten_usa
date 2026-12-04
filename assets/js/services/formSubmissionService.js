/**
 * @fileoverview Business orchestration service for form submissions.
 * Connects pure validation rules, the scalable API layer, error normalization, and app state.
 */

import { consultationApi } from "../api/consultationApi.js";
import { getUserFriendlyErrorMessage } from "../core/errors.js";
import { logger } from "../core/logger.js";
import { appActions, appStore } from "../state/appStore.js";
import { validateLeadPayload } from "./validationService.js";

/**
 * Submits a validated lead request for either consultation, contact, or strategy call booking.
 * Updates `appStore` form state cleanly and guarantees structured success/error output.
 * @param {"consultation" | "contact" | "bookCall"} kind
 * @param {string} formId
 * @param {Record<string, unknown>} rawInput
 * @param {Object} [validationRules]
 * @returns {Promise<{ ok: true, requestId: string, message: string } | { ok: false, error: unknown, message: string }>}
 */
export async function submitLeadForm(kind, formId, rawInput, validationRules = {}) {
  appActions.setFormState(formId, {
    status: "submitting",
    message: "Sending your request...",
    requestId: null
  });

  try {
    const validated = validateLeadPayload(rawInput, validationRules);
    const payload = {
      ...validated,
      pageKey: appStore.getState().activePage,
      sourceFormId: formId
    };

    let response;
    if (kind === "bookCall") {
      response = await consultationApi.createCallBooking(payload);
    } else if (kind === "contact") {
      response = await consultationApi.createContactInquiry(payload);
    } else {
      response = await consultationApi.createConsultation(payload);
    }

    appActions.setFormState(formId, {
      status: "success",
      message: response.message,
      requestId: response.requestId
    });
    appActions.showToast(response.message, "success");
    logger.info(`Lead submitted (${kind})`, { formId, requestId: response.requestId });

    return {
      ok: true,
      requestId: response.requestId,
      message: response.message
    };
  } catch (error) {
    const friendlyMessage = getUserFriendlyErrorMessage(error);
    appActions.setFormState(formId, {
      status: "error",
      message: friendlyMessage,
      requestId: null
    });
    appActions.showToast(friendlyMessage, "error");
    logger.warn(`Lead submission failed (${kind})`, { formId, error });

    return {
      ok: false,
      error,
      message: friendlyMessage
    };
  }
}
