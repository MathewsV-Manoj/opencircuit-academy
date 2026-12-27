// Loads the real site scripts inside a Node `vm` context with a tiny DOM shim.
// Used by tools/build.mjs to pre-render pages and by tests to inspect content.
// No third-party dependencies and no browser required.

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SITE_URL = "https://mathewsv-manoj.github.io/opencircuit-academy/";
export const BASE_PATH = new URL(SITE_URL).pathname; // "/opencircuit-academy/"

function makeStub() {
  return {
    innerHTML: "",
    textContent: "",
    value: "",
    checked: false,
    hidden: false,
    title: "",
    disabled: false,
    dataset: {},
    files: [],
    style: { setProperty() {}, removeProperty() {}, cssText: "" },
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    setAttribute() {},
    getAttribute() { return null; },
    removeAttribute() {},
    appendChild() {},
    remove() {},
    click() {},
    focus() {},
    blur() {},
    scrollIntoView() {},
    closest() { return null; },
    matches() { return false; },
    contains() { return false; },
    querySelector() { return makeStub(); },
    querySelectorAll() { return []; },
  };
}

export function readShell(root = ROOT) {
  return fs.readFileSync(path.join(root, "tools", "shell.html"), "utf8");
}

// Script order is taken from the shell so the build can never drift from the
// page that loads the scripts at runtime.
export function scriptList(shell) {
  return [...shell.matchAll(/<script\s+src="\{\{ROOT\}\}([^"]+)"/g)].map((m) => m[1]);
}

export function createSite({ root = ROOT } = {}) {
  const shell = readShell(root);
  const scripts = scriptList(shell);
  if (!scripts.includes("assets/js/app.js")) throw new Error("tools/shell.html must load assets/js/app.js");

  const appEl = makeStub();
  const ringEl = makeStub();
  const doc = makeStub();
  doc.title = "";
  doc.currentScript = null;
  doc.getElementById = (id) => (id === "app" ? appEl : id === "ring" ? ringEl : makeStub());
  doc.querySelectorAll = () => [];
  doc.querySelector = () => null;
  doc.createElement = () => makeStub();
  doc.body = makeStub();
  doc.documentElement = makeStub();

  const loc = {
    origin: new URL(SITE_URL).origin,
    protocol: "https:",
    hostname: new URL(SITE_URL).hostname,
    pathname: BASE_PATH,
    hash: "",
    search: "",
    href: SITE_URL,
  };

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    URL,
    URLSearchParams,
    Blob,
    TextEncoder,
    TextDecoder,
    document: doc,
    location: loc,
    history: { pushState() {}, replaceState() {}, back() {} },
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    navigator: { clipboard: null },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    scrollTo() {},
    getComputedStyle: () => ({ getPropertyValue: () => "" }),
    requestAnimationFrame: (fn) => setTimeout(fn, 0),
    cancelAnimationFrame: (id) => clearTimeout(id),
    __STATIC_BUILD__: true,
    __LINK_ROOT__: "./",
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);

  const ordered = [...scripts.filter((s) => s !== "assets/js/app.js"), "assets/js/app.js"];
  for (const rel of ordered) {
    const code = fs.readFileSync(path.join(root, rel), "utf8");
    doc.currentScript = rel === "assets/js/app.js" ? { src: SITE_URL + rel } : null;
    vm.runInContext(code, sandbox, { filename: rel });
  }

  if (typeof sandbox.__ocRender !== "function") {
    throw new Error("app.js did not expose __ocRender under __STATIC_BUILD__");
  }

  return {
    sandbox,
    shell,
    scripts,
    info: sandbox.__ocInfo,
    render(route, linkRoot = "./") {
      return sandbox.__ocRender(route, linkRoot);
    },
    get COURSE() { return sandbox.COURSE; },
    get TRACKS() { return sandbox.TRACKS; },
    get PROJECTS() { return sandbox.PROJECTS; },
    get CATEGORIES() { return sandbox.CATEGORIES; },
    get PLATFORMS() { return sandbox.PLATFORMS; },
    get GLOSSARY() { return sandbox.GLOSSARY; },
  };
}
