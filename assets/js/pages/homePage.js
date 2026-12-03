/**
 * @fileoverview Home page (`index.html`) animations and sticky service stack controller.
 */

import { canAnimate, initFooterAnimations } from "../components/animations.js";

/**
 * Initializes GSAP scroll reveals and the desktop stacked service card deck.
 */
export function initHomePage() {
  initFooterAnimations({ includeTopParallax: true, includeBottomTilt: true });

  if (canAnimate()) {
    const { gsap, ScrollTrigger } = globalThis;
    gsap.registerPlugin(ScrollTrigger);

    gsap.from(".hero-image", { scale: 1.08, duration: 1.8, ease: "power2.out" });
    gsap.from(".hero-heading", { y: 55, opacity: 0, duration: 1, ease: "power3.out", delay: 0.15 });
    gsap.from(".hero-text, .hero-cta", { y: 25, opacity: 0, duration: 0.8, stagger: 0.14, ease: "power2.out", delay: 0.35 });
    gsap.from(".hero-bottom", {
      y: 14,
      opacity: 0,
      duration: 0.6,
      ease: "power2.out",
      delay: 0.45,
      clearProps: "opacity,transform"
    });

    gsap.utils
      .toArray("main .section-name-wrap, main .section-heading, .wcu-left, .wwb-block, .who-showcase-heading, .free-review-card")
      .forEach((item) => {
        gsap.from(item, {
          y: 30,
          opacity: 0,
          duration: 0.72,
          ease: "power2.out",
          scrollTrigger: { trigger: item, start: "top 88%", once: true }
        });
      });

    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });

    if (document.querySelector(".wcu-image-frame")) {
      const wcuImageZoom = gsap.timeline({
        scrollTrigger: {
          trigger: ".wcu-image-frame",
          start: "top 85%",
          end: "bottom 15%",
          scrub: 0.5
        }
      });
      wcuImageZoom
        .fromTo(".wcu-image", { scale: 1 }, { scale: 1.12, ease: "none", duration: 1 })
        .to(".wcu-image", { scale: 1, ease: "none", duration: 1 });
    }

    gsap.utils.toArray(".service-image img").forEach((image) => {
      gsap.fromTo(
        image,
        { scale: 1.2, yPercent: 12 },
        {
          scale: 1.2,
          yPercent: -12,
          ease: "none",
          scrollTrigger: { trigger: image.parentElement, start: "top bottom", end: "bottom top", scrub: true }
        }
      );
    });

    if (document.querySelector(".who-cards-grid")) {
      gsap.from(".who-feature-card", {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: { trigger: ".who-cards-grid", start: "top 86%", once: true }
      });
    }

    gsap.utils.toArray(".wwb-image").forEach((image) => {
      gsap.fromTo(
        image,
        { scale: 1.15, yPercent: -8 },
        {
          scale: 1.15,
          yPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: image.parentElement, start: "top bottom", end: "bottom top", scrub: true }
        }
      );
    });
  }

  initServiceScrollDeck();
}

/**
 * Sets up the desktop sticky layered service showcase on the homepage.
 */
