import { prefersReducedMotion } from "./motion.js";

// Reveal fires when the element's top climbs 25% above the viewport bottom,
// measured against the viewport (never as a fraction of the element itself).
// Elements marked data-reveal-on="load" play their entrance on page load
// instead of waiting for scroll.
const VIEWPORT_ROOT_MARGIN = "0px 0px -25% 0px";
const STAGGER_STEP_MS = 90;
const STAGGER_MAX_STEPS = 5;

export function initReveal(root = document) {
  const targets = Array.from(root.querySelectorAll("[data-reveal]:not(.is-revealed)"));
  if (!targets.length) return;

  if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
    targets.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  targets.forEach((el) => {
    const explicit = el.getAttribute("data-reveal-delay");
    if (explicit !== null) el.style.setProperty("--reveal-delay", `${Number(explicit) || 0}ms`);
  });

  const loadTargets = [];
  const scrollTargets = [];
  targets.forEach((el) => {
    if (el.getAttribute("data-reveal-on") === "load") loadTargets.push(el);
    else scrollTargets.push(el);
  });

  if (loadTargets.length) {
    // Two frames so the hidden state paints before the transition starts.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        loadTargets.forEach((el) => el.classList.add("is-revealed"));
      });
    });
  }

  if (!scrollTargets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const crossing = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target)
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);

      let step = 0;
      for (const el of crossing) {
        if (el.getAttribute("data-reveal-delay") === null) {
          const delay = Math.min(step, STAGGER_MAX_STEPS) * STAGGER_STEP_MS;
          el.style.setProperty("--reveal-delay", `${delay}ms`);
          step += 1;
        }
        el.classList.add("is-revealed");
        observer.unobserve(el);
      }
    },
    { rootMargin: VIEWPORT_ROOT_MARGIN, threshold: 0 }
  );

  scrollTargets.forEach((el) => observer.observe(el));
}
