/* ==========================================================
   Word Clock Studio — 16x13 Exact-Minute Typographic Matrix
   ========================================================== */
(function () {
  "use strict";

  var THEME_KEY = "amit-portfolio-mode";

  // 16 columns x 13 rows (exact hour + exact minute in words)
  var GRID = [
    "ITLISXONETWOFOUR",
    "THREEFIVESIXNINE",
    "SEVENEIGHTTENXYZ",
    "ELEVENTWELVEOHPQ",
    "TENELEVENTWELVEX",
    "THIRTEENFOURTEEN",
    "FIFTEENSIXTEENXY",
    "SEVENTEENTWENTYZ",
    "EIGHTEENNINETEEN",
    "THIRTYFORTYFIFTY",
    "ONETWOTHREEFOURX",
    "FIVESIXSEVENNINE",
    "EIGHTOCLOCKAMXPM"
  ];

  var WORDS = {
    IT: [0, 0, 1],
    IS: [0, 3, 4],
    OH: [3, 12, 13],
    OCLOCK: [12, 5, 10],
    AM: [12, 11, 12],
    PM: [12, 14, 15],
    HOURS: {
      1: [0, 6, 8],
      2: [0, 9, 11],
      3: [1, 0, 4],
      4: [0, 12, 15],
      5: [1, 5, 8],
      6: [1, 9, 11],
      7: [2, 0, 4],
      8: [2, 5, 9],
      9: [1, 12, 15],
      10: [2, 10, 12],
      11: [3, 0, 5],
      12: [3, 6, 11]
    },
    TEENS: {
      10: [4, 0, 2],
      11: [4, 3, 8],
      12: [4, 9, 14],
      13: [5, 0, 7],
      14: [5, 8, 15],
      15: [6, 0, 6],
      16: [6, 7, 13],
      17: [7, 0, 8],
      18: [8, 0, 7],
      19: [8, 8, 15]
    },
    TENS: {
      20: [7, 9, 14],
      30: [9, 0, 5],
      40: [9, 6, 10],
      50: [9, 11, 15]
    },
    ONES: {
      1: [10, 0, 2],
      2: [10, 3, 5],
      3: [10, 6, 10],
      4: [10, 11, 14],
      5: [11, 0, 3],
      6: [11, 4, 6],
      7: [11, 7, 11],
      8: [12, 0, 4],
      9: [11, 12, 15]
    }
  };

  var NUM_NAMES = {
    1: "ONE", 2: "TWO", 3: "THREE", 4: "FOUR", 5: "FIVE", 6: "SIX",
    7: "SEVEN", 8: "EIGHT", 9: "NINE", 10: "TEN", 11: "ELEVEN", 12: "TWELVE",
    13: "THIRTEEN", 14: "FOURTEEN", 15: "FIFTEEN", 16: "SIXTEEN",
    17: "SEVENTEEN", 18: "EIGHTEEN", 19: "NINETEEN",
    20: "TWENTY", 30: "THIRTY", 40: "FORTY", 50: "FIFTY"
  };

  var activeTz = "Asia/Kolkata";

  function el(id) {
    return document.getElementById(id);
  }

  /* ---- Theme Sync ---- */
  function applyTheme(mode) {
    var m = mode === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme-mode", m);
    var lbl = el("wcThemeLabel");
    if (lbl) lbl.textContent = m === "dark" ? "Light Mode" : "Dark Mode";
    try { localStorage.setItem(THEME_KEY, m); } catch (e) {}
  }

  (function initTheme() {
    var saved = "dark";
    try { saved = localStorage.getItem(THEME_KEY) || "dark"; } catch (e) {}
    applyTheme(saved);
    el("wcThemeBtn").addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme-mode");
      applyTheme(cur === "light" ? "dark" : "light");
    });
  })();

  /* ---- Build 16x13 Grid ---- */
  var cells = [];
  (function buildMatrix() {
    var host = el("wcMatrix");
    var html = "";
    for (var r = 0; r < GRID.length; r++) {
      cells[r] = [];
      for (var c = 0; c < GRID[r].length; c++) {
        html += '<span class="wc-cell" data-r="' + r + '" data-c="' + c + '">' + GRID[r][c] + "</span>";
      }
    }
    host.innerHTML = html;
    var nodes = host.querySelectorAll(".wc-cell");
    for (var i = 0; i < nodes.length; i++) {
      var rIdx = parseInt(nodes[i].getAttribute("data-r"), 10);
      var cIdx = parseInt(nodes[i].getAttribute("data-c"), 10);
      cells[rIdx][cIdx] = nodes[i];
    }
  })();

  function lightWord(coord, isAccent) {
    var r = coord[0];
    for (var c = coord[1]; c <= coord[2]; c++) {
      cells[r][c].classList.add("is-on");
      if (isAccent) cells[r][c].classList.add("is-accent");
    }
  }

  function getClockParts() {
    var now = new Date();

    var fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: activeTz,
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: false,
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
    var parts = fmt.formatToParts(now);
    var map = {};
    for (var i = 0; i < parts.length; i++) {
      map[parts[i].type] = parts[i].value;
    }
    var hVal = parseInt(map.hour, 10) % 24;
    return {
      hours24: hVal,
      minutes: parseInt(map.minute, 10),
      seconds: parseInt(map.second, 10),
      dateStr: map.weekday + ", " + map.day + " " + map.month + " " + map.year
    };
  }

  function renderClock() {
    var t = getClockParts();
    var h24 = t.hours24;
    var min = t.minutes;
    var sec = t.seconds;

    for (var r = 0; r < GRID.length; r++) {
      for (var c = 0; c < GRID[r].length; c++) {
        cells[r][c].classList.remove("is-on", "is-accent");
      }
    }

    lightWord(WORDS.IT, false);
    lightWord(WORDS.IS, false);
    var phrase = ["IT", "IS"];

    var hour12 = h24 % 12 || 12;
    var isPm = h24 >= 12;

    lightWord(WORDS.HOURS[hour12], true);
    phrase.push(NUM_NAMES[hour12]);

    if (min === 0) {
      lightWord(WORDS.OCLOCK, false);
      phrase.push("O'CLOCK");
    } else if (min < 10) {
      lightWord(WORDS.OH, false);
      lightWord(WORDS.ONES[min], true);
      phrase.push("OH", NUM_NAMES[min]);
    } else if (min < 20) {
      lightWord(WORDS.TEENS[min], true);
      phrase.push(NUM_NAMES[min]);
    } else {
      var tens = Math.floor(min / 10) * 10;
      var ones = min % 10;
      lightWord(WORDS.TENS[tens], true);
      phrase.push(NUM_NAMES[tens]);
      if (ones > 0) {
        lightWord(WORDS.ONES[ones], true);
        phrase.push(NUM_NAMES[ones]);
      }
    }

    lightWord(isPm ? WORDS.PM : WORDS.AM, false);
    phrase.push(isPm ? "PM" : "AM");

    var hh12 = h24 % 12 || 12;
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };
    el("wcDigital").textContent = pad(hh12) + ":" + pad(min) + ":" + pad(sec) + " " + (isPm ? "PM" : "AM");
    el("wcPhrase").textContent = phrase.join(" ");
    el("wcDate").textContent = t.dateStr;

    // Live timezone data cells
    el("wc24h").textContent = pad(h24) + ":" + pad(min) + ":" + pad(sec);
    el("wcZoneId").textContent = activeTz;
    el("wcDayPhase").textContent =
      h24 >= 5 && h24 < 12 ? "Morning" :
      h24 >= 12 && h24 < 17 ? "Afternoon" :
      h24 >= 17 && h24 < 21 ? "Evening" : "Night";

    try {
      var offParts = new Intl.DateTimeFormat("en-US", {
        timeZone: activeTz,
        timeZoneName: "shortOffset"
      }).formatToParts(new Date());
      var offStr = "UTC";
      for (var p = 0; p < offParts.length; p++) {
        if (offParts[p].type === "timeZoneName") {
          offStr = offParts[p].value.replace("GMT", "UTC");
          break;
        }
      }
      el("wcUtcOffset").textContent = offStr === "UTC" ? "UTC+00:00" : offStr;
    } catch (e) {
      el("wcUtcOffset").textContent = activeTz;
    }
  }

  /* ---- Country & Timezone Search ---- */
  var COUNTRY_ZONES = [
    { label: "India — New Delhi / Bikaner / Mumbai", tz: "Asia/Kolkata" },
    { label: "United Arab Emirates (UAE) — Dubai / Abu Dhabi", tz: "Asia/Dubai" },
    { label: "United Kingdom (UK) — London", tz: "Europe/London" },
    { label: "United States (USA) — New York (Eastern)", tz: "America/New_York" },
    { label: "United States (USA) — Chicago (Central)", tz: "America/Chicago" },
    { label: "United States (USA) — Los Angeles (Pacific)", tz: "America/Los_Angeles" },
    { label: "Japan — Tokyo", tz: "Asia/Tokyo" },
    { label: "Australia — Sydney / Melbourne", tz: "Australia/Sydney" },
    { label: "Australia — Perth", tz: "Australia/Perth" },
    { label: "Canada — Toronto", tz: "America/Toronto" },
    { label: "Canada — Vancouver", tz: "America/Vancouver" },
    { label: "Germany — Berlin", tz: "Europe/Berlin" },
    { label: "France — Paris", tz: "Europe/Paris" },
    { label: "Italy — Rome", tz: "Europe/Rome" },
    { label: "Spain — Madrid", tz: "Europe/Madrid" },
    { label: "Switzerland — Zurich", tz: "Europe/Zurich" },
    { label: "Netherlands — Amsterdam", tz: "Europe/Amsterdam" },
    { label: "Russia — Moscow", tz: "Europe/Moscow" },
    { label: "Saudi Arabia — Riyadh", tz: "Asia/Riyadh" },
    { label: "Qatar — Doha", tz: "Asia/Qatar" },
    { label: "Singapore", tz: "Asia/Singapore" },
    { label: "Malaysia — Kuala Lumpur", tz: "Asia/Kuala_Lumpur" },
    { label: "Thailand — Bangkok", tz: "Asia/Bangkok" },
    { label: "Indonesia — Jakarta", tz: "Asia/Jakarta" },
    { label: "China — Beijing / Shanghai", tz: "Asia/Shanghai" },
    { label: "South Korea — Seoul", tz: "Asia/Seoul" },
    { label: "Nepal — Kathmandu", tz: "Asia/Kathmandu" },
    { label: "Sri Lanka — Colombo", tz: "Asia/Colombo" },
    { label: "Bangladesh — Dhaka", tz: "Asia/Dhaka" },
    { label: "Pakistan — Karachi", tz: "Asia/Karachi" },
    { label: "New Zealand — Auckland", tz: "Pacific/Auckland" },
    { label: "Brazil — Sao Paulo", tz: "America/Sao_Paulo" },
    { label: "Mexico — Mexico City", tz: "America/Mexico_City" },
    { label: "Argentina — Buenos Aires", tz: "America/Argentina/Buenos_Aires" },
    { label: "South Africa — Johannesburg", tz: "Africa/Johannesburg" },
    { label: "Egypt — Cairo", tz: "Africa/Cairo" },
    { label: "Turkey — Istanbul", tz: "Europe/Istanbul" },
    { label: "UTC — Coordinated Universal Time", tz: "UTC" }
  ];

  try {
    if (typeof Intl.supportedValuesOf === "function") {
      var seen = {};
      for (var k = 0; k < COUNTRY_ZONES.length; k++) seen[COUNTRY_ZONES[k].tz] = true;
      var allTz = Intl.supportedValuesOf("timeZone");
      for (var m = 0; m < allTz.length; m++) {
        if (!seen[allTz[m]]) {
          COUNTRY_ZONES.push({ label: allTz[m].replace(/_/g, " "), tz: allTz[m] });
        }
      }
    }
  } catch (e) {}

  var activeTzLabel = "India (IST)";
  var tzInput = el("wcTzSearch");
  var tzResults = el("wcTzResults");

  function selectTimezone(tz, label) {
    activeTz = tz;
    activeTzLabel = label || tz;
    el("wcModeLabel").textContent = "Live · " + activeTzLabel;
    for (var j = 0; j < tzChips.length; j++) {
      tzChips[j].classList.toggle("is-active", tzChips[j].getAttribute("data-tz") === tz);
    }
    if (tzResults) tzResults.hidden = true;
    renderClock();
  }

  function renderTzMatches(query) {
    var q = query.trim().toLowerCase();
    if (!q) {
      tzResults.hidden = true;
      return;
    }
    var matches = [];
    for (var i = 0; i < COUNTRY_ZONES.length; i++) {
      var item = COUNTRY_ZONES[i];
      if (item.label.toLowerCase().indexOf(q) > -1 || item.tz.toLowerCase().indexOf(q) > -1) {
        matches.push(item);
        if (matches.length >= 10) break;
      }
    }
    if (!matches.length) {
      tzResults.innerHTML = '<div class="wc-tz-item" style="cursor:default;color:var(--wc-muted)">No matching country or city</div>';
      tzResults.hidden = false;
      return;
    }
    var html = "";
    for (var j = 0; j < matches.length; j++) {
      html +=
        '<button type="button" class="wc-tz-item" data-pick-tz="' + matches[j].tz + '" data-pick-lbl="' + matches[j].label.replace(/"/g, "&quot;") + '">' +
          '<span>' + matches[j].label + "</span>" +
          "<small>" + matches[j].tz + "</small>" +
        "</button>";
    }
    tzResults.innerHTML = html;
    tzResults.hidden = false;
  }

  if (tzInput && tzResults) {
    tzInput.addEventListener("input", function () {
      renderTzMatches(tzInput.value);
    });
    tzInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        var first = tzResults.querySelector("[data-pick-tz]");
        if (first) {
          tzInput.value = first.getAttribute("data-pick-lbl");
          selectTimezone(first.getAttribute("data-pick-tz"), first.getAttribute("data-pick-lbl"));
        }
      } else if (e.key === "Escape") {
        tzResults.hidden = true;
      }
    });
    tzResults.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-pick-tz]") : null;
      if (btn) {
        var tz = btn.getAttribute("data-pick-tz");
        var lbl = btn.getAttribute("data-pick-lbl");
        tzInput.value = lbl;
        selectTimezone(tz, lbl);
      }
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest(".wc-tz-search")) {
        tzResults.hidden = true;
      }
    });
  }

  /* ---- Controls ---- */
  var tzChips = document.querySelectorAll("[data-tz]");
  for (var i = 0; i < tzChips.length; i++) {
    tzChips[i].addEventListener("click", function () {
      if (tzInput) tzInput.value = "";
      selectTimezone(this.getAttribute("data-tz"), this.textContent);
    });
  }

  renderClock();
  setInterval(renderClock, 1000);
})();
