/**
 * @fileoverview About page (`about.html`) controller for counters, entrance animations, and parallax.
 */

import { canAnimate, initFooterAnimations } from "../components/animations.js";
import { initCounters } from "../components/counters.js";

/**
 * Initializes interactive counters and scroll animations on the About page.
 */
export function initAboutPage() {
  initCounters();
  initFooterAnimations({ includeTopParallax: true, includeBottomTilt: true });

  if (!canAnimate()) return;

  const { gsap, ScrollTrigger } = globalThis;
  gsap.registerPlugin(ScrollTrigger);

  if (document.querySelector(".about-impact-content")) {
    gsap.from(".about-impact-content", { y: 18, duration: 0.75, ease: "power3.out", delay: 0.08 });
  }

  if (document.querySelector(".about-story-visual")) {
    gsap.from(".about-story-visual", {
      y: 32,
      scale: 0.96,
      duration: 0.85,
      ease: "power3.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger: ".about-story-visual",
        start: "top 86%",
        once: true
      }
    });
  }

  if (document.querySelector(".about-story-img") && document.querySelector(".about-story-img-card")) {
    gsap.fromTo(
      ".about-story-img",
      { scale: 1.12, yPercent: -6 },
      {
        scale: 1.12,
        yPercent: 6,
        ease: "none",
        scrollTrigger: {
          trigger: ".about-story-img-card",
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      }
    );
  }
}
