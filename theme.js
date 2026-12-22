(() => {
  "use strict";
  const storageKey = "jacob-richey-theme";
  const root = document.documentElement;
  const valid = value => value === "dark" || value === "light";
  let button;

  function readPreference(fallback) {
    try {
      const saved = window.localStorage.getItem(storageKey);
      return valid(saved) ? saved : "dark";
    } catch {
      return fallback;
    }
  }

  let theme = readPreference("dark");
  function apply(next, save = false) {
    theme = valid(next) ? next : "dark";
    root.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#17131c" : "#f7f5ef");
    if (button) {
      const label = document.documentElement.lang === "zh-Hans"
        ? (theme === "dark" ? "切换到浅色模式" : "切换到深色模式")
        : (theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
      button.hidden = false;
    }
    if (save) {
      try { window.localStorage.setItem(storageKey, theme); } catch { /* Still usable without storage. */ }
    }
  }

  apply(theme);
  function initialize() {
    button = document.getElementById("theme-toggle");
    if (button) button.addEventListener("click", () => apply(theme === "dark" ? "light" : "dark", true));
    apply(theme);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
  window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) apply(readPreference(theme));
  });
  window.addEventListener("pageshow", () => apply(readPreference(theme)));
})();
