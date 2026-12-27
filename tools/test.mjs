// Zero-dependency test suite: content integrity, generated pages, links,
// PWA files, sitemap and "no stale branding" checks.
// Run with: npm test   (builds first, then runs these tests)

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createSite, ROOT, SITE_URL, BASE_PATH, readShell, scriptList } from "./sandbox.mjs";

const site = createSite();
const { COURSE, TRACKS, PROJECTS, CATEGORIES, PLATFORMS, GLOSSARY } = site;
const RECAPS = site.sandbox.RECAPS;
const PRACTICE = site.sandbox.PRACTICE;
const shell = readShell();
const info = site.info;

const allLessons = COURSE.flatMap((m) => m.lessons.map((l) => ({ m, l, key: `${m.id}/${l.id}` })));
const lessonKeys = new Set(allLessons.map((x) => x.key));

const plain = (html) => String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

// ---------------------------------------------------------------------------
// 1. Course content integrity
// ---------------------------------------------------------------------------
test("course structure: modules, lessons, recaps, practice and quizzes", () => {
  assert.ok(COURSE.length >= 10, "expected at least 10 modules");
  assert.ok(allLessons.length >= 50, "expected at least 50 lessons");
  assert.equal(info.modules, COURSE.length);
  assert.equal(info.totalLessons, allLessons.length);

  const moduleIds = new Set();
  for (const m of COURSE) {
    assert.match(m.id, /^[a-z0-9-]+$/, `module id should be a slug: ${m.id}`);
    assert.ok(!moduleIds.has(m.id), `duplicate module id: ${m.id}`);
    moduleIds.add(m.id);
    assert.ok(m.title && m.tagline, `module ${m.id} needs title and tagline`);
    assert.ok(m.lessons.length > 0, `module ${m.id} has no lessons`);

    const lessonIds = new Set();
    for (const l of m.lessons) {
      assert.match(l.id, /^[a-z0-9-]+$/, `lesson id should be a slug: ${m.id}/${l.id}`);
      assert.ok(!lessonIds.has(l.id), `duplicate lesson id in ${m.id}: ${l.id}`);
      lessonIds.add(l.id);
      assert.ok(l.title && l.body && l.body.length > 200, `lesson ${m.id}/${l.id} needs a title and body`);
      const key = `${m.id}/${l.id}`;
      assert.ok(PRACTICE[key] && PRACTICE[key].length >= 1, `missing practice problems for ${key}`);
      for (const p of PRACTICE[key]) {
        assert.ok(p.q && p.a, `practice problem in ${key} needs question and answer`);
      }
      assert.ok(RECAPS[key], `missing recap for ${key}`);
      assert.ok(RECAPS[key].idea && RECAPS[key].recap && RECAPS[key].recap.length >= 2, `recap ${key} needs an idea and at least two points`);
    }

    assert.ok(Array.isArray(m.quiz) && m.quiz.length >= 3, `module ${m.id} needs quiz questions`);
    for (const [i, q] of m.quiz.entries()) {
      assert.ok(q.q && q.why, `quiz question ${m.id}#${i} needs text and explanation`);
      assert.ok(Array.isArray(q.options) && q.options.length >= 2, `quiz question ${m.id}#${i} needs options`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `quiz answer index out of range in ${m.id}#${i}`);
      assert.equal(new Set(q.options).size, q.options.length, `duplicate options in ${m.id}#${i}`);
    }
  }

  for (const key of Object.keys(PRACTICE)) {
    assert.ok(lessonKeys.has(key), `practice key does not match any lesson: ${key}`);
  }
  for (const key of Object.keys(RECAPS)) {
    assert.ok(lessonKeys.has(key), `recap key does not match any lesson: ${key}`);
  }
});

test("learning branches cover every module exactly once", () => {
  assert.ok(TRACKS.length >= 5, "expected at least 5 learning branches");
  const ids = new Set();
  const seenModules = new Map();
  for (const t of TRACKS) {
    assert.match(t.id, /^[a-z0-9-]+$/, `track id should be a slug: ${t.id}`);
    assert.ok(!ids.has(t.id), `duplicate track id: ${t.id}`);
    ids.add(t.id);
    assert.ok(t.title && t.tagline && t.what, `track ${t.id} needs a title, tagline and overview`);
    assert.ok(Array.isArray(t.modules) && t.modules.length > 0, `track ${t.id} has no modules`);
    for (const mid of t.modules) {
      assert.ok(COURSE.some((m) => m.id === mid), `track ${t.id} references unknown module ${mid}`);
      assert.ok(!seenModules.has(mid), `module ${mid} appears in more than one track`);
      seenModules.set(mid, t.id);
    }
  }
  for (const m of COURSE) assert.ok(seenModules.has(m.id), `module ${m.id} is not in any learning branch`);
});

