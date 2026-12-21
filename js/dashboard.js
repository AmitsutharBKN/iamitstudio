/* ==========================================================
   Amits Design — Dashboard v2 & Projects Hub Interactivity
   ========================================================== */
(function () {
  "use strict";

  var THEME_KEY = "amit-portfolio-mode";
  var SAVE_KEY = "amit-hub-bookmarks";

  function el(id) {
    return document.getElementById(id);
  }

  /* ---- Toast ---- */
  var toastTimer = null;
  function showToast(msg) {
    var t = el("dbToast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove("is-on");
    }, 1900);
  }

  /* ---- Theme Sync ---- */
  function applyTheme(mode) {
    var m = mode === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme-mode", m);
    var sun = el("dbSunIcon");
    var moon = el("dbMoonIcon");
    if (sun && moon) {
      sun.hidden = m === "light";
      moon.hidden = m !== "light";
    }
    try { localStorage.setItem(THEME_KEY, m); } catch (e) {}
  }

  (function initTheme() {
    var saved = "dark";
    try { saved = localStorage.getItem(THEME_KEY) || "dark"; } catch (e) {}
    // Default Projects Hub to light if no preference stored, else respect shared preference
    if (!localStorage.getItem(THEME_KEY) && document.body.getAttribute("data-default-theme") === "light") {
      saved = "light";
    }
    applyTheme(saved);
    var btn = el("dbThemeBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme-mode");
        applyTheme(cur === "light" ? "dark" : "light");
      });
    }
  })();

  /* ---- Live IST Clock ---- */
  function updateClock() {
    var node = el("dbLiveClock");
    if (!node) return;
    try {
      var now = new Date();
      node.textContent = "IST " + now.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });
    } catch (e) {}
  }
  updateClock();
  setInterval(updateClock, 15000);

  /* ---- Share Button ---- */
  var shareBtn = el("dbShareBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          showToast("Link copied to clipboard!");
        }, function () {
          showToast("Ready to share: iamitstudio");
        });
      } else {
        showToast("Ready to share: iamitstudio");
      }
    });
  }

  /* ---- Live Calendar Widget ---- */
  var calGrid = el("dbCalGrid");
  if (calGrid) {
    var viewDate = new Date();
    var today = new Date();

    function renderCal() {
      var year = viewDate.getFullYear();
      var month = viewDate.getMonth();
      var monthLabel = viewDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
      el("dbCalTitle").textContent = monthLabel;

      var firstDay = new Date(year, month, 1).getDay(); // 0=Sun
      var startOffset = (firstDay + 6) % 7; // Mon=0
      var daysInMonth = new Date(year, month + 1, 0).getDate();
      var prevDays = new Date(year, month, 0).getDate();

      var dows = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      var html = "";
      for (var d = 0; d < 7; d++) {
        html += '<div class="db-cal-dow">' + dows[d] + "</div>";
      }

      for (var p = startOffset - 1; p >= 0; p--) {
        html += '<div class="db-cal-day is-dim">' + (prevDays - p) + "</div>";
      }

      for (var day = 1; day <= daysInMonth; day++) {
        var isToday =
          day === today.getDate() &&
          month === today.getMonth() &&
          year === today.getFullYear();
        var cls = "db-cal-day";
        if (isToday) cls += " is-today";
        else if (day === 16 || day === 17) cls += " is-mark-cyan";
        else if (day === 20 || day === 24) cls += " is-mark-green";
        html += '<div class="' + cls + '">' + day + "</div>";
      }

      var totalCells = startOffset + daysInMonth;
      var rem = (7 - (totalCells % 7)) % 7;
      for (var n = 1; n <= rem; n++) {
        html += '<div class="db-cal-day is-dim">' + n + "</div>";
      }

      calGrid.innerHTML = html;
    }

    el("dbCalPrev").addEventListener("click", function () {
      viewDate.setMonth(viewDate.getMonth() - 1);
      renderCal();
    });
    el("dbCalNext").addEventListener("click", function () {
      viewDate.setMonth(viewDate.getMonth() + 1);
      renderCal();
    });

    renderCal();
  }

  /* ---- Projects Hub Tabs, Search & Bookmarks ---- */
  var hubGrid = el("hubGrid");
  if (hubGrid) {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"); } catch (e) {}

    var activeCat = "all";
    var searchTerm = "";
    var cards = [].slice.call(hubGrid.querySelectorAll(".hub-card"));
    var tabs = [].slice.call(document.querySelectorAll(".hub-tab"));

    function updateCounts() {
      var savedCount = 0;
      cards.forEach(function (c) {
        var id = c.getAttribute("data-id");
        var bm = c.querySelector(".hub-bm-btn");
        var isSaved = !!saved[id];
        if (isSaved) savedCount++;
        if (bm) bm.classList.toggle("is-saved", isSaved);
      });
      var sc = el("hubSavedCount");
      if (sc) sc.textContent = "(" + savedCount + ")";
    }

    function applyFilter() {
      var shown = 0;
      cards.forEach(function (c) {
        var cat = c.getAttribute("data-cat");
        var id = c.getAttribute("data-id");
        var text = c.textContent.toLowerCase();
        var catOk = activeCat === "all" || (activeCat === "saved" ? !!saved[id] : cat === activeCat);
        var qOk = !searchTerm || text.indexOf(searchTerm) > -1;
        var vis = catOk && qOk;
        c.hidden = !vis;
        if (vis) shown++;
      });
      var empty = el("hubEmpty");
      if (empty) empty.hidden = shown > 0;
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activeCat = tab.getAttribute("data-filter");
        tabs.forEach(function (t) {
          t.classList.toggle("is-active", t === tab);
        });
        applyFilter();
      });
    });

    var searchEl = el("hubSearch");
    if (searchEl) {
      searchEl.addEventListener("input", function () {
        searchTerm = searchEl.value.trim().toLowerCase();
        applyFilter();
      });
    }

    hubGrid.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".hub-bm-btn") : null;
      if (!btn) return;
      var card = btn.closest(".hub-card");
      var id = card.getAttribute("data-id");
      if (saved[id]) {
        delete saved[id];
        showToast("Removed from Saved");
      } else {
        saved[id] = true;
        showToast("Saved to Bookmarks");
      }
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(saved)); } catch (err) {}
      updateCounts();
      if (activeCat === "saved") applyFilter();
    });

    // Honor hash like #webapps, #sites, #games
    var h = (window.location.hash || "").replace("#", "");
    if (h === "webapps" || h === "sites" || h === "games" || h === "saved") {
      var target = document.querySelector('.hub-tab[data-filter="' + h + '"]');
      if (target) target.click();
    }

    updateCounts();
    applyFilter();
  }

  /* ---- GSAP Powered Game Zone & Dashboard Motion ---- */
  (function initGameZoneGSAP() {
    var gz = el("dbGameZone");
    var hasGsap = typeof window.gsap !== "undefined";

    // Interactive game pills work even without GSAP
    if (gz) {
      var pills = [].slice.call(gz.querySelectorAll(".db-gz-pill"));
      var teaser = el("dbGzTeaser");
      var badge = el("dbGzBadge");
      pills.forEach(function (pill) {
        pill.addEventListener("click", function () {
          pills.forEach(function (p) { p.classList.remove("is-active"); });
          pill.classList.add("is-active");
          if (teaser) teaser.innerHTML = pill.getAttribute("data-teaser") || "Mini-games loading&hellip;";
          if (hasGsap) {
            gsap.fromTo(pill, { scale: 0.86 }, { scale: 1, duration: 0.42, ease: "back.out(2.6)" });
            if (teaser) gsap.fromTo(teaser, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, ease: "power2.out" });
            if (badge) gsap.fromTo(badge, { scale: 1.2 }, { scale: 1, duration: 0.35, ease: "elastic.out(1, 0.45)" });
            // Quick arcade button flash on controller
            gsap.fromTo(gz.querySelectorAll(".db-gz-btn"), { scale: 1.38 }, { scale: 1, duration: 0.4, stagger: 0.04, ease: "back.out(2)", transformOrigin: "50% 50%" });
          }
        });
      });
    }

    if (!hasGsap) return;

    // Subtle entrance stagger for dashboard cards
    var cardsToEnter = document.querySelectorAll(".db-content .db-card, .db-content .db-banner");
    if (cardsToEnter.length) {
      gsap.from(cardsToEnter, {
        y: 18,
        opacity: 0,
        duration: 0.58,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "opacity,transform"
      });
    }

    if (!gz) return;

    var pad = gz.querySelector(".db-gz-pad");
    var shadow = gz.querySelector(".db-gz-shadow");
    var rings = gz.querySelectorAll(".db-gz-ring");
    var ring1 = gz.querySelector(".db-gz-ring--1");
    var ring2 = gz.querySelector(".db-gz-ring--2");
    var btns = gz.querySelectorAll(".db-gz-btn");
    var sticks = gz.querySelectorAll(".db-gz-stick");
    var led = gz.querySelector(".db-gz-led");
    var floats = gz.querySelectorAll(".db-gz-float");
    var scanline = gz.querySelector(".db-gz-scanline");
    var barFill = gz.querySelector(".db-gz-bar-fill");
    var spot = el("dbGzSpot");
    var cta = el("dbGzCta");
    var dot = gz.querySelector(".db-gz-dot");

    // 1. Controller 3D levitation + synced shadow
    if (pad) {
      gsap.to(pad, {
        y: -9,
        rotation: 2.2,
        duration: 2.1,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    }
    if (shadow) {
      gsap.to(shadow, {
        scaleX: 0.78,
        opacity: 0.14,
        transformOrigin: "50% 50%",
        duration: 2.1,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    }

    // 2. Orbiting glowing radar rings
    if (ring1) {
      gsap.to(ring1, {
        rotation: 360,
        duration: 16,
        repeat: -1,
        ease: "none"
      });
    }
    if (ring2) {
      gsap.to(ring2, {
        scale: 1.09,
        opacity: 0.55,
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    }

    // 3. Staggered pulsing arcade buttons & LED bar
    if (btns.length) {
      gsap.to(btns, {
        scale: 1.24,
        opacity: 0.65,
        transformOrigin: "50% 50%",
        duration: 0.55,
        repeat: -1,
        yoyo: true,
        stagger: { each: 0.18, from: "start" },
        ease: "power1.inOut"
      });
    }
    if (led) {
      gsap.to(led, {
        opacity: 0.35,
        duration: 0.9,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    }
    if (dot) {
      gsap.to(dot, {
        scale: 1.35,
        opacity: 0.55,
        duration: 0.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    }

    // 4. Floating arcade shapes (independent rhythms)
    floats.forEach(function (node, idx) {
      gsap.to(node, {
        y: (idx % 2 === 0 ? -1 : 1) * (10 + idx * 2),
        x: (idx % 3 === 0 ? 1 : -1) * 6,
        rotation: (idx % 2 === 0 ? 1 : -1) * 24,
        duration: 2.2 + idx * 0.45,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    });

    // 5. Arcade scanline sweep & loading bar shimmer
    if (scanline) {
      gsap.to(scanline, {
        y: 380,
        duration: 3.6,
        repeat: -1,
        repeatDelay: 1.4,
        ease: "power1.inOut"
      });
    }
    if (barFill) {
      gsap.to(barFill, {
        backgroundPosition: "200% 0%",
        duration: 2.6,
        repeat: -1,
        ease: "none"
      });
      gsap.to(barFill, {
        width: "48%",
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    }

    // 6. Smooth 3D Cursor Tilt + Spotlight + Parallax
    var rxTo = gsap.quickTo(gz, "rotationX", { duration: 0.35, ease: "power2.out" });
    var ryTo = gsap.quickTo(gz, "rotationY", { duration: 0.35, ease: "power2.out" });
    var padXTo = pad ? gsap.quickTo(pad, "x", { duration: 0.35, ease: "power2.out" }) : null;
    var spotXTo = spot ? gsap.quickTo(spot, "left", { duration: 0.25, ease: "power2.out" }) : null;
    var spotYTo = spot ? gsap.quickTo(spot, "top", { duration: 0.25, ease: "power2.out" }) : null;

    gz.addEventListener("mousemove", function (e) {
      var rect = gz.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;
      ryTo((px - 0.5) * 10);
      rxTo((0.5 - py) * 9);
      if (padXTo) padXTo((px - 0.5) * 14);
      if (spotXTo && spotYTo) {
        spotXTo(e.clientX - rect.left);
        spotYTo(e.clientY - rect.top);
      }
    });

    // Hover power-up burst
    gz.addEventListener("mouseenter", function () {
      if (rings.length) {
        gsap.to(rings, { scale: 1.12, borderColor: "rgba(236, 72, 153, 0.45)", duration: 0.35, ease: "power2.out" });
      }
      if (sticks.length) {
        gsap.fromTo(sticks, { x: 0 }, { x: 2.5, duration: 0.16, yoyo: true, repeat: 3, ease: "power1.inOut" });
      }
      if (floats.length) {
        gsap.to(floats, { scale: 1.28, opacity: 1, duration: 0.3, stagger: 0.04, ease: "back.out(2)" });
      }
    });

    gz.addEventListener("mouseleave", function () {
      rxTo(0);
      ryTo(0);
      if (padXTo) padXTo(0);
      if (spot) gsap.to(spot, { left: "50%", top: "50%", duration: 0.45, ease: "power2.out" });
      if (rings.length) {
        gsap.to(rings, { scale: 1, clearProps: "borderColor", duration: 0.4, ease: "power2.out" });
      }
      if (floats.length) {
        gsap.to(floats, { scale: 1, opacity: 0.78, duration: 0.35, ease: "power2.out" });
      }
    });

    // 7. Magnetic CTA button
    if (cta) {
      var ctaX = gsap.quickTo(cta, "x", { duration: 0.25, ease: "power2.out" });
      var ctaY = gsap.quickTo(cta, "y", { duration: 0.25, ease: "power2.out" });
      cta.addEventListener("mousemove", function (e) {
        var r = cta.getBoundingClientRect();
        ctaX((e.clientX - r.left - r.width / 2) * 0.14);
        ctaY((e.clientY - r.top - r.height / 2) * 0.24);
      });
      cta.addEventListener("mouseleave", function () {
        gsap.to(cta, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" });
      });
    }
  })();

  /* ---- Testimonials Slider (GSAP Smooth Transitions) ---- */
  (function initTestimonialsSlider() {
    var card = el("dbTestiCard");
    if (!card) return;
    var slides = [].slice.call(card.querySelectorAll(".db-testi-slide"));
    var dots = [].slice.call(card.querySelectorAll(".db-testi-dot"));
    var prevBtn = el("dbTestiPrev");
    var nextBtn = el("dbTestiNext");
    if (slides.length < 2) return;

    var cur = 0;
    var timer = null;
    var hasGsap = typeof window.gsap !== "undefined";

    function showSlide(nextIdx, dir) {
      var target = (nextIdx + slides.length) % slides.length;
      if (target === cur) return;
      var oldEl = slides[cur];
      var newEl = slides[target];
      cur = target;

      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === cur);
      });

      if (!hasGsap) {
        oldEl.hidden = true;
        oldEl.classList.remove("is-active");
        newEl.hidden = false;
        newEl.classList.add("is-active");
        return;
      }

      gsap.killTweensOf(oldEl);
      gsap.killTweensOf(newEl);
      gsap.to(oldEl, {
        opacity: 0,
        x: dir >= 0 ? -14 : 14,
        duration: 0.22,
        ease: "power2.in",
        onComplete: function () {
          oldEl.hidden = true;
          oldEl.classList.remove("is-active");
          gsap.set(oldEl, { clearProps: "opacity,transform" });
          newEl.hidden = false;
          newEl.classList.add("is-active");
          gsap.fromTo(
            newEl,
            { opacity: 0, x: dir >= 0 ? 16 : -16 },
            { opacity: 1, x: 0, duration: 0.34, ease: "power2.out", clearProps: "opacity,transform" }
          );
        }
      });
    }

    function startAuto() {
      stopAuto();
      timer = setInterval(function () {
        showSlide(cur + 1, 1);
      }, 5200);
    }

    function stopAuto() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { showSlide(cur - 1, -1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { showSlide(cur + 1, 1); startAuto(); });
    dots.forEach(function (d) {
      d.addEventListener("click", function () {
        var idx = parseInt(d.getAttribute("data-index"), 10);
        showSlide(idx, idx >= cur ? 1 : -1);
        startAuto();
      });
    });

    card.addEventListener("mouseenter", stopAuto);
    card.addEventListener("mouseleave", startAuto);
    startAuto();
  })();

  /* ---- Interactive Skills Filter & GSAP Stagger ---- */
  (function initSkillsCard() {
    var card = el("dbSkillsCard");
    if (!card) return;
    var tabs = [].slice.call(card.querySelectorAll(".db-skill-tab"));
    var items = [].slice.call(card.querySelectorAll(".db-skill-item"));
    var hasGsap = typeof window.gsap !== "undefined";

    function animateVisible(visible) {
      if (!hasGsap || !visible.length) return;
      gsap.killTweensOf(visible);
      gsap.fromTo(
        visible,
        { y: 10, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.34, stagger: 0.035, ease: "power2.out", clearProps: "opacity,transform" }
      );
      visible.forEach(function (item) {
        var fill = item.querySelector(".db-skill-bar i");
        if (!fill) return;
        var targetW = fill.getAttribute("data-w") || fill.style.width;
        fill.setAttribute("data-w", targetW);
        gsap.fromTo(fill, { width: "0%" }, { width: targetW, duration: 0.55, ease: "power2.out" });
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var cat = tab.getAttribute("data-skill-cat");
        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        var visible = [];
        items.forEach(function (item) {
          var show = cat === "all" || item.getAttribute("data-cat") === cat;
          item.hidden = !show;
          if (show) visible.push(item);
        });
        animateVisible(visible);
      });
    });

    // Subtle initial bar fill animation when GSAP is ready
    animateVisible(items);
  })();

  /* ---- Subtle GSAP Intro Card Micro-Motion ---- */
  (function initIntroMotion() {
    var card = el("dbIntroCard");
    if (!card || typeof window.gsap === "undefined") return;
    var facts = card.querySelectorAll(".db-intro-facts li");
    var avatar = card.querySelector(".db-coder-svg");
    if (facts.length) {
      gsap.from(facts, {
        y: 8,
        opacity: 0,
        duration: 0.38,
        stagger: 0.045,
        delay: 0.16,
        ease: "power2.out",
        clearProps: "opacity,transform"
      });
    }
    if (avatar) {
      card.addEventListener("mouseenter", function () {
        gsap.to(avatar, { scale: 1.06, duration: 0.3, ease: "back.out(2)" });
      });
      card.addEventListener("mouseleave", function () {
        gsap.to(avatar, { scale: 1, duration: 0.35, ease: "power2.out" });
      });
    }
  })();
})();
