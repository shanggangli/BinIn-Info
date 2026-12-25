(function () {
  const SUPPORTED = ["en", "zh-Hans", "zh-Hant", "ja"];
  const STORAGE_KEY = "binit-site-lang";

  function normalizeLang(raw) {
    if (!raw) return null;
    const lower = raw.toLowerCase();
    if (lower === "ja" || lower.startsWith("ja-")) return "ja";
    if (
      lower === "zh-hant" ||
      lower.includes("hant") ||
      lower.includes("-tw") ||
      lower.includes("-hk") ||
      lower.includes("-mo")
    ) {
      return "zh-Hant";
    }
    if (lower === "zh-hans" || lower.startsWith("zh")) return "zh-Hans";
    if (lower.startsWith("en")) return "en";
    return null;
  }

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = normalizeLang(params.get("lang"));
    if (fromQuery) return fromQuery;

    try {
      const saved = normalizeLang(localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch (_) {}

    const navLangs = navigator.languages || [navigator.language];
    for (const l of navLangs) {
      const norm = normalizeLang(l);
      if (norm) return norm;
    }
    return "en";
  }

  function applyLang(lang) {
    if (!SUPPORTED.includes(lang)) lang = "en";
    document.documentElement.lang = lang;

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}

    const dict = window.BINIT_I18N && window.BINIT_I18N[lang];
    if (!dict) return;

    if (dict._title) {
      document.title = dict._title;
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (Object.prototype.hasOwnProperty.call(dict, key)) {
        el.innerHTML = dict[key];
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    // Preserve selected language across internal navigation links
    document.querySelectorAll("a[data-keep-lang]").forEach((link) => {
      const base = link.getAttribute("data-href") || link.getAttribute("href").split("?")[0];
      link.setAttribute("data-href", base);
      link.setAttribute("href", base + "?lang=" + encodeURIComponent(lang));
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lang = btn.getAttribute("data-lang");
        const url = new URL(window.location.href);
        url.searchParams.set("lang", lang);
        window.history.replaceState({}, "", url.toString());
        applyLang(lang);
      });
    });

    applyLang(detectInitialLang());
  });
})();
