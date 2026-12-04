/**
 * @fileoverview Centralized API endpoint definitions.
 */

/**
 * Versioned REST endpoints consumed by the frontend API layer.
 * @type {Readonly<Record<string, Readonly<Record<string, string>>>>}
 */
export const API_ENDPOINTS = Object.freeze({
  CONSULTATIONS: Object.freeze({
    CREATE: "/v1/consultations"
  }),
  CALL_BOOKINGS: Object.freeze({
    CREATE: "/v1/call-bookings"
  }),
  CONTACT: Object.freeze({
    CREATE: "/v1/contact-inquiries"
  })
});
