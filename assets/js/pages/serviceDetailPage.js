/**
 * @fileoverview Shared controller for all service detail pages
 * (`digital-marketing`, `web-development`, `website-design`,
 * `mobile-application-development`, `it-consulting`, `software-development`).
 */

import { canAnimate, initFooterAnimations } from "../components/animations.js";
import { initBlogSliders } from "../components/blogSlider.js";
import { initDiffSwitchers } from "../components/diffSwitcher.js";
import { initFlipCards } from "../components/flipCards.js";

/**
 * Initializes slider, interactive tab switcher, flip cards, and scroll reveals.
 */
export function initServiceDetailPage() {
  initBlogSliders();
  initDiffSwitchers();
  initFlipCards();
  initFooterAnimations({ includeTopParallax: true, includeBottomTilt: true });

  if (!canAnimate()) return;

  const { gsap, ScrollTrigger } = globalThis;
  gsap.registerPlugin(ScrollTrigger);

  if (document.querySelector(".dm-overview-visual")) {
    gsap.from(".dm-overview-visual", {
      y: 34,
      scale: 0.96,
      duration: 0.85,
      ease: "power3.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger: ".dm-overview-visual",
        start: "top 86%",
        once: true
      }
    });
  }

  if (document.querySelector(".dm-diagram-img") && document.querySelector(".dm-diagram-card")) {
    gsap.fromTo(
      ".dm-diagram-img",
      { scale: 1.12, yPercent: -6 },
      {
        scale: 1.12,
        yPercent: 6,
        ease: "none",
        scrollTrigger: {
          trigger: ".dm-diagram-card",
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      }
    );
  }
}