test("projects, glossary and simulators are consistent", () => {
  assert.ok(PROJECTS.length >= 20, "expected at least 20 projects");
  const pids = new Set();
  const difficulties = new Set(["Easy", "Medium", "Advanced"]);
  for (const p of PROJECTS) {
    assert.match(p.id, /^[a-z0-9-]+$/, `project id should be a slug: ${p.id}`);
    assert.ok(!pids.has(p.id), `duplicate project id: ${p.id}`);
    pids.add(p.id);
    assert.ok(p.title && p.how, `project ${p.id} needs title and explanation`);
    assert.ok(CATEGORIES[p.category], `project ${p.id} has unknown category: ${p.category}`);
    assert.ok(PLATFORMS[p.platform], `project ${p.id} has unknown platform: ${p.platform}`);
    assert.ok(difficulties.has(p.difficulty), `project ${p.id} has unknown difficulty: ${p.difficulty}`);
    assert.ok(p.time && p.cost, `project ${p.id} needs time and cost estimates`);
    assert.ok(Array.isArray(p.parts) && p.parts.length > 0, `project ${p.id} needs parts`);
    assert.ok(Array.isArray(p.steps) && p.steps.length > 0, `project ${p.id} needs steps`);
    assert.ok(Array.isArray(p.learn) && p.learn.length > 0, `project ${p.id} needs learning outcomes`);
    if (p.lessons) for (const key of p.lessons) assert.ok(lessonKeys.has(key), `project ${p.id} links to unknown lesson ${key}`);
    if (p.code) assert.ok(p.code.trim().length > 10, `project ${p.id} has empty code`);
    if (p.codes) for (const c of p.codes) assert.ok(c.title && c.src && c.lang, `project ${p.id} has an incomplete code block`);
  }

  assert.ok(GLOSSARY.length >= 20, "expected at least 20 glossary terms");
  const terms = new Set();
  for (const [term, def] of GLOSSARY) {
    assert.ok(term && def, "glossary entries need a term and definition");
    const k = term.toLowerCase();
    assert.ok(!terms.has(k), `duplicate glossary term: ${term}`);
    terms.add(k);
  }

  const widgetsSrc = read("assets/js/widgets.js");
  const defined = new Set([...widgetsSrc.matchAll(/\bW\.(\w+)\s*=\s*\(el\)\s*=>/g)].map((m) => m[1]));
  assert.ok(defined.size >= 15, `expected at least 15 simulators, found ${defined.size}`);
  const used = new Set();
  for (const { l } of allLessons) {
    for (const m of l.body.matchAll(/data-widget="(\w+)"/g)) used.add(m[1]);
  }
  assert.ok(used.size > 0, "no lessons use a simulator");
  for (const name of used) assert.ok(defined.has(name), `lesson uses undefined simulator: ${name}`);
  assert.equal(info.simulators, used.size, "simulator count should match lessons");
});

// ---------------------------------------------------------------------------
// 2. Generated static pages
// ---------------------------------------------------------------------------
const routes = [""];
routes.push("learn");
for (const t of TRACKS) routes.push(`track/${t.id}`);
for (const m of COURSE) {
  routes.push(`learn/${m.id}`);
  for (const l of m.lessons) routes.push(`learn/${m.id}/${l.id}`);
  routes.push(`quiz/${m.id}`);
}
routes.push("projects");
for (const k of Object.keys(CATEGORIES)) routes.push(`projects/type/${k}`);
for (const p of PROJECTS) routes.push(`projects/${p.id}`);
routes.push("glossary", "certificate", "exam");

const routeFile = (route) => (route ? `${route}/index.html` : "index.html");
const routeUrl = (route) => SITE_URL + (route ? `${route}/` : "");

