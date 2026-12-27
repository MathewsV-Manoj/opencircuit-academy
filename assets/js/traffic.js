/* OpenCircuit Academy visitor counter (live site only).
   A small, cookieless enhancement: the deployed site counts each browser at
   most once (a localStorage/sessionStorage flag) through the free public
   Abacus counter, and repeat visits only ask for the current total. Nothing
   runs during the static build, on local previews or on forks, so development
   work can never inflate the public number. The site itself stores no names,
   IP addresses or cookies; Abacus holds only a running integer. */
(function () {
  "use strict";
  if (window.__STATIC_BUILD__) return;

  var box = document.getElementById("traffic");
  if (!box) return;
  var btn = document.getElementById("traffic-btn");
  var countEl = document.getElementById("traffic-count");
  var panel = document.getElementById("traffic-panel");
  var detail = document.getElementById("traffic-detail");
  if (!btn || !countEl || !panel || !detail) return;

  var API = "https://abacus.jasoncameron.dev";
  var NS = box.dataset.namespace || "opencircuit-academy";
  var KEY = box.dataset.key || "visitors";
  var PROD = box.dataset.prodHost || "mathewsv-manoj.github.io";
  var SINCE = box.dataset.since || "27 December 2026";
  var SEEN_KEY = "oc-visitor-seen-v1";
  var CACHE_KEY = "oc-visitor-last-v1";

  function format(n) {
    try { return Number(n).toLocaleString("en-US"); } catch (e) { return String(n); }
  }
  function seenBefore() {
    try { if (localStorage.getItem(SEEN_KEY) === "1") return true; } catch (e) {}
    try { if (sessionStorage.getItem(SEEN_KEY) === "1") return true; } catch (e) {}
    return false;
  }
  function markSeen() {
    try { localStorage.setItem(SEEN_KEY, "1"); } catch (e) {}
    try { sessionStorage.setItem(SEEN_KEY, "1"); } catch (e) {}
  }
  function readCache() {
    var raw = null;
    try { raw = localStorage.getItem(CACHE_KEY); } catch (e) {}
    if (!raw) { try { raw = sessionStorage.getItem(CACHE_KEY); } catch (e) {} }
    try {
      var data = JSON.parse(raw || "null");
      if (data && typeof data.value === "number" && isFinite(data.value)) return data;
    } catch (e) {}
    return null;
  }
  function writeCache(n) {
    var raw = JSON.stringify({ value: n, at: Date.now() });
    try { localStorage.setItem(CACHE_KEY, raw); } catch (e) {}
    try { sessionStorage.setItem(CACHE_KEY, raw); } catch (e) {}
  }

  var baseDetail = "Counted once per browser since " + SINCE + ". ";
  function show(n, state, message) {
    box.dataset.state = state;
    countEl.textContent = n == null ? "—" : format(n);
    detail.textContent = message;
    btn.title = n == null
      ? "Visitor count details"
      : format(n) + " visitors counted once per browser since " + SINCE;
  }
  function close() { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); }
  function open() { panel.hidden = false; btn.setAttribute("aria-expanded", "true"); }

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (panel.hidden) open(); else close();
  });
  document.addEventListener("click", function (e) {
    if (!panel.hidden && !box.contains(e.target)) close();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) { close(); btn.focus(); }
  });

  // Only the deployed HTTPS site talks to the counter. Local previews, test
  // runs, forks and file:// copies display an explanation instead.
  if (location.protocol !== "https:" || location.hostname !== PROD) {
    show(null, "local", "The counter is active only on the live site (" + PROD + "). Local previews and tests never contact it.");
    return;
  }
  if (typeof fetch !== "function") {
    show(null, "offline", "This browser cannot load the public visitor counter (fetch is unavailable).");
    return;
  }

  var cached = readCache();
  show(null, "loading", "Checking the public counter…");

  function request(path) {
    var url = API + path;
    var opts = { headers: { Accept: "application/json" }, cache: "no-store" };
    if (typeof AbortController === "function") {
      var ctrl = new AbortController();
      opts.signal = ctrl.signal;
      var timer = setTimeout(function () { ctrl.abort(); }, 7000);
      return fetch(url, opts).then(function (res) { clearTimeout(timer); return res; }, function (err) { clearTimeout(timer); throw err; });
    }
    return fetch(url, opts);
  }
  function parseValue(res) {
    if (res.status === 404) return Promise.resolve({ missing: true });
    if (!res.ok) throw new Error("counter HTTP " + res.status);
    return res.json().then(function (data) {
      if (!data || typeof data.value !== "number" || !isFinite(data.value)) throw new Error("bad counter response");
      return { value: data.value };
    });
  }

  var ns = encodeURIComponent(NS);
  var key = encodeURIComponent(KEY);
  var countOnce = !seenBefore();
  var pending;
  if (countOnce) {
    pending = request("/hit/" + ns + "/" + key).then(parseValue).then(function (r) {
      if (r.missing || typeof r.value !== "number") throw new Error("counter key missing");
      return r;
    });
  } else {
    pending = request("/get/" + ns + "/" + key).then(parseValue).then(function (r) {
      if (!r.missing) return r;
      // The public key expired or was removed: count this browser again.
      countOnce = true;
      return request("/hit/" + ns + "/" + key).then(parseValue);
    }).then(function (r) {
      if (r.missing || typeof r.value !== "number") throw new Error("counter key missing");
      return r;
    });
  }

  pending.then(function (r) {
    var n = r.value;
    if (countOnce) markSeen();
    writeCache(n);
    var msg = countOnce
      ? "This browser was counted once, just now. Repeat visits from this browser only read the total."
      : "This browser has already been counted, so this visit did not change the total.";
    show(n, "live", baseDetail + msg);
  }).catch(function () {
    if (cached) {
      var when = "";
      try {
        when = " (saved " + new Date(cached.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + ")";
      } catch (e) {}
      show(cached.value, "cached", "Counter unreachable right now. Showing the last total this browser saw" + when + ".");
    } else {
      show(null, "offline", "Counter unreachable right now — you may be offline or blocking the request. Try again later.");
    }
  });
})();
