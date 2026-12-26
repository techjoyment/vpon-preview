import { DESKTOP_QUERY } from "./viewport.js";
import { prefersReducedMotion } from "./motion.js";

const TILT_X = 2;
const TILT_Y = 3;
const PARALLAX_X = 14;
const PARALLAX_Y = 8;
const DOTS_LEAD = 0.3;
const DOTS_LAG = 0.9;

const rand = (min, max) => min + Math.random() * (max - min);
const px = (min, max) => `${rand(min, max).toFixed(1)}px`;

export function initHero() {
  const inner = document.querySelector(".hero__inner");
  if (!inner) return;

  const panel = inner.querySelector(".hero__panel");
  const frame = inner.querySelector(".hero__frame");
  const clip = inner.querySelector(".hero__clip");
  const hero = inner.querySelector(".hero__parallax");
  const dots = inner.querySelector(".hero__dots");
  const gsap = window.gsap;
  if (!panel || !frame || !clip || !hero || !dots || !gsap) return;
  if (prefersReducedMotion()) return;

  const desktop = window.matchMedia(DESKTOP_QUERY);

  gsap.set(frame, { transformPerspective: 1000, transformOrigin: "50% 50%" });

  const setTiltX = gsap.quickTo(frame, "rotationX", { duration: 0.7, ease: "power3.out" });
  const setTiltY = gsap.quickTo(frame, "rotationY", { duration: 0.7, ease: "power3.out" });
  const setHeroX = gsap.quickTo(hero, "x", { duration: 0.9, ease: "power3.out" });
  const setHeroY = gsap.quickTo(hero, "y", { duration: 0.9, ease: "power3.out" });

  const spot = { x: 50, y: 50, lx: 50, ly: 50 };
  const paintSpot = () => {
    dots.style.setProperty("--hero-dots-x", `${spot.x}%`);
    dots.style.setProperty("--hero-dots-y", `${spot.y}%`);
    dots.style.setProperty("--hero-dots-lx", `${spot.lx}%`);
    dots.style.setProperty("--hero-dots-ly", `${spot.ly}%`);
  };
  const setSpotX = gsap.quickTo(spot, "x", { duration: DOTS_LEAD, ease: "power3.out", onUpdate: paintSpot });
  const setSpotY = gsap.quickTo(spot, "y", { duration: DOTS_LEAD, ease: "power3.out", onUpdate: paintSpot });
  const setLagX = gsap.quickTo(spot, "lx", { duration: DOTS_LAG, ease: "power3.out", onUpdate: paintSpot });
  const setLagY = gsap.quickTo(spot, "ly", { duration: DOTS_LAG, ease: "power3.out", onUpdate: paintSpot });

  const randomizeDots = () => {
    const set = (name, value) => dots.style.setProperty(name, value);
    set("--dots-x1", px(-70, 70));
    set("--dots-y1", px(-44, 44));
    set("--dots-r1", px(220, 290));
    set("--dots-x2", px(-90, 90));
    set("--dots-y2", px(-52, 52));
    set("--dots-r2", px(170, 230));
    set("--dots-x3", px(-70, 70));
    set("--dots-y3", px(-44, 44));
    set("--dots-r3", px(200, 270));
    set("--dots-x4", px(-90, 90));
    set("--dots-y4", px(-52, 52));
    set("--dots-r4", px(150, 200));
  };
  randomizeDots();

  const spotFromEvent = (event) => {
    const rect = clip.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    return { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
  };

  const reset = () => {
    panel.classList.remove("is-hovered");
    setTiltX(0);
    setTiltY(0);
    setHeroX(0);
    setHeroY(0);
    setSpotX(50);
    setSpotY(50);
    setLagX(50);
    setLagY(50);
  };

  inner.addEventListener("pointerenter", (event) => {
    if (!desktop.matches || event.pointerType === "touch") return;
    randomizeDots();
    const at = spotFromEvent(event);
    setSpotX(at.x);
    setSpotY(at.y);
    setLagX(at.x);
    setLagY(at.y);
    panel.classList.add("is-hovered");
  });

  inner.addEventListener("pointermove", (event) => {
    if (!desktop.matches || event.pointerType === "touch") return;
    const rect = panel.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
    setTiltY(-nx * TILT_Y);
    setTiltX(ny * TILT_X);
    setHeroX(nx * PARALLAX_X);
    setHeroY(ny * PARALLAX_Y);

    const at = spotFromEvent(event);
    setSpotX(at.x);
    setSpotY(at.y);
    setLagX(at.x);
    setLagY(at.y);
  });

  inner.addEventListener("pointerleave", reset);
  desktop.addEventListener("change", reset);
}
