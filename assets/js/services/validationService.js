/**
 * @fileoverview Pure business validation logic for lead, consultation, and booking forms.
 * Contains zero DOM queries so validation can be reused or unit tested cleanly.
 */

import { ValidationError } from "../core/errors.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_MIN = 7;

/**
 * Validates and normalizes payload fields for a lead form.
 * Throws a `ValidationError` when business constraints are not met.
 * @param {Object} rawInput
 * @param {string} [rawInput.name]
 * @param {string} [rawInput.email]
 * @param {string} [rawInput.phone]
 * @param {string} [rawInput.service]
 * @param {string} [rawInput.message]
 * @param {boolean} [rawInput.agreement]
 * @param {Object} [rules]
 * @param {boolean} [rules.requirePhone=false]
 * @param {boolean} [rules.requireService=false]
 * @param {boolean} [rules.requireMessage=false]
 * @param {boolean} [rules.requireAgreement=false]
 * @returns {{ name: string, email: string, phone: string, service: string, message: string, agreement: boolean }}
 */
export function validateLeadPayload(rawInput, rules = {}) {
  const {
    requirePhone = false,
    requireService = false,
    requireMessage = false,
    requireAgreement = false
  } = rules;

  const normalized = {
    name: String(rawInput?.name ?? "").trim(),
    email: String(rawInput?.email ?? "").trim(),
    phone: String(rawInput?.phone ?? "").trim(),
    service: String(rawInput?.service ?? "").trim(),
    message: String(rawInput?.message ?? "").trim(),
    agreement: Boolean(rawInput?.agreement)
  };

  /** @type {Record<string, string>} */
  const fieldErrors = {};

  if (normalized.name.length < 2) {
    fieldErrors.name = "Please enter your full name (at least 2 characters).";
  }

  if (!EMAIL_REGEX.test(normalized.email)) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (requirePhone && normalized.phone.length === 0) {
    fieldErrors.phone = "Please enter your phone number.";
  } else if (normalized.phone.length > 0) {
    const digitCount = normalized.phone.replace(/\D/g, "").length;
    if (digitCount < PHONE_DIGITS_MIN) {
      fieldErrors.phone = "Please enter a valid phone number.";
    }
  }

  if (requireService && !normalized.service) {
    fieldErrors.service = "Please select a service.";
  }

  if (requireMessage && normalized.message.length < 5) {
    fieldErrors.message = "Please briefly describe how we can help (at least 5 characters).";
  }

  if (requireAgreement && !normalized.agreement) {
    fieldErrors.agreement = "Please accept the Privacy Policy to continue.";
  }

  const firstError = Object.values(fieldErrors)[0];
  if (firstError) {
    throw new ValidationError(firstError, fieldErrors);
  }

  return normalized;
}
