/* ============================================================
   Dark / Light theme toggle
   Applies data-theme on <html> before first paint to avoid FOUC.
   ============================================================ */
(function () {
  "use strict";

  var KEY = "sgi_theme";

  function systemTheme() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function currentTheme() {
    try {
      var saved = localStorage.getItem(KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (e) {
      /* ignore */
    }
    return systemTheme();
  }

  function apply(theme) {
    document.documentElement.setAttribute("data-theme", theme);
  }

  var theme = currentTheme();
  apply(theme);

  window.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("themeToggle");
    if (!btn) return;

    var updateLabel = function () {
      btn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
      btn.setAttribute("title", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    };
    updateLabel();

    btn.addEventListener("click", function () {
      theme = theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(KEY, theme);
      } catch (e) {
        /* ignore */
      }
      apply(theme);
      updateLabel();
    });
  });
})();
