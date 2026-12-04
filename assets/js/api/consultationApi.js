/**
 * @fileoverview API module for lead consultation, call booking, and contact inquiries.
 */

import { APP_CONFIG } from "../config/env.js";
import { httpClient } from "../core/httpClient.js";
import { API_ENDPOINTS } from "./endpoints.js";

/**
 * @typedef {Object} LeadSubmissionPayload
 * @property {string} name
 * @property {string} email
 * @property {string} [phone]
 * @property {string} [service]
 * @property {string} [message]
 * @property {boolean} [agreement]
 * @property {string} pageKey
 * @property {string} sourceFormId
 */

/**
 * @typedef {Object} LeadSubmissionResult
 * @property {boolean} ok
 * @property {string} requestId
 * @property {string} submittedAt
 * @property {string} message
 */

/**
 * Simulates an asynchronous API response when running static demo mode on XAMPP.
 * @param {LeadSubmissionPayload} payload
 * @param {string} successMessage
 * @returns {Promise<LeadSubmissionResult>}
 */
function simulateSubmission(payload, successMessage) {
  return new Promise((resolve) => {
    const refCode = `HS-${Date.now().toString(36).toUpperCase()}`;
    globalThis.setTimeout(() => {
      resolve({
        ok: true,
        requestId: refCode,
        submittedAt: new Date().toISOString(),
        message: successMessage || `Thank you ${payload.name}! We will reply within ${APP_CONFIG.brand.responseSla}.`
      });
    }, 220);
  });
}

/**
 * Consultation and inquiry API service.
 */
export const consultationApi = Object.freeze({
  /**
   * Submits a free website/marketing review or service consultation request.
   * @param {LeadSubmissionPayload} payload
   * @returns {Promise<LeadSubmissionResult>}
   */
  async createConsultation(payload) {
    if (APP_CONFIG.submissionMode === "demo") {
      return simulateSubmission(
        payload,
        `Thank you, ${payload.name}! Your consultation request has been received. We will reply within ${APP_CONFIG.brand.responseSla}.`
      );
    }
    return httpClient.post(API_ENDPOINTS.CONSULTATIONS.CREATE, payload);
  },

  /**
   * Submits a "Book A Strategy Call" modal request.
   * @param {LeadSubmissionPayload} payload
   * @returns {Promise<LeadSubmissionResult>}
   */
  async createCallBooking(payload) {
    if (APP_CONFIG.submissionMode === "demo") {
      return simulateSubmission(
        payload,
        `Thanks ${payload.name}! Your call request has been received. We'll reach out within ${APP_CONFIG.brand.responseSla}.`
      );
    }
    return httpClient.post(API_ENDPOINTS.CALL_BOOKINGS.CREATE, payload);
  },

  /**
   * Submits a Contact page inquiry.
   * @param {LeadSubmissionPayload} payload
   * @returns {Promise<LeadSubmissionResult>}
   */
  async createContactInquiry(payload) {
    if (APP_CONFIG.submissionMode === "demo") {
      return simulateSubmission(
        payload,
        `Thank you, ${payload.name}! Your inquiry has been received. We will reply within ${APP_CONFIG.brand.responseSla}.`
      );
    }
    return httpClient.post(API_ENDPOINTS.CONTACT.CREATE, payload);
  }
});
