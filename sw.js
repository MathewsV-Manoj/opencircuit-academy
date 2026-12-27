/* OpenCircuit Academy service worker: makes the course usable offline after
   the first visit. Pages are network-first (so updates show up immediately);
   scripts, styles, simulators and icons are cache-first with a background
   refresh. Bump VERSION when the precache list changes. */
const VERSION = "oc-v2";
const PRECACHE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/css/style.css",
  "assets/css/redesign.css",
  "assets/icons/icon.svg",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/apple-touch-icon.png",
  "assets/og-image.png",
  "assets/js/core.js",
  "assets/js/widgets.js",
  "assets/js/app.js",
  "assets/js/traffic.js",
  "assets/js/content/01-basics.js",
  "assets/js/content/02-components.js",
  "assets/js/content/03-circuits.js",
  "assets/js/content/04-semiconductors.js",
  "assets/js/content/05-digital.js",
  "assets/js/content/06-arduino.js",
  "assets/js/content/07-embedded.js",
  "assets/js/content/08-vlsi.js",
  "assets/js/content/09-boards.js",
  "assets/js/content/10-analog.js",
  "assets/js/content/11-digital-systems.js",
  "assets/js/content/12-vlsi2.js",
  "assets/js/content/13-comm.js",
  "assets/js/content/14-dcomm.js",
  "assets/js/content/15-wireless.js",
  "assets/js/content/16-power.js",
  "assets/js/content/17-industry.js",
  "assets/js/content/tracks.js",
  "assets/js/content/tracks-depth.js",
  "assets/js/content/recaps.js",
  "assets/js/content/recaps-more.js",
  "assets/js/content/projects.js",
  "assets/js/content/projects-more.js",
  "assets/js/content/project-depth.js",
  "assets/js/content/practice.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    // Network-first for pages: fresh content online, cached copy offline.
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(async () => (await caches.match(req)) || (await caches.match("./")) || Response.error())
    );
    return;
  }

  // Static assets: cache-first, refresh in the background when online.
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
