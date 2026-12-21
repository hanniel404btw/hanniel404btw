// Root-safe URL resolution for both `/` and `/projects/` (static load + SPA pushState)
const ROOT_URL = new URL("../", import.meta.url);
const IS_FILE = ROOT_URL.protocol === "file:";

export function assetPath(relPath) {
  const clean = String(relPath || "").replace(/^\/+/, "");
  const u = new URL(clean, ROOT_URL);
  return IS_FILE ? u.href : u.pathname + u.search + u.hash;
}

export function pagePath(route = "") {
  let clean = String(route || "").replace(/^\/+/, "");
  if (IS_FILE) {
    if (!clean || clean.startsWith("#") || clean.startsWith("?")) {
      return new URL("index.html" + clean, ROOT_URL).href;
    }
    if (clean.endsWith("/")) {
      clean += "index.html";
    } else if (/\/([?#])/.test(clean)) {
      clean = clean.replace(/\/([?#])/, "/index.html$1");
    }
    return new URL(clean, ROOT_URL).href;
  }
  const u = new URL(clean, ROOT_URL);
  return u.pathname + u.search + u.hash;
}

export function isProjectsRoute(pathname = window.location.pathname) {
  return /\/projects(\/|$|index\.html?$|\.html?$)/i.test(pathname);
}
