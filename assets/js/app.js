/* =========================================================================
   Income Intensifier — progressive enhancement only.
   The page is fully readable and navigable with this file blocked.
   Perf: no dependencies, no framework, ~2KB, deferred, does zero work up front
   beyond one class flip + (optionally) an IntersectionObserver.
   ========================================================================= */
(function () {
  "use strict";

  var root = document.documentElement;

  // Signal that JS is on, so CSS can opt into the reveal animation only when
  // it can actually be un-hidden (avoids content being stuck invisible if JS fails).
  root.classList.add("js");

  var prefersReduced = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

  /* ---- Theme toggle ------------------------------------------------------ */
  var toggle = document.getElementById("theme-toggle");

  function systemPrefersDark() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function currentTheme() {
    var attr = root.getAttribute("data-theme");
    if (attr === "light" || attr === "dark") return attr;
    return systemPrefersDark() ? "dark" : "light";
  }

  function syncToggle(theme) {
    if (!toggle) return;
    var isDark = theme === "dark";
    toggle.setAttribute("aria-pressed", String(isDark));
    toggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    var label = toggle.querySelector(".theme-toggle-label");
    if (label) label.textContent = isDark ? "Light" : "Dark";
  }

  if (toggle) {
    toggle.hidden = false;
    syncToggle(currentTheme());

    toggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("ii-theme", next); } catch (e) { /* private mode */ }
      syncToggle(next);
    });

    // If the user hasn't chosen explicitly, follow the OS as it changes.
    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
        if (!root.getAttribute("data-theme")) syncToggle(currentTheme());
      });
    }
  }

  /* ---- Reveal on scroll -------------------------------------------------- */
  var revealables = document.querySelectorAll(".reveal");

  function showAll() {
    for (var i = 0; i < revealables.length; i++) revealables[i].classList.add("is-in");
  }

  if (prefersReduced.matches || !("IntersectionObserver" in window)) {
    // Respect reduced-motion (and old browsers): just show everything.
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add("is-in");
          io.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    for (var j = 0; j < revealables.length; j++) io.observe(revealables[j]);

    // Safety net: if anything is still hidden after load (e.g. tab was backgrounded),
    // reveal it so content is never lost.
    window.addEventListener("load", function () {
      setTimeout(function () {
        for (var k = 0; k < revealables.length; k++) {
          var el = revealables[k];
          if (!el.classList.contains("is-in") && el.getBoundingClientRect().top < window.innerHeight) {
            el.classList.add("is-in");
          }
        }
      }, 400);
    });
  }
})();