function initServiceScrollDeck() {
  const serviceCards = Array.from(document.querySelectorAll(".services-section .service-wrap"));
  if (!serviceCards.length) return;
  if (!window.matchMedia("(min-width: 992px)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const serviceList = document.querySelector(".services-section .service-list");
  if (!(serviceList instanceof HTMLElement)) return;

  serviceList.classList.add("is-scroll-stacked");
  const servicePin = document.createElement("div");
  servicePin.className = "service-scroll-pin";
  serviceList.prepend(servicePin);

  serviceCards.forEach((card, index) => {
    /** @type {HTMLElement} */ (card).style.zIndex = index === 0 ? "5" : "1";
    servicePin.appendChild(card);
    if (index === 0) card.classList.add("is-scroll-current");
  });

  const stepDistance = 550;
  let serviceStageHeight = 0;
  /** @type {HTMLElement[]} */
  let serviceSteps = [];

  const setPinHeight = () => {
    if (!window.matchMedia("(min-width: 992px)").matches) return;
    serviceCards.forEach((card) => {
      const el = /** @type {HTMLElement} */ (card);
      el.style.position = "relative";
      el.style.inset = "auto";
      el.style.height = "auto";
      el.style.minHeight = "420px";
    });

    servicePin.style.height = "auto";
    serviceStageHeight = Math.ceil(Math.max(...serviceCards.map((card) => card.getBoundingClientRect().height)));
    servicePin.style.height = `${serviceStageHeight}px`;
    servicePin.style.setProperty("--service-stage-height", `${serviceStageHeight}px`);
    serviceSteps.forEach((step) => {
      step.style.height = `${stepDistance}px`;
    });

    serviceCards.forEach((card) => {
      const el = /** @type {HTMLElement} */ (card);
      el.style.position = "absolute";
      el.style.inset = "0";
      el.style.height = "100%";
      el.style.minHeight = "0";
    });
    globalThis.ScrollTrigger?.refresh?.();
  };

  serviceSteps = serviceCards.slice(1).map(() => {
    const step = document.createElement("div");
    step.className = "service-scroll-step";
    step.style.height = `${stepDistance}px`;
    step.setAttribute("aria-hidden", "true");
    serviceList.appendChild(step);
    return step;
  });

  setPinHeight();
  window.addEventListener("resize", setPinHeight, { passive: true });
  window.addEventListener("load", setPinHeight, { passive: true });

  document.querySelectorAll(".service-image img").forEach((img) => {
    if (!(img instanceof HTMLImageElement)) return;
    img.loading = "eager";
    img.decoding = "async";
    if (!img.complete) {
      img.addEventListener(
        "load",
        () => {
          setPinHeight();
          img.decode?.().catch(() => {});
        },
        { once: true }
      );
    } else {
      img.decode?.().catch(() => {});
    }
  });

  const setCardOffset = (card, contentX, imageX) => {
    /** @type {HTMLElement} */ (card).style.setProperty("--service-text-x", `${contentX}px`);
    /** @type {HTMLElement} */ (card).style.setProperty("--service-image-x", `${imageX}px`);
  };

  const setHiddenEntryOffset = (card, direction) => {
    const contentX = direction > 0 ? -44 : 44;
    const imageX = -contentX;
    const reverse = card.classList.contains("reverse");
    setCardOffset(card, reverse ? -contentX : contentX, reverse ? -imageX : imageX);
  };

  serviceCards.forEach((card, index) => {
    if (index > 0) {
      setHiddenEntryOffset(card, 1);
      card.classList.add("is-scroll-hidden");
    }
  });

  let activeServiceIndex = 0;
  const activateCard = (nextIndex, direction) => {
    if (nextIndex < 0 || nextIndex >= serviceCards.length || nextIndex === activeServiceIndex) return;
    const currentCard = /** @type {HTMLElement} */ (serviceCards[activeServiceIndex]);
    const nextCard = /** @type {HTMLElement} */ (serviceCards[nextIndex]);

    serviceCards.forEach((c) => {
      /** @type {HTMLElement} */ (c).style.zIndex = "1";
    });
    currentCard.style.zIndex = "3";
    nextCard.style.zIndex = "5";

    const contentExitX = direction > 0 ? 44 : -44;
    const imageExitX = -contentExitX;
    const currentIsReverse = currentCard.classList.contains("reverse");
    setCardOffset(
      currentCard,
      currentIsReverse ? -contentExitX : contentExitX,
      currentIsReverse ? -imageExitX : imageExitX
    );
    currentCard.classList.remove("is-scroll-current");
    currentCard.classList.add("is-scroll-hidden");

    setHiddenEntryOffset(nextCard, direction);
    nextCard.classList.remove("is-scroll-hidden");
    nextCard.classList.add("is-scroll-current");
    activeServiceIndex = nextIndex;
  };

  const updateCardsFromScroll = () => {
    if (!window.matchMedia("(min-width: 992px)").matches) return;
    const listRect = serviceList.getBoundingClientRect();
    const pinRect = servicePin.getBoundingClientRect();
    const scrolled = Math.max(0, pinRect.top - listRect.top);

    let targetIndex = activeServiceIndex;
    const currentThreshold = activeServiceIndex * stepDistance;
    if (scrolled > currentThreshold + stepDistance * 0.55 && activeServiceIndex < serviceCards.length - 1) {
      targetIndex = Math.min(serviceCards.length - 1, Math.floor((scrolled + stepDistance * 0.45) / stepDistance));
    } else if (scrolled < currentThreshold - stepDistance * 0.45 && activeServiceIndex > 0) {
      targetIndex = Math.max(0, Math.floor((scrolled + stepDistance * 0.45) / stepDistance));
    }

    if (targetIndex !== activeServiceIndex) {
      activateCard(targetIndex, targetIndex > activeServiceIndex ? 1 : -1);
    }
  };

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        requestAnimationFrame(() => {
          updateCardsFromScroll();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateCardsFromScroll();
}
