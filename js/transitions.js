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
    const htmlText = await fetchPageHtml(fetchUrl, targetKey);

    const doc = new DOMParser().parseFromString(htmlText, "text/html");
    const nextContainer = doc.getElementById("page-container");
    if (!nextContainer) throw new Error("Missing #page-container");

    // 1. Snapshot outgoing window so it stays visible while scaling to 0.74 and sliding left
    const prevScrollTop = pageContainer.scrollTop || 0;
    const outWin = pageContainer.cloneNode(true);
    outWin.removeAttribute("id");
    outWin.className = "win-switch-outgoing";
    // Preserve exact visual scroll position inside the snapshot
    const outInner = outWin.firstElementChild;
    if (outInner && prevScrollTop > 0) {
      outInner.style.transform = `translate3d(0, ${-prevScrollTop}px, 0)`;
    }
    // Strip duplicate IDs inside the visual snapshot so DOM queries target the live container
    outWin.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    document.body.classList.add("is-window-switching");
    document.body.appendChild(outWin);

    if (typeof activeCleanup === "function") {
      try {
        activeCleanup();
      } catch (_) {}
      activeCleanup = null;
    }

    // Instant URL update right as the view swaps
    if (push) {
      history.pushState({}, "", resolved.pathname + resolved.search + resolved.hash);
    }

    if (doc.title) document.title = doc.title;
    pageContainer.innerHTML = nextContainer.innerHTML;
    pageContainer.scrollTop = 0;

    // Position the live incoming window off-screen right, pre-scaled to 0.74
    gsap.set(pageContainer, {
      x: "105vw",
      scale: 0.74,
      borderRadius: 28,
      opacity: 1,
    });
    gsap.set(outWin, {
      x: 0,
      scale: 1,
      borderRadius: 0,
      opacity: 1,
    });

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

    // Combo transition: scale down to ~0.74 -> brief delay -> slide left as incoming slides in -> scale up to 1
    await new Promise((done) => {
      gsap
        .timeline({
          onComplete: () => {
            outWin.remove();
            document.body.classList.remove("is-window-switching");
            gsap.set(pageContainer, { clearProps: "transform,borderRadius,opacity" });
            done();
          },
        })
        // Beat 1: scale outgoing window down to 0.74
        .to(outWin, {
          scale: 0.74,
          borderRadius: 28,
          duration: 0.28,
          ease: "power3.out",
        })
        // Beat 2: brief pause so the depth shift registers
        .to({}, { duration: 0.12 })
        // Beat 3: slide outgoing window left while incoming window slides in from right
        .to(
          outWin,
          {
            x: "-105vw",
            duration: 0.44,
            ease: "power3.inOut",
          },
          "slide"
        )
        .to(
          pageContainer,
          {
            x: 0,
            duration: 0.44,
            ease: "power3.inOut",
          },
          "slide"
        )
        // Beat 4: scale incoming window back up to full screen
        .to(pageContainer, {
          scale: 1,
          borderRadius: 0,
          duration: 0.28,
          ease: "power3.out",
        });
    });
  } catch (_) {
    document.querySelectorAll(".win-switch-outgoing").forEach((el) => el.remove());
    document.body.classList.remove("is-window-switching");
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
