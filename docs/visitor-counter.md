# Visitor counter

OpenCircuit Academy shows a compact visitor count in the header of the live site:

**Visitors 1,234** (with an eye icon)

Selecting it opens a short explanation of what the number means, when counting began and what it cannot tell you. This page is the longer version.

## Why there is no "total since launch" number

The site had **no analytics before 27 December 2026**. GitHub Pages does not expose visitor logs or counts to repository owners, and no counter service was ever activated for the site. The visitors who browsed earlier versions of the site were therefore never recorded, so nobody can recover that number. Counting is honest from its start date rather than back-filled with a guess.

## What the number actually measures

- **Counted period:** from **27 December 2026** (the day the counter was deployed) to the present. The header and the open panel both state this date.
- **Unit:** one count per **browser**, not per person. The first time a browser loads the live site it is counted once; every later page load from that browser only reads the running total. Clearing browser storage, using a private window or switching devices creates a new browser count, and one person reading on phone and laptop counts twice. Bots, privacy tools or anyone calling the counter API directly can also change it.
- **Not shown:** concurrent readers ("online now"), page views, countries, referrers, returning-visitor rates or anything historical. The free counter holds only a single running integer, and the site deliberately does not collect more.
- **Accuracy wording:** "visitors counted once per browser since 27 December 2026" — a close estimate for growth, not an audited unique-user figure. Do not cite it as exact reach in reports.

## How it works

1. `tools/shell.html` contains the header pill, its explanation panel and a config block on `#traffic` (`data-namespace`, `data-key`, `data-prod-host`, `data-since`).
2. `assets/js/traffic.js` runs at the end of the page:
   - It **only** contacts the counter when `location.protocol === "https:"` and `location.hostname === "mathewsv-manoj.github.io"`. Local previews, forks, tests and the static build (which runs with `window.__STATIC_BUILD__`) never send a request, so development cannot inflate the public total. On any other host the pill shows `—` and the panel explains that the counter is inactive there.
   - First visit from a browser (no `oc-visitor-seen-v1` flag in `localStorage`/`sessionStorage`): calls `GET /hit/opencircuit-academy/visitors` on [Abacus](https://abacus.jasoncameron.dev), which increments the counter and returns `{"value": N}`. The browser is then flagged as counted.
   - Later visits: calls `GET /get/opencircuit-academy/visitors`, which reads the total without changing it. If the public key has expired (Abacus expires keys after six months without access), it falls back to `/hit` to recreate it.
   - The latest total is cached in browser storage (`oc-visitor-last-v1`) so that if the counter is unreachable, the pill can show the last number that browser saw with a visible "saved" note. If there is no cache, it shows `—`.
   - Requests time out after 7 seconds. A failure never blocks the page.
3. `sw.js` precaches `assets/js/traffic.js` with the rest of the app shell. Cross-origin requests are outside the service worker's scope, and `traffic.js` fetches with `cache: "no-store"`, so the count is always requested fresh from Abacus when online.

## Privacy

- The site sets **no cookies** and stores no personal data. The visitor flag and last-seen count live in the learner's own browser storage; the site never receives them.
- The first page load on the live site makes one HTTPS request to `abacus.jasoncameron.dev` (and repeat loads make one read request). As with any HTTP request, Abacus can see the visitor's IP address, user agent and timestamp on its own servers; OpenCircuit Academy has no access to those logs. Abacus is a free public service with no account or admin key in use here, and the namespace and key are public. Anyone can read or increment the total.
- Typography is loaded from Google Fonts; no other third-party requests are made by the site.
- No data from the counter is sent to any AI service, advertiser or analytics platform.

## Checking or removing the count

Read the current value without incrementing it:

```bash
curl https://abacus.jasoncameron.dev/get/opencircuit-academy/visitors
```

Do **not** use `/hit/...` for checks — that increments the public count.

To start a fresh counter, change `data-key` (for example to `visitors-2027`) in `tools/shell.html`, update `data-since` to the new start date, update `docs/visitor-counter.md`, then run `npm run build` and push. The old total remains readable at its old key. To remove the counter entirely, delete the `#traffic` block and the `traffic.js` script tag from `tools/shell.html`, remove `assets/js/traffic.js` from the `PRECACHE` list in `sw.js`, bump `VERSION` in `sw.js`, update the privacy notes in `README.md` and `docs/launch-kit.md`, then run `npm test` and push.

## Tests

`tools/test.mjs` checks that the generated pages include the counter markup and script, that `sw.js` precaches it, and runs `assets/js/traffic.js` in a sandbox to confirm:

- non-production hosts and the static build never call `fetch`;
- a first production visit calls `/hit/…` once, shows the returned total and marks the browser as counted;
- a repeat production visit calls `/get/…` and does not increment;
- failures fall back to a cached total or `—` without throwing.
