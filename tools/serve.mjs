#!/usr/bin/env node
// Minimal zero-dependency preview server for the generated site.
//   npm run serve            → http://localhost:8000/
// It mirrors GitHub Pages: directory URLs serve index.html, extension-less
// URLs redirect to a trailing slash, and unknown paths get 404.html.
// (On GitHub Pages the site lives under /opencircuit-academy/; locally it is
// served at the domain root, which the app supports automatically.)

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./sandbox.mjs";

const PORT = Number(process.env.PORT) || 8000;
const HOST = process.env.HOST || "127.0.0.1";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8",
};

function safeJoin(urlPath) {
  let decoded;
  try { decoded = decodeURIComponent(urlPath); } catch { return null; }
  const target = path.normalize(path.join(ROOT, decoded));
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) return null;
  return target;
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain" });
    res.end("Method not allowed");
    return;
  }
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  let pathname = url.pathname;

  // Never serve the generator internals or git metadata during preview.
  if (pathname === "/tools" || pathname.startsWith("/tools/") || pathname.startsWith("/.git")) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return;
  }

  let target = safeJoin(pathname);
  if (!target) {
    res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("Bad request");
    return;
  }

  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    if (!pathname.endsWith("/")) {
      res.writeHead(301, { Location: pathname + "/" + url.search });
      res.end();
      return;
    }
    target = path.join(target, "index.html");
  }

  if (fs.existsSync(target) && fs.statSync(target).isFile()) {
    const ext = path.extname(target).toLowerCase();
    const headers = {
      "Content-Type": TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-cache",
    };
    res.writeHead(200, headers);
    if (req.method === "HEAD") { res.end(); return; }
    fs.createReadStream(target).pipe(res);
    return;
  }

  const notFound = path.join(ROOT, "404.html");
  res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
  if (fs.existsSync(notFound)) {
    if (req.method === "HEAD") { res.end(); return; }
    // Rewrite the root-absolute /opencircuit-academy/ prefix when previewing
    // at the domain root so 404.html's assets still load locally.
    let html = fs.readFileSync(notFound, "utf8").replaceAll("/opencircuit-academy/", "/");
    res.end(html);
  } else {
    res.end("Not found");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`OpenCircuit Academy preview: http://${HOST}:${PORT}/`);
  console.log("Press Ctrl+C to stop.");
});
