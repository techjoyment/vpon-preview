import { DESKTOP_QUERY } from "./viewport.js";

const SCROLL_THRESHOLD = 8;

export function initHeader({ lenis } = {}) {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const syncScrolled = () => {
    header.classList.toggle("is-scrolled", (window.scrollY || 0) > SCROLL_THRESHOLD);
  };
  syncScrolled();
  window.addEventListener("scroll", syncScrolled, { passive: true });

  const toggle = header.querySelector(".menu-toggle");
  const menu = header.querySelector(".mobile-menu");
  if (!toggle || !menu) return;

  const desktop = window.matchMedia(DESKTOP_QUERY);
  let open = false;

  const setOpen = (next) => {
    if (open === next) return;
    open = next;
    header.classList.toggle("is-menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    menu.toggleAttribute("inert", !open);
    if (lenis) {
      if (open) lenis.stop();
      else lenis.start();
    }
  };

  toggle.addEventListener("click", () => setOpen(!open));

  header.addEventListener("click", (event) => {
    if (!open) return;
    const target = event.target;
    if (target.closest(".site-header__scrim") || target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    toggle.focus();
  });

  desktop.addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
}
