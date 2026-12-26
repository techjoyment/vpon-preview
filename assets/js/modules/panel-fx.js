import { DESKTOP_QUERY } from "./viewport.js";
import { prefersReducedMotion } from "./motion.js";

const TILT_X = 2;
const TILT_Y = 3;
const DRIFT_SCALE = 1.04;
const DRIFT_X = 5;
const DRIFT_Y = 3;
const DOTS_LEAD = 0.3;
const DOTS_LAG = 0.9;

const rand = (min, max) => min + Math.random() * (max - min);

// Pointer effects for image plates — the same recipe as the hero panel
// (3D tilt, cursor-following halftone spotlight, subtle image drift), wired
// per card through data attributes so every visual plate gets it.
export function initPanelFx() {
  const gsap = window.gsap;
  if (!gsap || prefersReducedMotion()) return;

  const desktop = window.matchMedia(DESKTOP_QUERY);
  const roots = Array.from(document.querySelectorAll("[data-panel-fx]"));

  roots.forEach((root) => {
    const tilt = root.querySelector("[data-fx-tilt]");
    const clip = root.querySelector("[data-fx-clip]");
    const dots = root.querySelector("[data-fx-dots]");
    const drifts = Array.from(root.querySelectorAll("[data-fx-drift]"));
    if (!tilt || !clip || !dots) return;

    gsap.set(tilt, { transformPerspective: 1000, transformOrigin: "50% 50%" });

    const setTiltX = gsap.quickTo(tilt, "rotationX", { duration: 0.7, ease: "power3.out" });
    const setTiltY = gsap.quickTo(tilt, "rotationY", { duration: 0.7, ease: "power3.out" });
    const driftX = drifts.map((el) => gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }));
    const driftY = drifts.map((el) => gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }));

    const applyDriftBase = () => {
      drifts.forEach((el) => gsap.set(el, { scale: desktop.matches ? DRIFT_SCALE : 1 }));
    };
    applyDriftBase();
    const resetDrift = () => {
      driftX.forEach((set) => set(0));
      driftY.forEach((set) => set(0));
    };
    const moveDrift = (x, y) => {
      driftX.forEach((set) => set(x));
      driftY.forEach((set) => set(y));
    };

    const spot = { x: 50, y: 50, lx: 50, ly: 50 };
    const paintSpot = () => {
      dots.style.setProperty("--spot-x", `${spot.x}%`);
      dots.style.setProperty("--spot-y", `${spot.y}%`);
      dots.style.setProperty("--spot-lx", `${spot.lx}%`);
      dots.style.setProperty("--spot-ly", `${spot.ly}%`);
    };
    const setSpotX = gsap.quickTo(spot, "x", { duration: DOTS_LEAD, ease: "power3.out", onUpdate: paintSpot });
    const setSpotY = gsap.quickTo(spot, "y", { duration: DOTS_LEAD, ease: "power3.out", onUpdate: paintSpot });
    const setLagX = gsap.quickTo(spot, "lx", { duration: DOTS_LAG, ease: "power3.out", onUpdate: paintSpot });
    const setLagY = gsap.quickTo(spot, "ly", { duration: DOTS_LAG, ease: "power3.out", onUpdate: paintSpot });

    // Blob geometry shrinks with the plate so small panels keep a cursor-sized
    // patch instead of filling the whole image.
    const randomizeDots = () => {
      const width = clip.getBoundingClientRect().width || 1;
      const k = Math.max(0.5, Math.min(1, width / 1100));
      const s = (min, max) => `${(rand(min, max) * k).toFixed(1)}px`;
      const set = (name, value) => dots.style.setProperty(name, value);
      set("--dots-x1", s(-70, 70));
      set("--dots-y1", s(-44, 44));
      set("--dots-r1", s(220, 290));
      set("--dots-x2", s(-90, 90));
      set("--dots-y2", s(-52, 52));
      set("--dots-r2", s(170, 230));
      set("--dots-x3", s(-70, 70));
      set("--dots-y3", s(-44, 44));
      set("--dots-r3", s(200, 270));
      set("--dots-x4", s(-90, 90));
      set("--dots-y4", s(-52, 52));
      set("--dots-r4", s(150, 200));
    };
    randomizeDots();

    const spotFromEvent = (event) => {
      const rect = clip.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      return { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
    };

    const reset = () => {
      root.classList.remove("is-hovered");
      setTiltX(0);
      setTiltY(0);
      resetDrift();
      setSpotX(50);
      setSpotY(50);
      setLagX(50);
      setLagY(50);
    };

    root.addEventListener("pointerenter", (event) => {
      if (!desktop.matches || event.pointerType === "touch") return;
      randomizeDots();
      const at = spotFromEvent(event);
      setSpotX(at.x);
      setSpotY(at.y);
      setLagX(at.x);
      setLagY(at.y);
      root.classList.add("is-hovered");
    });

    root.addEventListener("pointermove", (event) => {
      if (!desktop.matches || event.pointerType === "touch") return;
      const rect = root.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
      setTiltY(-nx * TILT_Y);
      setTiltX(ny * TILT_X);
      moveDrift(nx * DRIFT_X, ny * DRIFT_Y);
      const at = spotFromEvent(event);
      setSpotX(at.x);
      setSpotY(at.y);
      setLagX(at.x);
      setLagY(at.y);
    });

    root.addEventListener("pointerleave", reset);
    desktop.addEventListener("change", () => {
      reset();
      applyDriftBase();
    });
  });
}
