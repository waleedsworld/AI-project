/* Income Intensifier — Concept Vault · interactions
   Zero dependencies. Progressive enhancement over the static markup. */
(function () {
  "use strict";

  /* ---------- scroll reveal ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal-up, .pcard").forEach(function (el) { io.observe(el); });

  /* ---------- count-up stats ---------- */
  var counters = document.querySelectorAll("[data-count]");
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target, target = parseInt(el.getAttribute("data-count"), 10), t0 = null;
      function tick(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / 900, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target);
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach(function (el) { cio.observe(el); });

  /* ---------- DSM Coins calculator ---------- */
  var COIN_USD = 0.5; // 10 coins for $5
  var ACTIONS = [
    { id: "trend",  name: "Trend Analyzer run",  cost: 60,  unit: "run" },
    { id: "comp",   name: "Competitor Analysis", cost: 1,   unit: "lookup" },
    { id: "price",  name: "Price Predictor",     cost: 2,   unit: "cycle" },
    { id: "site",   name: "Extra website",       cost: 20,  unit: "site" },
    { id: "pseo",   name: "Passive SEO",         cost: 90,  unit: "pass" },
    { id: "oseo",   name: "One-time SEO refine", cost: 10,  unit: "refine" },
    { id: "email",  name: "Email marketing",     cost: 90,  unit: "blast" },
    { id: "call",   name: "Call marketing",      cost: 2,   unit: "call" },
    { id: "sms",    name: "SMS marketing",       cost: 0.5, unit: "SMS" }
  ];
  var counts = {};
  var menu = document.getElementById("calcMenu");

  function fmtCost(c) { return (Number.isInteger(c) ? c : c) + " coin" + (c === 1 ? "" : "s") + " / "; }

  if (menu) {
    ACTIONS.forEach(function (a) {
      counts[a.id] = 0;
      var btn = document.createElement("div");
      btn.className = "coin-btn";
      btn.dataset.id = a.id;
      btn.innerHTML =
        '<div class="coin-btn__top">' +
          '<span class="coin-btn__name">' + a.name + '</span>' +
          '<span class="coin-btn__price">' + fmtCost(a.cost) + a.unit + '</span>' +
        '</div>' +
        '<div class="coin-btn__ctrl">' +
          '<button class="qty" data-op="dec" aria-label="Remove one ' + a.name + '">–</button>' +
          '<span class="coin-btn__count" data-count-for="' + a.id + '">0</span>' +
          '<button class="qty" data-op="inc" aria-label="Add one ' + a.name + '">+</button>' +
        '</div>';
      menu.appendChild(btn);
    });
  }

  var coinTotalEl = document.getElementById("coinTotal");
  var dollarTotalEl = document.getElementById("dollarTotal");
  var meterCoin = document.querySelector(".meter__coin");
  var hintEl = document.getElementById("meterHint");
  var prevTotal = 0;

  function recompute() {
    var coins = 0, items = 0;
    ACTIONS.forEach(function (a) { coins += counts[a.id] * a.cost; items += counts[a.id]; });
    coins = Math.round(coins * 10) / 10;
    var display = Number.isInteger(coins) ? coins : coins.toFixed(1);
    if (coinTotalEl) coinTotalEl.textContent = display;
    if (dollarTotalEl) dollarTotalEl.textContent = "$" + (coins * COIN_USD).toFixed(2);
    if (hintEl) {
      hintEl.textContent = items === 0
        ? "Tap actions to build a spend. This is illustrative concept pricing."
        : items + " action" + (items === 1 ? "" : "s") + " queued · " + Math.max(0, Math.ceil((coins * COIN_USD) / 5)) + " × $5 coin packs.";
    }
    if (meterCoin && coins !== prevTotal) {
      meterCoin.classList.remove("is-spin");
      void meterCoin.offsetWidth;
      meterCoin.classList.add("is-spin");
    }
    prevTotal = coins;
  }

  if (menu) {
    menu.addEventListener("click", function (e) {
      var q = e.target.closest(".qty");
      if (!q) return;
      var card = e.target.closest(".coin-btn");
      var id = card.dataset.id;
      counts[id] = Math.max(0, counts[id] + (q.dataset.op === "inc" ? 1 : -1));
      card.querySelector('[data-count-for="' + id + '"]').textContent = counts[id];
      card.classList.toggle("is-active", counts[id] > 0);
      recompute();
    });
  }

  var reset = document.getElementById("calcReset");
  if (reset) {
    reset.addEventListener("click", function () {
      ACTIONS.forEach(function (a) { counts[a.id] = 0; });
      document.querySelectorAll(".coin-btn").forEach(function (c) {
        c.classList.remove("is-active");
        c.querySelector(".coin-btn__count").textContent = "0";
      });
      recompute();
    });
  }

  /* ---------- promo timeline ---------- */
  var SCENES = [
    { t: "0:00 – 0:10", s: "Opening", line: "Ready to revolutionize your online business? Introducing the platform that turns dreams of <b>passive income</b> into reality." },
    { t: "0:11 – 0:25", s: "Trend Analysis", line: "It all starts with a prompt. Our <b>Trend Analyzer</b> scours YouTube to TikTok — even reading comments to gauge success." },
    { t: "0:26 – 0:40", s: "Competitor Analysis", line: "A deep dive into the marketplace. We identify your direct competitors, <b>bypassing the giants</b> like Amazon." },
    { t: "0:41 – 0:55", s: "Price Predictor", line: "Armed with the data, the AI becomes your financial wizard — predicting the <b>perfect price point</b>." },
    { t: "0:56 – 1:10", s: "Two Tech Stacks", line: "Custom code with HTML, CSS, React — or the simplicity of <b>Shopify</b>. The platform has you covered." },
    { t: "1:11 – 1:25", s: "AI Website", line: "The AI takes charge of the front end — layout, color, SEO. Not just a website; a <b>masterpiece</b> built for success." },
    { t: "1:26 – 1:40", s: "Top 10 Products", line: "Choose your top 10 products and let them <b>shine</b> on a curated landing page." },
    { t: "1:41 – 1:55", s: "Bulk Products", line: "The AI constantly scours the best products across the UAE, USA and beyond — <b>adding them automatically</b>." },
    { t: "1:56 – 2:10", s: "Continuous Improvement", line: "It works tirelessly, always improving your SEO. Not just a platform — a <b>partner in your success</b>." },
    { t: "2:11 – 2:30", s: "Close", line: "Elevate your business. Embrace the future of passive income. <b>Your success starts here.</b>" }
  ];
  var tl = document.getElementById("timeline");
  if (tl) {
    SCENES.forEach(function (sc) {
      var d = document.createElement("div");
      d.className = "tl-item reveal-up";
      d.innerHTML =
        '<div class="tl-item__time">' + sc.t + '</div>' +
        '<h3 class="tl-item__scene">' + sc.s + '</h3>' +
        '<p class="tl-item__line">' + sc.line + '</p>';
      tl.appendChild(d);
      io.observe(d);
    });
  }

  /* ---------- nav shadow on scroll ---------- */
  var nav = document.querySelector(".nav");
  var onScroll = function () {
    if (window.scrollY > 12) nav.style.boxShadow = "0 10px 30px -20px rgba(0,0,0,.8)";
    else nav.style.boxShadow = "none";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