test("every route has a generated page with its own metadata", () => {
  const titles = new Map();
  for (const route of routes) {
    const file = routeFile(route);
    assert.ok(fs.existsSync(path.join(ROOT, file)), `missing generated page: ${file}`);
    const html = read(file);
    assert.match(html, /<html lang="en">/);
    assert.ok(!/\{\{\w+\}\}/.test(html), `unfilled template placeholder in ${file}`);

    const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1];
    assert.ok(title && title.length > 5, `missing title in ${file}`);
    assert.ok(!titles.has(title), `duplicate title "${title}" in ${file} and ${titles.get(title)}`);
    titles.set(title, file);

    const canonical = (html.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];
    assert.equal(canonical, routeUrl(route), `canonical URL mismatch in ${file}`);

    const desc = (html.match(/<meta name="description" content="([^"]*)">/) || [])[1];
    assert.ok(desc && desc.length >= 50 && desc.length <= 300, `description should be 50–300 chars in ${file} (got ${desc ? desc.length : 0})`);
    assert.match(html, /<meta name="robots" content="index,follow">/);

    const main = (html.match(/<main id="app" tabindex="-1">([\s\S]*?)<\/main>/) || [])[1] || "";
    const content = main.replace(/<noscript>[\s\S]*?<\/noscript>/g, "").trim();
    assert.ok(content.length > 300, `pre-rendered main content is too short in ${file}`);
    assert.match(content, /<h1[\s>]/, `pre-rendered content needs an h1 in ${file}`);
  }

  // Every generated HTML file should belong to a known route (no stale pages).
  const generatedDirs = ["learn", "quiz", "projects", "track", "glossary", "certificate", "exam"];
  const expected = new Set(routes.map(routeFile));
  const actual = new Set(["index.html", "404.html"]);
  for (const dir of generatedDirs) {
    const full = path.join(ROOT, dir);
    assert.ok(fs.existsSync(full), `missing generated directory: ${dir}`);
    for (const f of walk(full)) if (f.endsWith(".html")) actual.add(path.relative(ROOT, f).split(path.sep).join("/"));
  }
  assert.deepEqual([...actual].sort(), [...expected, "404.html"].sort(), "generated HTML files do not match the route list");
});

test("home page carries course JSON-LD with the computed workload", () => {
  const html = read("index.html");
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, "home page should include JSON-LD");
  const data = JSON.parse(m[1]);
  assert.equal(data["@type"], "Course");
  assert.equal(data.url, SITE_URL);
  assert.equal(data.offers.price, "0");
  assert.equal(data.hasCourseInstance.courseWorkload, `PT${info.hours}H`);
  assert.ok(info.hours >= 1 && info.hours <= 40, `unexpected study time estimate: ${info.hours}h`);
});

test("404 page is useful, noindex, and uses base-prefixed assets", () => {
  const html = read("404.html");
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.match(html, /Page not found/);
  assert.ok(html.includes(`href="${BASE_PATH}"`), "404 page should link home with the base path");
  assert.ok(html.includes(`src="${BASE_PATH}assets/js/app.js"`), "404 page scripts must be base-prefixed");
  assert.ok(!/href="\.\.?\//.test(html), "404 page must not use relative links (it can be served at any depth)");
});

test("internal links and asset references resolve to existing files", () => {
  let checked = 0;
  const pages = [...routes.map((r) => ({ file: routeFile(r), url: routeUrl(r) })), { file: "404.html", url: SITE_URL + "deep/unknown/path/" }];
  for (const { file, url } of pages) {
    const html = read(file);
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const raw = m[1];
      if (!raw || raw.startsWith("#") || /^(?:https?:|mailto:|tel:|javascript:|data:)/i.test(raw)) continue;
      const resolved = new URL(raw, url);
      assert.equal(resolved.origin, new URL(SITE_URL).origin, `external link left the site in ${file}: ${raw}`);
      assert.ok(resolved.pathname.startsWith(BASE_PATH), `link escapes the site base in ${file}: ${raw}`);
      const rel = decodeURIComponent(resolved.pathname.slice(BASE_PATH.length));
      const candidate = rel === "" || rel.endsWith("/") ? `${rel}index.html` : rel;
      const full = path.join(ROOT, candidate);
      assert.ok(fs.existsSync(full) && fs.statSync(full).isFile(), `broken link in ${file}: ${raw} → ${candidate}`);
      checked++;
    }
  }
  assert.ok(checked > 1000, `expected to check many links, only checked ${checked}`);
});

test("pages describe what they contain (spot checks)", () => {
  const lesson = read("learn/basics/atoms/index.html");
  assert.match(lesson, /Everything starts with the electron/);
  assert.match(lesson, /Practice/);
  assert.match(lesson, /Recap sprint/);

  const projects = read("projects/index.html");
  assert.equal((projects.match(/class="proj-card"/g) || []).length, PROJECTS.length, "projects index should list every project");

  const lab = read("projects/type/lab/index.html");
  const labCount = PROJECTS.filter((p) => p.category === "lab").length;
  assert.equal((lab.match(/class="proj-card"/g) || []).length, labCount, "category page should list its projects");

  const glossary = read("glossary/index.html");
  assert.equal((glossary.match(/class="g-item"/g) || []).length, GLOSSARY.length, "glossary should list every term");
});

