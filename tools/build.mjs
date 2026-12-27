#!/usr/bin/env node
// Static site generator for OpenCircuit Academy.
//
// The site is still a dependency-free single-page app, but search engines and
// no-JS visitors deserve real pages. This script runs the real content files
// and assets/js/app.js inside Node (tools/sandbox.mjs), renders every route to
// HTML, and writes:
//   - index.html and <route>/index.html pages with route-specific meta tags
//   - 404.html for GitHub Pages
//   - sitemap.xml and robots.txt
//
// Usage: node tools/build.mjs    (or: npm run build)
// Generated files are committed because GitHub Pages serves this branch as-is.

import fs from "node:fs";
import path from "node:path";
import { createSite, ROOT, SITE_URL, BASE_PATH } from "./sandbox.mjs";

const SITE_NAME = "OpenCircuit Academy";
const HOME_TITLE = "OpenCircuit Academy | Learn Electronics by Building";

const escAttr = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const plain = (html) =>
  String(html)
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

function excerpt(html, max = 156) {
  const text = plain(html);
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const at = cut.lastIndexOf(" ");
  return (at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[,.;:\s]+$/, "") + "…";
}

function fill(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (m, key) => (key in vars ? vars[key] : m));
}

function writeFile(rel, content) {
  const target = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}

