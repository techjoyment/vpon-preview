import { prefersReducedMotion } from "./motion.js";

const GRAIN_SCALE = 0.34;
const GRAIN_MIN_W = 160;
const GRAIN_MAX_W = 460;
const FRAME_INTERVAL = 1000 / 18;
const NOISE_MID = 128;
const NOISE_SPREAD = 55;
const RESIZE_DELAY = 120;

// One film instance per [data-film] layer; the layer's parent is the clipped
// plate whose size drives the grain canvas.
function createFilm(canvas, host) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let frameData = null;
  let pixels = null;

  const resize = () => {
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const w = Math.round(Math.max(GRAIN_MIN_W, Math.min(GRAIN_MAX_W, rect.width * GRAIN_SCALE)));
    const h = Math.max(1, Math.round(w * (rect.height / rect.width)));
    if (frameData && frameData.width === w && frameData.height === h) return;
    canvas.width = w;
    canvas.height = h;
    frameData = ctx.createImageData(w, h);
    pixels = new Uint32Array(frameData.data.buffer);
  };

  const paint = () => {
    if (!pixels) return;
    for (let i = 0; i < pixels.length; i++) {
      const v = (NOISE_MID + (Math.random() * 2 - 1) * NOISE_SPREAD) | 0;
      pixels[i] = 0xff000000 | (v << 16) | (v << 8) | v;
    }
    ctx.putImageData(frameData, 0, 0);
  };

  let rafId = 0;
  let last = 0;
  let running = false;

  const tick = (now) => {
    if (!running) return;
    rafId = requestAnimationFrame(tick);
    if (now - last < FRAME_INTERVAL) return;
    last = now;
    paint();
  };

  const start = () => {
    if (running) return;
    running = true;
    last = 0;
    rafId = requestAnimationFrame(tick);
  };

  const stop = () => {
    running = false;
    cancelAnimationFrame(rafId);
  };

  resize();
  paint();
  start();

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      paint();
    }, RESIZE_DELAY);
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        resize();
        start();
      } else {
        stop();
      }
    }).observe(host);
  }
}

export function initFilm() {
  const layers = Array.from(document.querySelectorAll("[data-film]"));
  if (!layers.length) return;
  if (prefersReducedMotion()) return;

  layers.forEach((layer) => {
    const canvas = layer.querySelector("canvas");
    const host = layer.parentElement;
    if (canvas && host) createFilm(canvas, host);
  });
}
