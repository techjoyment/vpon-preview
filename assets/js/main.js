import { initI18n } from "./modules/i18n.js";
import { initSmoothScroll } from "./modules/smooth-scroll.js";
import { initHeader } from "./modules/header.js";
import { initReveal } from "./modules/reveal.js";
import { initHero } from "./modules/hero.js";
import { initFilm } from "./modules/film.js";
import { initEmployer } from "./modules/employer.js";
import { initPanelFx } from "./modules/panel-fx.js";
import { initProjectSliders } from "./modules/project-slider.js";
import { initChat } from "./modules/chat.js";
import { initRequestForm } from "./modules/request-form.js";

const gsap = window.gsap;
const plugins = [window.ScrollTrigger, window.SplitText, window.ScrollToPlugin].filter(Boolean);
if (gsap && plugins.length) gsap.registerPlugin(...plugins);

initI18n();
const lenis = initSmoothScroll();
initHeader({ lenis });
initReveal();
initHero();
initFilm();
initEmployer();
initPanelFx();
initProjectSliders();
initChat({ lenis });
initRequestForm();

window.VPON = {
  gsap,
  ScrollTrigger: window.ScrollTrigger,
  SplitText: window.SplitText,
  lenis,
  Swiper: window.Swiper,
  lottie: window.lottie,
};
