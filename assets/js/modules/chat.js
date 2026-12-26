import { DESKTOP_QUERY } from "./viewport.js";
import fa from "../locales/fa.js";
import ar from "../locales/ar.js";

const DICTIONARIES = { fa, ar };

function currentDictionary() {
  const code = String(document.documentElement.lang || "fa").toLowerCase().split("-")[0];
  return DICTIONARIES[code] || DICTIONARIES.fa;
}

export function initChat({ lenis } = {}) {
  const root = document.querySelector("[data-chat]");
  if (!root) return;

  const launcher = root.querySelector("[data-chat-launcher]");
  const panel = root.querySelector("[data-chat-panel]");
  const closeButton = root.querySelector("[data-chat-close]");
  const thread = root.querySelector("[data-chat-thread]");
  const asks = root.querySelector("[data-chat-asks]");
  const launcherAvatar = root.querySelector(".chat__avatar");
  if (!launcher || !panel || !closeButton || !thread || !asks) return;

  const avatarSrc = launcherAvatar ? launcherAvatar.getAttribute("src") : "";
  const desktop = window.matchMedia(DESKTOP_QUERY);
  let open = false;

  const buildMessage = (role, text) => {
    const row = document.createElement("div");
    row.className = `chat__msg chat__msg--${role}`;
    if (role === "hero" && avatarSrc) {
      const avatar = document.createElement("img");
      avatar.className = "chat__msg-avatar";
      avatar.src = avatarSrc;
      avatar.alt = "";
      avatar.width = 700;
      avatar.height = 700;
      row.append(avatar);
    }
    const bubble = document.createElement("p");
    bubble.className = `chat__bubble chat__bubble--${role}`;
    bubble.textContent = text;
    row.append(bubble);
    return row;
  };

  const scrollThread = () => {
    thread.scrollTop = thread.scrollHeight;
  };

  const render = () => {
    const chat = currentDictionary().chat;
    thread.querySelectorAll(".chat__msg").forEach((row) => row.remove());
    asks.textContent = "";
    if (!chat) return;
    if (chat.greeting) thread.insertBefore(buildMessage("hero", chat.greeting), asks);
    (chat.qa || []).forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chat__bubble chat__bubble--user chat__ask";
      button.textContent = item.q;
      button.addEventListener("click", () => {
        button.remove();
        thread.insertBefore(buildMessage("user", item.q), asks);
        thread.insertBefore(buildMessage("hero", item.a), asks);
        scrollThread();
        // The clicked button is gone; keep focus inside the dialog without a ring.
        panel.focus({ preventScroll: true });
      });
      asks.append(button);
    });
    if (open) scrollThread();
  };

  const syncTier = () => {
    panel.setAttribute("aria-modal", desktop.matches ? "false" : "true");
    if (open && lenis) {
      if (desktop.matches) lenis.start();
      else lenis.stop();
    }
  };

  const setOpen = (next) => {
    if (open === next) return;
    open = next;
    root.classList.toggle("is-open", open);
    launcher.setAttribute("aria-expanded", String(open));
    panel.toggleAttribute("inert", !open);
    if (lenis) {
      if (open && !desktop.matches) lenis.stop();
      else lenis.start();
    }
    if (open) scrollThread();
    (open ? panel : launcher).focus({ preventScroll: true });
  };

  launcher.addEventListener("click", () => setOpen(!open));
  closeButton.addEventListener("click", () => setOpen(false));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && open) setOpen(false);
  });

  document.addEventListener("click", (event) => {
    // composedPath stays fixed at dispatch time, so an ask button that removed
    // itself during its own click still counts as inside the panel.
    if (!open || !desktop.matches || event.composedPath().includes(root)) return;
    setOpen(false);
  });

  desktop.addEventListener("change", syncTier);
  document.addEventListener("vpon:localechange", render);

  syncTier();
  render();
}
