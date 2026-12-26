const DIGITS = {
  fa: "۰۱۲۳۴۵۶۷۸۹",
  ar: "٠١٢٣٤٥٦٧٨٩",
};

const currentLang = () => (document.documentElement.lang || "fa").toLowerCase().split("-")[0];

const formatIndex = (index, lang) => {
  const digits = DIGITS[lang] || DIGITS.fa;
  return String(index + 1)
    .padStart(2, "0")
    .replace(/\d/g, (digit) => digits[Number(digit)]);
};

export function initProjectSliders() {
  const roots = Array.from(document.querySelectorAll("[data-project-slider]"));
  if (!roots.length) return;

  roots.forEach((root) => {
    const swiperEl = root.querySelector(".swiper");
    const slides = Array.from(root.querySelectorAll(".swiper-slide"));
    const prevBtn = root.querySelector("[data-slider-prev]");
    const nextBtn = root.querySelector("[data-slider-next]");
    const controls = root.querySelector(".project-slider__controls");
    if (!swiperEl || slides.length < 2) return;

    const slideWord = () => root.dataset.slideWord || "اسلاید";

    const renderLabels = () => {
      const lang = currentLang();
      const word = slideWord();
      slides.forEach((slide, index) => {
        slide.setAttribute("aria-label", `${word} ${formatIndex(index, lang)}`);
      });
    };

    const videoSlides = [];
    root.querySelectorAll("[data-slider-play]").forEach((button) => {
      const slide = button.closest(".swiper-slide");
      const video = slide?.querySelector("video");
      if (!slide || !video) return;

      const reset = () => {
        video.pause();
        if (video.currentTime) video.currentTime = 0;
        video.controls = false;
        video.classList.remove("swiper-no-swiping");
        slide.classList.remove("is-playing");
      };
      videoSlides.push({ slide, video, reset });

      button.addEventListener("click", () => {
        if (!video.paused && !video.ended) return;
        video.controls = true;
        video.classList.add("swiper-no-swiping");
        slide.classList.add("is-playing");
        const started = video.play();
        if (started && typeof started.catch === "function") {
          started.catch(reset);
        }
      });

      video.addEventListener("ended", reset);
    });

    const stopVideos = (activeSlide) => {
      videoSlides.forEach(({ slide, reset }) => {
        if (slide !== activeSlide) reset();
      });
    };

    if (!window.Swiper) {
      if (controls) controls.hidden = true;
      return;
    }

    let swiper = null;

    const sync = (instance) => {
      if (prevBtn) prevBtn.disabled = instance.isBeginning;
      if (nextBtn) nextBtn.disabled = instance.isEnd;
    };

    swiper = new window.Swiper(swiperEl, {
      slidesPerView: 1,
      spaceBetween: 0,
      speed: 480,
      resistanceRatio: 0.65,
      longSwipesRatio: 0.25,
      simulateTouch: true,
      grabCursor: false,
      a11y: { enabled: false },
      on: {
        init(instance) {
          sync(instance);
        },
        slideChange(instance) {
          sync(instance);
          stopVideos(instance.slides[instance.activeIndex]);
        },
      },
    });

    renderLabels();
    sync(swiper);

    if (prevBtn) prevBtn.addEventListener("click", () => swiper.slidePrev());
    if (nextBtn) nextBtn.addEventListener("click", () => swiper.slideNext());

    document.addEventListener("vpon:localechange", renderLabels);
  });
}
