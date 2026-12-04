/**
 * @fileoverview Services landing page (`service.html`) animations controller.
 */

import { canAnimate, initFooterAnimations } from "../components/animations.js";

/**
 * Initializes hero, stack cards, process steps, and footer animations on `service.html`.
 */
export function initServicesIndexPage() {
  initFooterAnimations({ includeTopParallax: true, includeBottomTilt: true });
  if (!canAnimate()) return;

  const { gsap, ScrollTrigger } = globalThis;
  gsap.registerPlugin(ScrollTrigger);

  if (document.querySelector(".service-hero-heading")) {
    gsap.from(".service-hero-heading", { y: 40, opacity: 0, duration: 1, ease: "power3.out", delay: 0.1 });
  }
  if (document.querySelector(".service-banner-wrap")) {
    gsap.from(".service-banner-wrap", { y: 50, opacity: 0, duration: 1.2, ease: "power3.out", delay: 0.3 });
  }

  gsap.utils.toArray(".service-stack-card, .service-step-item").forEach((el) => {
    gsap.from(el, {
      y: 35,
      opacity: 0,
      duration: 0.75,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });
}
