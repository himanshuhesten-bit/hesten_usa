/**
 * @fileoverview Contact page (`contact.html`) animations and client feedback carousel controller.
 */

import { canAnimate, initFooterAnimations } from "../components/animations.js";

/**
 * Curated client feedback slides displayed in the Contact testimonial showcase.
 */
const CLIENT_TESTIMONIALS = Object.freeze([
  Object.freeze({
    author: "Madhura Natu",
    role: "Social Media & Google Growth · Review 1 of 5"
  }),
  Object.freeze({
    author: "Sagar Koshti",
    role: "Website Development · Review 2 of 5"
  }),
  Object.freeze({
    author: "Pravin Raut",
    role: "Delivery & Communication · Review 3 of 5"
  }),
  Object.freeze({
    author: "Vaishnavi Raut",
    role: "Digital Marketing · Review 4 of 5"
  }),
  Object.freeze({
    author: "Abhay Dhurve",
    role: "Digital Strategy · Review 5 of 5"
  })
]);

/**
 * Initializes the "Client Feedback" interactive 3D perspective review card carousel.
 */
function initTestimonialCarousel() {
  const carousel = document.querySelector("[data-testimonial-carousel]");
  if (!carousel) return;

  const cards = [...carousel.querySelectorAll(".cf-card")];
  const dots = [...carousel.querySelectorAll(".cf-dot")];
  const authorEl = carousel.querySelector("[data-testimonial-author]");
  const roleEl = carousel.querySelector("[data-testimonial-role]");
  const prevBtn = carousel.querySelector("[data-testimonial-prev]");
  const nextBtn = carousel.querySelector("[data-testimonial-next]");
  if (!cards.length || !authorEl || !roleEl || !prevBtn || !nextBtn) return;

  let currentIndex = 0;
  let isAnimating = false;
  let textTimer = null;
  let animTimer = null;

  const updateCarousel = (newIndex, immediate = false) => {
    if (!immediate && isAnimating) return;
    isAnimating = !immediate;

    currentIndex = ((newIndex % cards.length) + cards.length) % cards.length;

    cards.forEach((card, i) => {
      const offset = (i - currentIndex + cards.length) % cards.length;
      card.classList.remove("center", "left-1", "left-2", "right-1", "right-2", "hidden");

      if (offset === 0) {
        card.classList.add("center");
      } else if (offset === 1) {
        card.classList.add("right-1");
      } else if (offset === 2) {
        card.classList.add("right-2");
      } else if (offset === cards.length - 1) {
        card.classList.add("left-1");
      } else if (offset === cards.length - 2) {
        card.classList.add("left-2");
      } else {
        card.classList.add("hidden");
      }
    });

    dots.forEach((dot, i) => {
      const active = i === currentIndex;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-pressed", String(active));
    });

    const item = CLIENT_TESTIMONIALS[currentIndex];
    if (immediate) {
      authorEl.textContent = item.author;
      roleEl.textContent = item.role;
      return;
    }

    globalThis.clearTimeout(textTimer);
    globalThis.clearTimeout(animTimer);
    authorEl.style.opacity = "0";
    roleEl.style.opacity = "0";

    textTimer = globalThis.setTimeout(() => {
      authorEl.textContent = item.author;
      roleEl.textContent = item.role;
      authorEl.style.opacity = "1";
      roleEl.style.opacity = "1";
    }, 240);

    animTimer = globalThis.setTimeout(() => {
      isAnimating = false;
    }, 680);
  };

  prevBtn.addEventListener("click", () => updateCarousel(currentIndex - 1));
  nextBtn.addEventListener("click", () => updateCarousel(currentIndex + 1));

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => updateCarousel(i));
  });

  cards.forEach((card, i) => {
    card.addEventListener("click", () => updateCarousel(i));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        updateCarousel(i);
      }
    });
  });

  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      updateCarousel(currentIndex - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      updateCarousel(currentIndex + 1);
    }
  });

  let touchStartX = 0;
  carousel.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  carousel.addEventListener("touchend", (e) => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 50) {
      updateCarousel(diff > 0 ? currentIndex + 1 : currentIndex - 1);
    }
  }, { passive: true });

  updateCarousel(0, true);
}

/**
 * Initializes hero, testimonial switcher, and footer animations for the Contact page.
 */
export function initContactPage() {
  initTestimonialCarousel();
  initFooterAnimations({ includeTopParallax: true, includeBottomTilt: true });
  if (!canAnimate()) return;

  if (document.querySelector(".contact-impact-content")) {
    globalThis.gsap.from(".contact-impact-content", { y: 18, duration: 0.75, ease: "power3.out", delay: 0.08 });
  }
}
