/**
 * @fileoverview Frontend application entrypoint.
 * Coordinates global error handling, state initialization, shared UI components,
 * and route-specific page controllers.
 */

import { initSmoothScroll } from "./components/animations.js";
import { initBookCallModal } from "./components/bookCallModal.js";
import { initConsultationForms } from "./components/consultationForm.js";
import { initNavbar } from "./components/navbar.js";
import { initToast } from "./components/toast.js";
import { APP_CONFIG } from "./config/env.js";
import { verifyVendorDependencies } from "./config/dependencies.js";
import { getCurrentPageKey } from "./config/routes.js";
import { installGlobalErrorHandlers, safeRun } from "./core/errors.js";
import { logger } from "./core/logger.js";
import { initAboutPage } from "./pages/aboutPage.js";
import { initContactPage } from "./pages/contactPage.js?v=1.1";
import { initHomePage } from "./pages/homePage.js";
import { initPortfolioPage } from "./pages/portfolioPage.js?v=1.5";
import { initServiceDetailPage } from "./pages/serviceDetailPage.js?v=1.1";
import { initServicesIndexPage } from "./pages/servicesIndexPage.js";
import { appActions } from "./state/appStore.js";

const PAGE_CONTROLLERS = Object.freeze({
  index: initHomePage,
  about: initAboutPage,
  portfolio: initPortfolioPage,
  contact: initContactPage,
  service: initServicesIndexPage,
  "digital-marketing": initServiceDetailPage,
  "web-development": initServiceDetailPage,
  "website-design": initServiceDetailPage,
  "mobile-application-development": initServiceDetailPage,
  "it-consulting": initServiceDetailPage,
  "software-development": initServiceDetailPage
});

/**
 * Bootstraps shared UI infrastructure and the matching page controller.
 */
function bootstrapApp() {
  installGlobalErrorHandlers(logger, (msg) => appActions.showToast(msg, "error"));

  const pageKey = getCurrentPageKey();
  appActions.setActivePage(pageKey);
  verifyVendorDependencies();
  logger.debug("Bootstrapping frontend application", { env: APP_CONFIG.env, pageKey });

  safeRun("toast", initToast, logger);
  safeRun("smooth-scroll", initSmoothScroll, logger);
  safeRun("navbar", initNavbar, logger);
  safeRun("consultation-forms", initConsultationForms, logger);
  safeRun("book-call-modal", initBookCallModal, logger);

  const pageController = PAGE_CONTROLLERS[pageKey];
  if (typeof pageController === "function") {
    safeRun(`page:${pageKey}`, pageController, logger);
  } else {
    logger.debug(`No dedicated page controller registered for "${pageKey}"`);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapApp, { once: true });
} else {
  bootstrapApp();
}
