/**
 * @fileoverview Shared navigation bar component (mobile menu + Services dropdown)
 * synchronized with centralized `appStore` state.
 */

import { appActions, appStore } from "../state/appStore.js";

/**
 * Initializes header navigation behavior across every page.
 * Unifies the mobile toggle class (`.show`) cleanly while keeping `aria-expanded` in sync.
 */
export function initNavbar() {
  const menuToggle = document.querySelector(".mobile-menu-toggle");
  const mainNav = document.getElementById("mainNav");
  const servicesDropdown = document.querySelector(".nav-dropdown");
  const servicesToggle = document.querySelector(".service-dropdown-toggle");
  const dropdownChevron = servicesToggle?.querySelector(".service-dropdown-chevron");

  if (!menuToggle && !servicesDropdown) return;

  appStore.subscribe((state) => {
    if (mainNav && menuToggle) {
      mainNav.classList.toggle("show", state.navMenuOpen);
      mainNav.classList.toggle("is-open", state.navMenuOpen);
      menuToggle.setAttribute("aria-expanded", String(state.navMenuOpen));
    }
    if (servicesDropdown && servicesToggle) {
      servicesDropdown.classList.toggle("is-open", state.servicesDropdownOpen);
      servicesToggle.setAttribute("aria-expanded", String(state.servicesDropdownOpen));
    }
  }, true);

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      appActions.toggleNavMenu();
    });
  }

  if (dropdownChevron) {
    dropdownChevron.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      appActions.toggleServicesDropdown();
    });
  }

  if (servicesDropdown && servicesToggle) {
    servicesToggle.addEventListener("click", (event) => {
      if (window.innerWidth < 992 && !servicesDropdown.classList.contains("is-open")) {
        event.preventDefault();
        appActions.toggleServicesDropdown(true);
      }
    });

    servicesDropdown.querySelectorAll(".service-dropdown a").forEach((link) => {
      link.addEventListener("click", () => {
        appActions.toggleServicesDropdown(false);
        if (window.matchMedia("(max-width: 991.98px)").matches) {
          appActions.toggleNavMenu(false);
        }
      });
    });

    document.addEventListener("click", (event) => {
      if (appStore.getState().servicesDropdownOpen && !servicesDropdown.contains(/** @type {Node} */ (event.target))) {
        appActions.toggleServicesDropdown(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && appStore.getState().servicesDropdownOpen) {
        appActions.toggleServicesDropdown(false);
        servicesToggle.focus();
      }
    });
  }
}
