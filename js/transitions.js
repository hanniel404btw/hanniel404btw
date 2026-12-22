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

    // Quentin Brivet-style Figma Infinite Canvas camera transition:
    // Logarithmic zoom-out -> horizontal pan across dot-grid canvas with mid-pan dip
    // & gliding #0d99ff frame selection box -> logarithmic zoom-in into destination frame
    const W = window.innerWidth;
    const H = window.innerHeight;
    const GAP = Math.max(160, Math.round(W * 0.14));
    const dir = targetKey === "projects" ? 1 : -1;
    const fromX = 0;
    const toX = dir * (W + GAP);

    const prevScrollTop = pageContainer.scrollTop || 0;
    const fromClone = pageContainer.cloneNode(true);
    fromClone.removeAttribute("id");
    fromClone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    fromClone.style.cssText = `width:${W}px;height:${H}px;overflow:hidden;position:relative;`;
    if (fromClone.firstElementChild && prevScrollTop > 0) {
      fromClone.firstElementChild.style.transform = `translate3d(0, ${-prevScrollTop}px, 0)`;
    }

    // Build infinite canvas overlay
    const overlay = document.createElement("div");
    overlay.className = "figma-canvas-overlay";
    const world = document.createElement("div");
    world.className = "figma-canvas-world";

    const fromFrame = document.createElement("div");
    fromFrame.className = "figma-cv-frame";
    fromFrame.style.cssText = `left:${fromX}px;top:0;width:${W}px;height:${H}px;`;
    fromFrame.appendChild(fromClone);

    const toFrame = document.createElement("div");
    toFrame.className = "figma-cv-frame";
    toFrame.style.cssText = `left:${toX}px;top:0;width:${W}px;height:${H}px;`;

    const labelSize = W < 720 ? 34 : 46;
    const fromLabel = document.createElement("div");
    fromLabel.className = "figma-cv-label is-selected";
    fromLabel.textContent = currentKey === "projects" ? "Projects" : "Home";
    fromLabel.style.cssText = `left:${fromX}px;top:${-labelSize - 18}px;font-size:${labelSize}px;`;

    const toLabel = document.createElement("div");
    toLabel.className = "figma-cv-label";
    toLabel.textContent = targetKey === "projects" ? "Projects" : "Home";
    toLabel.style.cssText = `left:${toX}px;top:${-labelSize - 18}px;font-size:${labelSize}px;`;

    const selBox = document.createElement("div");
    selBox.className = "figma-cv-sel";
    selBox.innerHTML = `<i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i>`;
    selBox.style.cssText = `left:0;top:0;width:${W}px;height:${H}px;opacity:0;transform:translate3d(${fromX}px,0,0);`;

    world.append(fromFrame, toFrame, fromLabel, toLabel, selBox);
    overlay.appendChild(world);
    document.body.appendChild(overlay);
    document.body.classList.add("is-window-switching");

    // Clean up old view & mount new view inside the live container
    if (typeof activeCleanup === "function") {
      try {
        activeCleanup();
      } catch (_) {}
      activeCleanup = null;
    }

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

    // Clone the freshly mounted incoming container into toFrame for crisp camera preview
    const toPreview = pageContainer.cloneNode(true);
    toPreview.removeAttribute("id");
    toPreview.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    toPreview.style.cssText = `width:${W}px;height:${H}px;overflow:hidden;position:relative;visibility:visible;`;
    toFrame.appendChild(toPreview);

    // Camera state matching Quentin Brivet's logarithmic zoom math
    const targetScale = W < 720 ? 0.42 : 0.30;
    const zOut = Math.log(targetScale);
    const zMidDip = Math.log(targetScale * 0.85) - zOut;

    const cam = {
      fx: fromX + W / 2,
      fy: H / 2,
      z: 0,
      zr: 0,
    };

    const renderCam = () => {
      const s = Math.exp(cam.z + cam.zr);
      const tx = W / 2 - cam.fx * s;
      const ty = H / 2 - cam.fy * s;
      world.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
      // Scale dot grid subtly with camera zoom like Figma
      const gridSize = Math.max(10, Math.round(48 * s));
      overlay.style.backgroundSize = `${gridSize}px ${gridSize}px`;
      overlay.style.backgroundPosition = `${tx}px ${ty}px`;
    };
    renderCam();

    const selState = { x: fromX, opacity: 0 };
    const renderSel = () => {
      selBox.style.transform = `translate3d(${selState.x}px, 0, 0)`;
      selBox.style.opacity = String(selState.opacity);
    };
    renderSel();

    gsap.ticker.add(renderCam);
    gsap.ticker.add(renderSel);

    await new Promise((done) => {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.ticker.remove(renderCam);
          gsap.ticker.remove(renderSel);
          overlay.remove();
          document.body.classList.remove("is-window-switching");
          gsap.set(pageContainer, { clearProps: "transform,opacity,visibility" });
          done();
        },
      });

      // Overlay starts immediately opaque at cam.z=0 so the trapdoor menu underneath never flashes
      tl.set(overlay, { opacity: 1 }, 0)
        // Zoom OUT from current frame into Figma infinite canvas
        .to(cam, { z: zOut, duration: 0.52, ease: "power3.inOut" }, 0)
        // Show blue #0d99ff Figma selection ring on outgoing frame
        .to(selState, { opacity: 1, duration: 0.16, ease: "none" }, 0.24)
        // Pan horizontally to incoming frame with gentle mid-pan zoom-out arc
        .to(cam, { fx: toX + W / 2, duration: 0.56, ease: "power2.inOut" }, 0.42)
        .to(cam, { zr: zMidDip, duration: 0.28, ease: "sine.out" }, 0.42)
        .to(cam, { zr: 0, duration: 0.28, ease: "sine.in" }, 0.70)
        // Glide blue selection box from outgoing frame onto incoming frame
        .to(
          selState,
          {
            x: toX,
            duration: 0.34,
            ease: "power3.inOut",
            onStart: () => {
              fromLabel.classList.remove("is-selected");
              toLabel.classList.add("is-selected");
            },
          },
          0.56
        )
        // Zoom smoothly INTO destination frame to fill viewport
        .to(cam, { z: 0, zr: 0, fx: toX + W / 2, fy: H / 2, duration: 0.52, ease: "power3.inOut" }, 1.06)
        .to(selState, { opacity: 0, duration: 0.18, ease: "power1.in" }, 1.08);
    });
  } catch (_) {
    document.querySelectorAll(".figma-canvas-overlay").forEach((el) => el.remove());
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