// ---------------------------------------------------------------------------
// 3. SEO, PWA and offline files
// ---------------------------------------------------------------------------
test("sitemap lists every indexable route; robots.txt points to it", () => {
  const xml = read("sitemap.xml");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, routes.length, "sitemap URL count should match route count");
  assert.equal(new Set(locs).size, locs.length, "sitemap should not contain duplicate URLs");
  for (const route of routes) assert.ok(locs.includes(routeUrl(route)), `sitemap missing ${routeUrl(route)}`);
  assert.ok(!xml.includes("404"), "sitemap must not list the 404 page");
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);

  const robots = read("robots.txt");
  assert.match(robots, /User-agent: \*/);
  assert.ok(robots.includes(`Sitemap: ${SITE_URL}sitemap.xml`));
});

test("web app manifest and icons are valid", () => {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.ok(manifest.name && manifest.short_name);
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.start_url && manifest.scope);
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  for (const icon of manifest.icons) {
    const file = path.join(ROOT, icon.src);
    assert.ok(fs.existsSync(file), `manifest icon missing: ${icon.src}`);
    if (icon.type === "image/png") {
      const buf = fs.readFileSync(file);
      assert.equal(buf.toString("ascii", 1, 4), "PNG", `${icon.src} is not a PNG`);
      const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
      assert.equal(`${w}x${h}`, icon.sizes, `${icon.src} size does not match manifest (${w}x${h} vs ${icon.sizes})`);
    }
  }
  const shell = readShell();
  assert.ok(shell.includes('rel="manifest"'));
  assert.ok(fs.existsSync(path.join(ROOT, "assets/icons/apple-touch-icon.png")));
});

test("service worker precaches the whole course and never serves stale pages first", () => {
  const sw = read("sw.js");
  const block = (sw.match(/const PRECACHE = \[([\s\S]*?)\];/) || [])[1];
  assert.ok(block, "sw.js should define a PRECACHE list");
  const entries = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(entries.includes("./"), "precache should include the app shell");
  for (const entry of entries) {
    const rel = entry.replace(/^\.\//, "") || "index.html";
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `precache entry missing: ${entry}`);
  }
  // Every script and stylesheet the shell loads must be available offline.
  for (const script of scriptList(shell)) assert.ok(entries.includes(script), `precache is missing script: ${script}`);
  assert.ok(entries.includes("assets/css/style.css"), "precache is missing style.css");
  assert.ok(entries.includes("assets/css/redesign.css"), "precache is missing redesign.css");
  assert.match(sw, /req\.mode === "navigate"/, "sw.js should handle page navigations");
  assert.match(sw, /caches\.match\(req\)[\s\S]*caches\.match\("\.\/"\)/, "offline navigation should fall back to the app shell");
  assert.match(read("assets/js/app.js"), /serviceWorker\.register\(BASE \+ "sw\.js"\)/);
});

// ---------------------------------------------------------------------------
// 4. Housekeeping / stale branding
// ---------------------------------------------------------------------------
test("no stale repository URL, dead analytics, or exposed phone number", () => {
  const oldRepo = ["open-source", "electronics", "try-"].join("-");
  const forbidden = [oldRepo, "goatcounter", "919188368960", "wa.me/919188368960"];
  const textExt = new Set([".html", ".js", ".mjs", ".css", ".md", ".json", ".xml", ".txt", ".webmanifest", ".yml", ".yaml"]);
  const files = walk(ROOT).filter((f) => {
    const rel = path.relative(ROOT, f).split(path.sep).join("/");
    if (rel.startsWith("docs/screenshots/")) return false;
    if (rel === "tools/test.mjs") return false; // this test defines the patterns
    return textExt.has(path.extname(f).toLowerCase());
  });
  assert.ok(files.length > 100);
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8").toLowerCase();
    for (const needle of forbidden) {
      assert.ok(!text.includes(needle.toLowerCase()), `${path.relative(ROOT, file)} still contains "${needle}"`);
    }
  }
});

test("repository tooling is wired up", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.ok(pkg.scripts.build && pkg.scripts.test && pkg.scripts.serve);
  assert.equal(pkg.dependencies, undefined, "site should stay dependency-free");
  const ciPath = path.join(ROOT, ".github/workflows/ci.yml");
  if (fs.existsSync(ciPath)) {
    const ci = read(".github/workflows/ci.yml");
    assert.ok(ci.includes("tools/build.mjs") && ci.includes("tools/test.mjs"));
    assert.ok(ci.includes("git status --porcelain"), "CI should verify generated pages are up to date");
  }
  assert.ok(fs.existsSync(path.join(ROOT, ".nojekyll")), ".nojekyll keeps generated folders on GitHub Pages");
  const readme = read("README.md");
  assert.ok(readme.includes("opencircuit-academy"), "README should point at the new URL");
  assert.ok(readme.includes("docs/ai-use.md"), "README should link the AI-use disclosure");
  assert.ok(fs.existsSync(path.join(ROOT, "docs/ai-use.md")));
});
