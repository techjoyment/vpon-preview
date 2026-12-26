export function initSmoothScroll() {
  const Lenis = window.Lenis;
  if (!Lenis) return null;

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const drivenByGsap = Boolean(gsap && ScrollTrigger);

  // Lenis honours prefers-reduced-motion on its own (smoothing is disabled).
  const lenis = new Lenis({
    autoRaf: !drivenByGsap,
    anchors: true,
  });

  if (drivenByGsap) {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  return lenis;
}
