import fa from "../locales/fa.js";
import ar from "../locales/ar.js";

export const LOCALES = {
  fa: { label: "فارسی", dir: "rtl" },
  ar: { label: "العربية", dir: "rtl" },
};

const DEFAULT_LOCALE = "fa";
const STORAGE_KEY = "vpon:locale";
const dictionaries = { fa, ar };

const pick = (code) => {
  const key = String(code || "").toLowerCase().split("-")[0];
  return dictionaries[key] ? key : null;
};

const lookup = (source, key) =>
  key.split(".").reduce((value, part) => (value == null ? undefined : value[part]), source);

export function applyLocale(locale) {
  const code = pick(locale) || DEFAULT_LOCALE;
  const dict = dictionaries[code];
  const root = document.documentElement;

  root.lang = code;
  root.dir = LOCALES[code].dir;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const value = lookup(dict, el.dataset.i18n);
    if (typeof value === "string") el.textContent = value;
  });

  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    el.dataset.i18nAttr.split(",").forEach((pair) => {
      const [attr, key] = pair.split(":").map((part) => part.trim());
      const value = attr ? lookup(dict, key) : undefined;
      if (typeof value === "string") el.setAttribute(attr, value);
    });
  });

  const titleEl = document.querySelector("title");
  const title = lookup(dict, (titleEl && titleEl.dataset.i18n) || "meta.title");
  if (typeof title === "string") document.title = title;

  const description = lookup(dict, "meta.description");
  const metaDescription = document.querySelector('meta[name="description"]');
  if (typeof description === "string" && metaDescription) {
    metaDescription.setAttribute("content", description);
  }

  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    /* storage blocked: the locale still applies for the current view */
  }

  root.classList.remove("i18n-loading");
  document.dispatchEvent(new CustomEvent("vpon:localechange", { detail: { locale: code } }));

  return code;
}

function detectLocale() {
  const fromQuery = new URLSearchParams(window.location.search).get("lang");
  let stored = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  return [fromQuery, stored, document.documentElement.lang].map(pick).find(Boolean) || DEFAULT_LOCALE;
}

export function initI18n() {
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest?.("[data-set-locale]");
    if (trigger) {
      event.preventDefault();
      applyLocale(trigger.dataset.setLocale);
      return;
    }

    const toggle = event.target.closest?.("[data-lang-switch]");
    if (!toggle) return;
    event.preventDefault();

    const current = pick(document.documentElement.lang) || DEFAULT_LOCALE;
    const next = current === "ar" ? "fa" : "ar";
    applyLocale(next);

    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("lang")) {
        url.searchParams.set("lang", next);
        window.history.replaceState(null, "", url);
      }
    } catch {
      /* history blocked: stored locale still keeps the choice across pages */
    }
  });

  return applyLocale(detectLocale());
}
