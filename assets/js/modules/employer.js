import { prefersReducedMotion } from "./motion.js";

const POP_LEAD = 0.6;
const POP_DURATION = 0.55;
const POP_TO_TEXT = 0.28;
const WORD_DURATION = 0.32;
const WORD_STAGGER = 0.075;
const BUBBLE_GAP = 0.4;

// Wrap each word in a span so the bubble copy can land word by word without
// splitting Persian/Arabic letters (which would break their joining).
function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/).filter(Boolean);
  el.textContent = "";
  const nodes = [];
  words.forEach((word, index) => {
    if (index) el.append(" ");
    const span = document.createElement("span");
    span.className = "employer__word";
    span.textContent = word;
    el.append(span);
    nodes.push(span);
  });
  return nodes;
}

export function initEmployer() {
  const section = document.querySelector(".employer");
  if (!section) return;

  const panels = Array.from(section.querySelectorAll("[data-employer-panel]"));
  if (!panels.length) return;

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (!gsap || !ScrollTrigger || prefersReducedMotion()) {
    section.classList.add("is-static");
    return;
  }

  const state = new Map();

  const build = (panel) => {
    const previous = state.get(panel);
    if (previous) {
      previous.tl.kill();
      previous.trigger.kill();
    }

    const items = Array.from(panel.querySelectorAll("[data-bubble]")).map((bubble) => {
      const words = Array.from(bubble.querySelectorAll("[data-bubble-text]")).flatMap(splitWords);
      gsap.set(bubble, {
        autoAlpha: 0,
        scale: 0.3,
      });
      if (words.length) gsap.set(words, { autoAlpha: 0, yPercent: 70 });
      return { bubble, words };
    });

    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
    let popCursor = POP_LEAD;
    let wordsEnd = 0;

    // A following bubble pops a short beat after the previous one, while its
    // words still wait for the previous bubble's words to finish.
    items.forEach(({ bubble, words }) => {
      const popAt = popCursor;
      tl.to(bubble, { autoAlpha: 1, scale: 1, duration: POP_DURATION, ease: "back.out(1.75)" }, popAt);
      const wordsAt = Math.max(popAt + POP_TO_TEXT, wordsEnd);
      if (words.length) {
        tl.to(
          words,
          { autoAlpha: 1, yPercent: 0, duration: WORD_DURATION, stagger: WORD_STAGGER, ease: "power2.out" },
          wordsAt
        );
        wordsEnd = wordsAt + WORD_DURATION + (words.length - 1) * WORD_STAGGER;
      } else {
        wordsEnd = popAt + POP_DURATION;
      }
      popCursor = popAt + BUBBLE_GAP;
    });

    const entry = { tl, played: false, trigger: null };
    entry.trigger = ScrollTrigger.create({
      trigger: panel,
      start: "top 70%",
      once: true,
      onEnter: () => {
        entry.played = true;
        tl.play();
      },
    });
    state.set(panel, entry);
  };

  panels.forEach(build);

  document.addEventListener("vpon:localechange", () => {
    panels.forEach((panel) => {
      const entry = state.get(panel);
      if (!entry) return;
      if (entry.played) {
        panel.querySelectorAll("[data-bubble-text]").forEach(splitWords);
      } else {
        build(panel);
      }
    });
  });
}