function build() {
  const site = createSite();
  const { info } = site;
  const { COURSE, TRACKS, PROJECTS, CATEGORIES, GLOSSARY } = site;
  const shell = site.shell;

  const homeDescription =
    `Free interactive electronics course: ${info.modules} modules, ${info.totalLessons} lessons, ` +
    `${info.simulators} simulators and ${info.projects} projects. Analog, digital, embedded, VLSI, communication and power.`;

  // ---- Route catalogue -------------------------------------------------
  const routes = [];
  const add = (route, meta) => routes.push({ route, ...meta });

  add("", {
    file: "index.html",
    title: HOME_TITLE,
    description: homeDescription,
    ogType: "website",
    jsonld: true,
    priority: "1.0",
  });

  add("learn", {
    title: `Learning path · ${SITE_NAME}`,
    description:
      `The complete electronics learning map: ${TRACKS.length} branches, ${info.modules} modules and ` +
      `${info.totalLessons} lessons from first principles to embedded systems, VLSI, communication and power. About ${info.hours} hours of reading and practice.`,
    priority: "0.9",
  });

  for (const t of TRACKS) {
    add(`track/${t.id}`, {
      title: `${t.title} — learning branch · ${SITE_NAME}`,
      description: excerpt(t.what || t.tagline),
      priority: "0.8",
    });
  }

  for (const m of COURSE) {
    add(`learn/${m.id}`, {
      title: `${m.title} · ${SITE_NAME}`,
      description: excerpt(
        `${m.tagline} Module ${COURSE.indexOf(m) + 1} of ${COURSE.length}: ${m.lessons.length} lessons, ` +
        `${(m.quiz || []).length} quiz questions and ${m.lessons.filter((l) => /data-widget=/.test(l.body)).length} interactive simulators.`,
        160
      ),
      priority: "0.8",
    });
    for (const l of m.lessons) {
      add(`learn/${m.id}/${l.id}`, {
        title: `${l.title} · ${SITE_NAME}`,
        description: excerpt(l.body, 156),
        priority: "0.7",
      });
    }
    add(`quiz/${m.id}`, {
      title: `Quiz: ${m.title} · ${SITE_NAME}`,
      description: `Check your understanding of ${m.title}: ${(m.quiz || []).length} multiple-choice questions, each with an explained answer.`,
      priority: "0.5",
    });
  }

  add("projects", {
    title: `Projects · ${SITE_NAME}`,
    description:
      `Hands-on electronics projects with parts lists, wiring, code and lab procedures: Arduino, ESP32, ` +
      `Raspberry Pi Pico and Raspberry Pi, Verilog VLSI designs, Python/SPICE simulations and bench labs. ${info.projects} builds in total.`,
    priority: "0.9",
  });

  for (const [k, c] of Object.entries(CATEGORIES)) {
    add(`projects/type/${k}`, {
      title: `${c.name} projects · ${SITE_NAME}`,
      description: c.desc,
      priority: "0.6",
    });
  }

  for (const p of PROJECTS) {
    add(`projects/${p.id}`, {
      title: `${p.title} · ${SITE_NAME}`,
      description: excerpt(p.how, 156),
      priority: "0.6",
    });
  }

  add("glossary", {
    title: `Glossary · ${SITE_NAME}`,
    description: `Plain-language definitions of ${GLOSSARY.length} key electronics terms, from charge and resistance to MOSFET, PWM, FFT and CMOS.`,
    priority: "0.7",
  });

  add("certificate", {
    title: `Certificate · ${SITE_NAME}`,
    description:
      "How the OpenCircuit Academy completion record works: pass every module quiz, generate a self-issued certificate, and understand what the local ID check does and does not prove.",
    priority: "0.4",
  });

  add("exam", {
    title: `Mixed practice test · ${SITE_NAME}`,
    description: `A random revision test drawn from all ${COURSE.reduce((n, m) => n + (m.quiz || []).length, 0)} quiz questions in the course, with explanations for every answer.`,
    priority: "0.5",
  });

  // ---- Render each route ----------------------------------------------
  const pages = [];
  for (const item of routes) {
    const route = item.route;
    const depth = route ? route.split("/").length : 0;
    const linkRoot = depth ? "../".repeat(depth) : "./";
    const assetRoot = depth ? "../".repeat(depth) : "";

    const rendered = site.render(route, linkRoot);
    const canonical = SITE_URL + (route ? `${route}/` : "");

    let jsonld = "";
    if (item.jsonld) {
      const data = {
        "@context": "https://schema.org",
        "@type": "Course",
        name: "Electronics Engineering: Foundations to Industry",
        description: homeDescription,
        url: SITE_URL,
        inLanguage: "en",
        isAccessibleForFree: true,
        educationalLevel: "Beginner to intermediate",
        provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        creator: { "@type": "Person", name: "Mathews V Manoj", sameAs: "https://www.linkedin.com/in/mathews-v-manoj" },
        hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: `PT${info.hours}H` },
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR", category: "Free" },
      };
      jsonld = `<script type="application/ld+json">\n  ${JSON.stringify(data)}\n  </script>`;
    }

    const html = fill(shell, {
      TITLE: escAttr(item.title),
      DESCRIPTION: escAttr(item.description),
      CANONICAL: escAttr(canonical),
      OG_TYPE: item.ogType || "website",
      SITE: SITE_URL,
      ROOT: assetRoot,
      ROBOTS: "index,follow",
      JSONLD: jsonld,
      CONTENT: rendered.html,
    });

    const out = route ? `${route}/index.html` : "index.html";
    pages.push({ loc: canonical, priority: item.priority, out, html, route, assetRoot, linkRoot });
  }

  // ---- 404 page --------------------------------------------------------
  // 404.html can be served for any depth, so it uses root-absolute URLs.
  {
    const rendered = site.render("__not-found__", BASE_PATH);
    const html = fill(shell, {
      TITLE: escAttr(`Page not found · ${SITE_NAME}`),
      DESCRIPTION: escAttr("This page could not be found. Browse the OpenCircuit Academy learning path, projects or glossary instead."),
      CANONICAL: escAttr(SITE_URL),
      OG_TYPE: "website",
      SITE: SITE_URL,
      ROOT: BASE_PATH,
      ROBOTS: "noindex",
      JSONLD: "",
      CONTENT: rendered.html,
    });
    writeFile("404.html", `<!-- Generated from tools/shell.html by tools/build.mjs. Do not edit directly. -->\n${html}`);
  }

  // ---- Write pages (only after every render succeeded) -----------------
  const generatedDirs = ["learn", "quiz", "projects", "track", "glossary", "certificate", "exam"];
  for (const dir of generatedDirs) fs.rmSync(path.join(ROOT, dir), { recursive: true, force: true });

  for (const page of pages) {
    writeFile(page.out, `<!-- Generated from tools/shell.html by tools/build.mjs. Do not edit directly. -->\n${page.html}`);
  }

  // ---- sitemap.xml & robots.txt ---------------------------------------
  const sorted = [...pages].sort((a, b) => a.loc.localeCompare(b.loc));
  const sitemap =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    sorted
      .map((p) => `  <url>\n    <loc>${escAttr(p.loc)}</loc>\n    <priority>${p.priority}</priority>\n  </url>`)
      .join("\n") +
    `\n</urlset>\n`;
  writeFile("sitemap.xml", sitemap);

  const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`;
  writeFile("robots.txt", robots);

  const lessons = COURSE.reduce((n, m) => n + m.lessons.length, 0);
  console.log(
    `Built ${pages.length + 1} pages (${COURSE.length} modules, ${lessons} lessons, ${PROJECTS.length} projects), ` +
    `sitemap.xml with ${pages.length} URLs. Estimated study time: ${info.hours}h.`
  );
}

build();
