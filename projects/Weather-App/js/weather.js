/* ==========================================================
   Weather App — Open-Meteo Live API + Smart Fallback
   ========================================================== */
(function () {
  "use strict";

  var THEME_KEY = "amit-portfolio-mode";
  var unit = "C";
  var lastPayload = null;
  var activeCityName = "Bikaner";

  var PRESET_CITIES = {
    "Bikaner": { name: "Bikaner", country: "Rajasthan, India", lat: 28.0229, lon: 73.3119 },
    "Jaipur": { name: "Jaipur", country: "Rajasthan, India", lat: 26.9124, lon: 75.7873 },
    "New Delhi": { name: "New Delhi", country: "Delhi, India", lat: 28.6139, lon: 77.2090 },
    "Mumbai": { name: "Mumbai", country: "Maharashtra, India", lat: 19.0760, lon: 72.8777 },
    "London": { name: "London", country: "United Kingdom", lat: 51.5072, lon: -0.1276 },
    "Tokyo": { name: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503 }
  };

  function el(id) {
    return document.getElementById(id);
  }

  /* ---- Theme Sync ---- */
  function applyTheme(mode) {
    var m = mode === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme-mode", m);
    var lbl = el("wxThemeLabel");
    if (lbl) lbl.textContent = m === "dark" ? "Light Mode" : "Dark Mode";
    try { localStorage.setItem(THEME_KEY, m); } catch (e) {}
  }

  (function initTheme() {
    var saved = "dark";
    try { saved = localStorage.getItem(THEME_KEY) || "dark"; } catch (e) {}
    applyTheme(saved);
    el("wxThemeBtn").addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme-mode");
      applyTheme(cur === "light" ? "dark" : "light");
    });
  })();

  /* ---- Helpers ---- */
  function fmtTemp(c) {
    if (unit === "F") return Math.round((c * 9) / 5 + 32);
    return Math.round(c);
  }

  function windDirLabel(deg) {
    var dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[Math.round(((deg || 0) % 360) / 45) % 8];
  }

  function wmoInfo(code, isDay) {
    var day = isDay !== 0;
    if (code === 0) return { label: day ? "Clear Sky" : "Clear Night", icon: day ? "sun" : "moon" };
    if (code <= 2) return { label: "Partly Cloudy", icon: day ? "partly" : "cloud" };
    if (code === 3) return { label: "Overcast", icon: "cloud" };
    if (code === 45 || code === 48) return { label: "Foggy / Mist", icon: "fog" };
    if (code >= 51 && code <= 67) return { label: "Rain Showers", icon: "rain" };
    if (code >= 71 && code <= 77) return { label: "Snowfall", icon: "snow" };
    if (code >= 80 && code <= 82) return { label: "Heavy Rain", icon: "rain" };
    if (code >= 95) return { label: "Thunderstorm", icon: "storm" };
    return { label: "Cloudy", icon: "cloud" };
  }

  function svgIcon(type, size) {
    var s = size || 32;
    if (type === "sun") {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="14" fill="#FBBF24"/><g stroke="#FBBF24" stroke-width="3.5" stroke-linecap="round"><path d="M32 6v6M32 52v6M6 32h6M52 32h6M13.6 13.6l4.2 4.2M46.2 46.2l4.2 4.2M50.4 13.6l-4.2 4.2M17.8 46.2l-4.2 4.2"/></g></svg>';
    }
    if (type === "moon") {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 64 64" fill="none"><path d="M44 40A18 18 0 0 1 24 20a18 18 0 0 1 2.2-8.6A20 20 0 1 0 52.6 37.8 18 18 0 0 1 44 40Z" fill="#38BDF8"/></svg>';
    }
    if (type === "partly") {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 64 64" fill="none"><circle cx="24" cy="24" r="10" fill="#FBBF24"/><path d="M22 46h22a9 9 0 0 0 1.6-17.86A12 12 0 0 0 22.3 25.2 8.5 8.5 0 0 0 22 46Z" fill="#E2E8F0" stroke="#38BDF8" stroke-width="2"/></svg>';
    }
    if (type === "rain") {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 64 64" fill="none"><path d="M18 40h26a9 9 0 0 0 1.6-17.86A12 12 0 0 0 22.3 19.2 8.5 8.5 0 0 0 18 40Z" fill="#94A3B8"/><path d="M22 46l-3 8M32 46l-3 8M42 46l-3 8" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/></svg>';
    }
    if (type === "storm") {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 64 64" fill="none"><path d="M18 38h26a9 9 0 0 0 1.6-17.86A12 12 0 0 0 22.3 17.2 8.5 8.5 0 0 0 18 38Z" fill="#64748B"/><path d="M34 38l-6 10h6l-4 10 11-13h-6l4-7z" fill="#FBBF24"/></svg>';
    }
    if (type === "snow") {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 64 64" fill="none"><path d="M18 38h26a9 9 0 0 0 1.6-17.86A12 12 0 0 0 22.3 17.2 8.5 8.5 0 0 0 18 38Z" fill="#CBD5E1"/><circle cx="22" cy="48" r="2.5" fill="#E2E8F0"/><circle cx="32" cy="52" r="2.5" fill="#E2E8F0"/><circle cx="42" cy="48" r="2.5" fill="#E2E8F0"/></svg>';
    }
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 64 64" fill="none"><path d="M18 44h26a9 9 0 0 0 1.6-17.86A12 12 0 0 0 22.3 23.2 8.5 8.5 0 0 0 18 44Z" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.5"/></svg>';
  }

  function formatHour(iso) {
    var d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true });
  }

  function formatDay(iso, idx) {
    if (idx === 0) return "Today";
    var d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
  }

  /* ---- Render ---- */
  function renderWeather(data, placeLabel, sourceLabel) {
    lastPayload = { data: data, placeLabel: placeLabel, sourceLabel: sourceLabel };

    var cur = data.current;
    var daily = data.daily;
    var hourly = data.hourly;
    var info = wmoInfo(cur.weather_code, cur.is_day);

    el("wxLocName").textContent = placeLabel;
    el("wxLocMeta").textContent = data.timezone_abbreviation + " · Updated " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    el("wxSourceLabel").textContent = sourceLabel;

    el("wxTemp").textContent = fmtTemp(cur.temperature_2m);
    el("wxUnitSup").textContent = "°" + unit;
    el("wxCondText").textContent = info.label;
    el("wxFeels").textContent = "Feels like " + fmtTemp(cur.apparent_temperature) + "°" + unit;
    el("wxHeroIcon").innerHTML = svgIcon(info.icon, 118);

    el("wxHighLow").textContent =
      "High " + fmtTemp(daily.temperature_2m_max[0]) + "° · Low " + fmtTemp(daily.temperature_2m_min[0]) + "°";
    el("wxCoords").textContent =
      data.latitude.toFixed(2) + "° N, " + data.longitude.toFixed(2) + "° E";

    // Metrics
    el("wxHumidity").textContent = Math.round(cur.relative_humidity_2m) + "%";
    el("wxHumiditySub").textContent = cur.relative_humidity_2m > 70 ? "Humid air" : cur.relative_humidity_2m < 30 ? "Dry desert air" : "Comfortable";

    el("wxWind").textContent = Math.round(cur.wind_speed_10m) + " km/h";
    el("wxWindSub").textContent = "Direction: " + windDirLabel(cur.wind_direction_10m);

    var uv = daily.uv_index_max && daily.uv_index_max[0] != null ? daily.uv_index_max[0] : 4;
    el("wxUv").textContent = uv.toFixed(1);
    el("wxUvSub").textContent = uv >= 8 ? "Very High" : uv >= 6 ? "High" : uv >= 3 ? "Moderate" : "Low";

    el("wxPressure").textContent = Math.round(cur.surface_pressure || 1013) + " hPa";
    el("wxRainChance").textContent = (daily.precipitation_probability_max ? daily.precipitation_probability_max[0] : 0) + "%";

    var sr = daily.sunrise && daily.sunrise[0] ? formatHour(daily.sunrise[0]) : "06:45 AM";
    var ss = daily.sunset && daily.sunset[0] ? formatHour(daily.sunset[0]) : "05:50 PM";
    el("wxSun").textContent = sr.replace(" AM", "a").replace(" PM", "p");
    el("wxSunSub").textContent = "Sunset " + ss;

    // Hourly Strip (next 12 slots from current hour)
    var nowMs = Date.now();
    var startIdx = 0;
    for (var i = 0; i < hourly.time.length; i++) {
      if (new Date(hourly.time[i]).getTime() >= nowMs - 3600000) {
        startIdx = i;
        break;
      }
    }
    var hHtml = "";
    for (var h = startIdx; h < Math.min(startIdx + 14, hourly.time.length); h++) {
      var hInfo = wmoInfo(hourly.weather_code[h], hourly.is_day ? hourly.is_day[h] : 1);
      var pop = hourly.precipitation_probability ? hourly.precipitation_probability[h] : 0;
      hHtml +=
        '<div class="wx-hour-item' + (h === startIdx ? " is-now" : "") + '">' +
          '<span class="wx-hour-time">' + (h === startIdx ? "Now" : new Date(hourly.time[h]).toLocaleTimeString([], { hour: "numeric", hour12: true })) + "</span>" +
          svgIcon(hInfo.icon, 28) +
          '<span class="wx-hour-temp">' + fmtTemp(hourly.temperature_2m[h]) + "°</span>" +
          '<span class="wx-hour-pop">' + pop + "%</span>" +
        "</div>";
    }
    el("wxHourlyStrip").innerHTML = hHtml;

    // 7-Day Forecast
    var minAll = Math.min.apply(null, daily.temperature_2m_min);
    var maxAll = Math.max.apply(null, daily.temperature_2m_max);
    var span = Math.max(1, maxAll - minAll);
    var dHtml = "";
    for (var d = 0; d < daily.time.length; d++) {
      var dInfo = wmoInfo(daily.weather_code[d], 1);
      var leftPct = ((daily.temperature_2m_min[d] - minAll) / span) * 100;
      var widthPct = Math.max(10, ((daily.temperature_2m_max[d] - daily.temperature_2m_min[d]) / span) * 100);
      dHtml +=
        '<div class="wx-day-row">' +
          '<span class="wx-day-name">' + formatDay(daily.time[d], d) + "</span>" +
          svgIcon(dInfo.icon, 26) +
          '<span class="wx-day-desc">' + dInfo.label + "</span>" +
          '<span class="wx-day-min">' + fmtTemp(daily.temperature_2m_min[d]) + "°</span>" +
          '<div class="wx-range-track"><div class="wx-range-fill" style="left:' + leftPct.toFixed(1) + "%;width:" + widthPct.toFixed(1) + '%"></div></div>' +
          '<span class="wx-day-max">' + fmtTemp(daily.temperature_2m_max[d]) + "°</span>" +
        "</div>";
    }
    el("wxDailyList").innerHTML = dHtml;
  }

  /* ---- Fallback Offline Data ---- */
  function buildFallback(lat, lon) {
    var now = new Date();
    var hTimes = [];
    var hTemps = [];
    var hCodes = [];
    var hPop = [];
    var hDay = [];
    for (var i = 0; i < 24; i++) {
      var t = new Date(now.getTime() + i * 3600000);
      hTimes.push(t.toISOString().slice(0, 16));
      var hr = t.getHours();
      hTemps.push(Math.round(18 + 8 * Math.sin(((hr - 9) / 24) * Math.PI * 2)));
      hCodes.push(hr >= 7 && hr <= 18 ? 0 : 1);
      hPop.push(5);
      hDay.push(hr >= 6 && hr <= 18 ? 1 : 0);
    }
    var dTimes = [];
    var dMax = [];
    var dMin = [];
    var dCodes = [];
    var dUv = [];
    var dPop = [];
    var sr = [];
    var ss = [];
    for (var d = 0; d < 7; d++) {
      var dt = new Date(now.getTime() + d * 86400000);
      var iso = dt.toISOString().slice(0, 10);
      dTimes.push(iso);
      dMax.push(25 + (d % 3));
      dMin.push(11 + (d % 2));
      dCodes.push(d % 3 === 0 ? 0 : 1);
      dUv.push(6.2);
      dPop.push(d === 4 ? 20 : 5);
      sr.push(iso + "T07:05");
      ss.push(iso + "T17:45");
    }
    return {
      latitude: lat,
      longitude: lon,
      timezone_abbreviation: "IST",
      current: {
        temperature_2m: 21,
        apparent_temperature: 20,
        relative_humidity_2m: 34,
        wind_speed_10m: 11,
        wind_direction_10m: 310,
        surface_pressure: 1016,
        weather_code: 0,
        is_day: now.getHours() >= 6 && now.getHours() <= 18 ? 1 : 0
      },
      hourly: { time: hTimes, temperature_2m: hTemps, weather_code: hCodes, precipitation_probability: hPop, is_day: hDay },
      daily: { time: dTimes, temperature_2m_max: dMax, temperature_2m_min: dMin, weather_code: dCodes, uv_index_max: dUv, precipitation_probability_max: dPop, sunrise: sr, sunset: ss }
    };
  }

  /* ---- API Fetch ---- */
  function loadCoords(lat, lon, label) {
    el("wxSourceLabel").textContent = "Syncing...";
    var url =
      "https://api.open-meteo.com/v1/forecast?latitude=" + encodeURIComponent(lat) +
      "&longitude=" + encodeURIComponent(lon) +
      "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m" +
      "&hourly=temperature_2m,weather_code,precipitation_probability,is_day" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max" +
      "&timezone=auto";

    fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error("Weather fetch failed");
        return r.json();
      })
      .then(function (data) {
        renderWeather(data, label, "Live · Open-Meteo");
      })
      .catch(function () {
        renderWeather(buildFallback(lat, lon), label, "Offline Demo");
      });
  }

  function searchCity(query) {
    var q = query.trim();
    if (!q) return;
    if (PRESET_CITIES[q]) {
      var p = PRESET_CITIES[q];
      setActiveChip(q);
      loadCoords(p.lat, p.lon, p.name + ", " + p.country);
      return;
    }
    el("wxSourceLabel").textContent = "Searching...";
    fetch("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(q) + "&count=1&language=en&format=json")
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.results && res.results.length) {
          var c = res.results[0];
          setActiveChip("");
          loadCoords(c.latitude, c.longitude, c.name + (c.country ? ", " + c.country : ""));
        } else {
          el("wxSourceLabel").textContent = "City not found";
        }
      })
      .catch(function () {
        setActiveChip("");
        loadCoords(28.0229, 73.3119, q + " (Demo)");
      });
  }

  function setActiveChip(cityKey) {
    activeCityName = cityKey;
    var chips = document.querySelectorAll(".wx-city-chip");
    for (var i = 0; i < chips.length; i++) {
      chips[i].classList.toggle("is-active", chips[i].getAttribute("data-city") === cityKey);
    }
  }

  /* ---- Events ---- */
  el("wxSearchForm").addEventListener("submit", function (e) {
    e.preventDefault();
    searchCity(el("wxSearchInput").value);
  });

  var chips = document.querySelectorAll(".wx-city-chip");
  for (var i = 0; i < chips.length; i++) {
    chips[i].addEventListener("click", function () {
      var city = this.getAttribute("data-city");
      el("wxSearchInput").value = city;
      searchCity(city);
    });
  }

  el("wxUnitBtn").addEventListener("click", function () {
    unit = unit === "C" ? "F" : "C";
    el("wxUnitBtn").textContent = "°" + unit;
    if (lastPayload) {
      renderWeather(lastPayload.data, lastPayload.placeLabel, lastPayload.sourceLabel);
    }
  });

  el("wxGeoBtn").addEventListener("click", function () {
    if (!navigator.geolocation) {
      el("wxSourceLabel").textContent = "Geolocation unsupported";
      return;
    }
    el("wxSourceLabel").textContent = "Locating...";
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        setActiveChip("");
        loadCoords(pos.coords.latitude, pos.coords.longitude, "My Location");
      },
      function () {
        el("wxSourceLabel").textContent = "Location denied";
      }
    );
  });

  // Boot with Bikaner
  searchCity(activeCityName);
})();
