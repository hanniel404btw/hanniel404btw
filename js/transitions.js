// Instantaneous Barba-Style SPA Page Router (Home `/` <-> Projects `/projects/`)
// Keeps cursors, top pill, taskbar, and open windows alive with zero page reload flash.
import { isProjectsRoute, pagePath } from "./paths.js";

const htmlCache = new Map();
let activeCleanup = null;
let isTransitioning = false;
let initialized = false;

export function registerActiveViewCleanup(fn) {
  activeCleanup = fn;
}

function normalizeCacheKey(urlObj) {
  return isProjectsRoute(urlObj.pathname) ? "projects" : "home";
}

async function fetchPageHtml(targetUrl, key) {
  if (htmlCache.has(key)) return htmlCache.get(key);
  const res = await fetch(targetUrl, { credentials: "same-origin" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  htmlCache.set(key, text);
  return text;
}

function seedCurrentDocumentIntoCache() {
  const key = isProjectsRoute(window.location.pathname) ? "projects" : "home";
  if (!htmlCache.has(key)) {
    htmlCache.set(key, document.documentElement.outerHTML);
  }
}

function prefetchOtherRoute() {
  if (window.location.protocol === "file:") return;
  const otherKey = isProjectsRoute(window.location.pathname) ? "home" : "projects";
  const otherUrl = otherKey === "projects" ? pagePath("projects/") : pagePath("");
  if (!htmlCache.has(otherKey)) {
    fetchPageHtml(otherUrl, otherKey).catch(() => {});
  }
}

export async function navigateWithTransition(rawUrl, options = {}) {
  if (!rawUrl) return;
  const push = options.push !== false;

  let resolved;
  try {
    resolved = new URL(rawUrl, window.location.href);
  } catch (_) {
    window.location.href = rawUrl;
    return;
  }

  // Fallback to native navigation on file:// or external origins
  if (window.location.protocol === "file:" || resolved.origin !== window.location.origin) {
    try {
      sessionStorage.setItem("hanniel404btw_skip_loader", "1");
    } catch (_) {}
    window.location.href = resolved.href;
    return;
  }

  // Normalize legacy projects.html links to /projects/
  if (/\/projects\.html$/i.test(resolved.pathname)) {
    resolved.pathname = pagePath("projects/");
  } else if (/\/index\.html$/i.test(resolved.pathname) && !isProjectsRoute(resolved.pathname)) {
    resolved.pathname = pagePath("");
  }

  const targetKey = normalizeCacheKey(resolved);
  const currentKey = normalizeCacheKey(window.location);

  // Same route & same search query -> handle hash scroll in-place
  if (targetKey === currentKey && resolved.search === window.location.search) {
    if (push && resolved.href !== window.location.href) {
      history.pushState({}, "", resolved.pathname + resolved.search + resolved.hash);
    }
    if (resolved.hash && window.__hannielScrollToHash) {
      window.__hannielScrollToHash(resolved.hash);
    } else {
      const scroller = document.getElementById("page-container");
      if (window.hannielLenis) window.hannielLenis.scrollTo(0);
      else if (scroller) scroller.scrollTo({ top: 0, behavior: "smooth" });
    }
    return;
  }

  if (isTransitioning) return;
  isTransitioning = true;

  const pageContainer = document.getElementById("page-container");
  if (!pageContainer) {
    window.location.href = resolved.href;
    return;
  }

  // Close any lingering floating tool morph popups before swapping
  document.querySelectorAll(".wl-morph-backdrop, .wl-morph-card").forEach((el) => el.remove());

  try {
    const fetchUrl = targetKey === "projects" ? pagePath("projects/") : pagePath("");
    const [htmlText] = await Promise.all([
      fetchPageHtml(fetchUrl, targetKey),
      new Promise((done) => {
        gsap.to(pageContainer, {
          opacity: 0,
          y: -8,
          duration: 0.16,
          ease: "power2.in",
          onComplete: done,
        });
      }),
    ]);

    const doc = new DOMParser().parseFromString(htmlText, "text/html");
    const nextContainer = doc.getElementById("page-container");
    if (!nextContainer) throw new Error("Missing #page-container");

    if (typeof activeCleanup === "function") {
      try {
        activeCleanup();
      } catch (_) {}
      activeCleanup = null;
    }

    // Instant URL update right as the view swaps (just like quentinbrivet.fr)
    if (push) {
      history.pushState({}, "", resolved.pathname + resolved.search + resolved.hash);
    }

    if (doc.title) document.title = doc.title;
    pageContainer.innerHTML = nextContainer.innerHTML;
    pageContainer.scrollTop = 0;

    const taskbar = document.getElementById("app-taskbar");
    if (window.__hannielSetTaskbarActive) {
      window.__hannielSetTaskbarActive(targetKey, { compact: targetKey === "projects" });
    }

    if (targetKey === "projects") {
      if (taskbar) {
        gsap.to(taskbar, { opacity: 1, y: 0, scale: 1, duration: 0.25, ease: "power2.out" });
        taskbar.style.pointerEvents = "auto";
      }
      const { initInfiniteGallery } = await import("./gallery.js");
      activeCleanup = initInfiniteGallery();
      if (window.__hannielSetStoryMode) window.__hannielSetStoryMode(true);
    } else {
      if (resolved.hash) {
        try {
          sessionStorage.setItem("hanniel_scroll_to", resolved.hash);
        } catch (_) {}
      }
      const { mountHomeView } = await import("./home-view.js");
      activeCleanup = mountHomeView({ skipLoader: true });
    }

    gsap.fromTo(
      pageContainer,
      { opacity: 0, y: 8 },
      {
        opacity: 1,
        y: 0,
        duration: 0.22,
        ease: "power3.out",
        clearProps: "transform,opacity",
      }
    );
  } catch (_) {
    try {
      sessionStorage.setItem("hanniel404btw_skip_loader", "1");
    } catch (_) {}
    window.location.href = resolved.href;
  } finally {
    isTransitioning = false;
  }
}

export function initPageTransitions() {
  if (initialized) return;
  initialized = true;

  seedCurrentDocumentIntoCache();
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(prefetchOtherRoute, { timeout: 1200 });
  } else {
    setTimeout(prefetchOtherRoute, 500);
  }

  document.addEventListener(
    "pointerover",
    (e) => {
      const link = e.target.closest("a[href]");
      if (link && !link.hasAttribute("download")) prefetchOtherRoute();
    },
    { passive: true }
  );

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest("a[href]");
    if (!link) return;
    if (link.hasAttribute("download") || link.target === "_blank") return;
    const href = link.getAttribute("href");
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("http://") ||
      href.startsWith("https://") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      /\.pdf($|\?)/i.test(href)
    ) {
      return;
    }
    e.preventDefault();
    navigateWithTransition(link.href);
  });

  window.addEventListener("popstate", () => {
    navigateWithTransition(window.location.href, { push: false });
  });
}
