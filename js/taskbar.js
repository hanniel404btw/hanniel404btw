// Desktop Taskbar (Start + Projects + About + 404 DVD + Cursor Settings + Horizontal Drag-to-Reorder)
import { navigateWithTransition } from "./transitions.js";
import { assetPath, pagePath } from "./paths.js";

const ORDER_KEY = "hanniel404btw_tb_order";

function getSavedOrder() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ORDER_KEY) || "null");
    return Array.isArray(parsed) ? parsed : null;
  } catch (_) {
    return null;
  }
}

function saveOrder(bar) {
  const ids = Array.from(bar.querySelectorAll("[data-tb-item]")).map((el) => el.dataset.tbItem);
  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify(ids));
  } catch (_) {}
}

export function initTaskbar(activeId = "home", options = {}) {
  let bar = document.getElementById("app-taskbar");
  if (!bar) {
    bar = document.createElement("nav");
    bar.id = "app-taskbar";
    bar.className = "app-taskbar";
    bar.setAttribute("aria-label", "Desktop taskbar");
    document.body.appendChild(bar);
  }

  bar.classList.toggle("is-compact", Boolean(options.compact));

  const ITEMS_MAP = {
    start: `
      <button type="button" class="tb-start-btn" id="tb-start-btn" data-tb-item="start" aria-label="Start Menu">
        <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <rect x="2" y="2" width="7" height="7" rx="1.6"/>
          <rect x="11" y="2" width="7" height="7" rx="1.6"/>
          <rect x="2" y="11" width="7" height="7" rx="1.6"/>
          <rect x="11" y="11" width="7" height="7" rx="1.6"/>
        </svg>
        <span class="tb-tooltip" role="tooltip">Menu</span>
      </button>
    `,
    home: `
      <a
        href="${pagePath("")}"
        class="tb-app-btn tb-home-btn"
        data-tb-item="home"
        data-tb-route="home"
        aria-label="Home"
        ${activeId === "projects" ? "" : 'style="display:none;"'}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 10.5L12 3l9 7.5"/>
          <path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/>
          <path d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6"/>
        </svg>
        <span class="tb-tooltip" role="tooltip">Home</span>
      </a>
    `,
    projects: `
      <a
        href="${pagePath("projects/")}"
        class="tb-app-btn ${activeId === "projects" ? "active" : ""}"
        data-tb-item="projects"
        data-tb-route="projects"
        aria-label="Projects"
      >
        <img class="tb-app-img" src="${assetPath("assets/folder.png")}" alt="" aria-hidden="true" />
        <span class="tb-tooltip" role="tooltip">Projects</span>
      </a>
    `,
    about: `
      <button type="button" class="tb-app-btn egg-trigger" data-tb-item="about" data-egg="about" aria-label="About">
        <img class="tb-app-img" src="${assetPath("assets/finder.png")}" alt="" aria-hidden="true" />
        <span class="tb-tooltip" role="tooltip">About</span>
      </button>
    `,
    dvd: `
      <button type="button" class="tb-app-btn egg-trigger" data-tb-item="dvd" data-egg="dvd" aria-label="404 DVD">
        <img class="tb-app-img" src="${assetPath("assets/Optical Disk.png")}" alt="" aria-hidden="true" />
        <span class="tb-tooltip" role="tooltip">404 DVD</span>
      </button>
    `,
    wardrobe: `
      <button type="button" class="tb-theme-btn egg-trigger" id="tb-settings-btn" data-tb-item="wardrobe" data-egg="wardrobe" aria-label="Cursor Settings">
        <img class="tb-app-img" src="${assetPath("assets/Gear.png")}" alt="" aria-hidden="true" />
        <span class="tb-tooltip" role="tooltip">Cursor Settings</span>
      </button>
    `,
  };

  const defaultOrder = ["start", "home", "projects", "about", "dvd", "wardrobe"];
  const saved = getSavedOrder();
  const orderedKeys = saved
    ? [...saved.filter((k) => ITEMS_MAP[k]), ...defaultOrder.filter((k) => !saved.includes(k))]
    : defaultOrder;

  bar.innerHTML = orderedKeys.map((k) => ITEMS_MAP[k]).join("");

  let suppressNextClick = false;

  const startBtn = document.getElementById("tb-start-btn");
  if (startBtn) {
    startBtn.addEventListener("click", (e) => {
      if (suppressNextClick) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      window.dispatchEvent(new CustomEvent("hanniel:toggle-menu"));
    });
  }

  bar.querySelectorAll("a.tb-app-btn").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (suppressNextClick) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const href = link.getAttribute("href");
      if (link.classList.contains("active")) {
        e.preventDefault();
        const scroller = document.getElementById("page-container") || window;
        if (window.hannielLenis) window.hannielLenis.scrollTo(0);
        else scroller.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      e.preventDefault();
      navigateWithTransition(href);
    });
  });

  // Capture-phase click guard when an item was just dragged horizontally
  bar.addEventListener(
    "click",
    (e) => {
      if (suppressNextClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressNextClick = false;
      }
    },
    true
  );

  // Horizontal drag-to-reorder taskbar items (FLIP neighbor animation)
  let dragItem = null;
  let startClientX = 0;
  let isReordering = false;

  bar.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const item = e.target.closest("[data-tb-item]");
    if (!item || !bar.contains(item)) return;
    dragItem = item;
    startClientX = e.clientX;
    isReordering = false;
    try {
      item.setPointerCapture(e.pointerId);
    } catch (_) {}
  });

  bar.addEventListener("pointermove", (e) => {
    if (!dragItem) return;
    let dx = e.clientX - startClientX;

    if (!isReordering) {
      if (Math.abs(dx) < 6) return;
      isReordering = true;
      suppressNextClick = true;
      dragItem.classList.add("is-tb-dragging");
      gsap.to(dragItem, { scale: 1.14, y: -4, duration: 0.16, ease: "power2.out" });
    }

    gsap.set(dragItem, { x: dx });

    const items = Array.from(bar.querySelectorAll("[data-tb-item]"));
    const idx = items.indexOf(dragItem);
    const dragRect = dragItem.getBoundingClientRect();
    const dragCenter = dragRect.left + dragRect.width / 2;

    let swapTarget = null;
    let insertAfter = false;

    if (idx > 0) {
      const prev = items[idx - 1];
      const pRect = prev.getBoundingClientRect();
      if (dragCenter < pRect.left + pRect.width * 0.52) {
        swapTarget = prev;
        insertAfter = false;
      }
    }

    if (!swapTarget && idx < items.length - 1) {
      const next = items[idx + 1];
      const nRect = next.getBoundingClientRect();
      if (dragCenter > nRect.left + nRect.width * 0.48) {
        swapTarget = next;
        insertAfter = true;
      }
    }

    if (swapTarget) {
      const beforeLefts = new Map();
      items.forEach((el) => beforeLefts.set(el, el.getBoundingClientRect().left));
      const oldNaturalLeft = beforeLefts.get(dragItem) - dx;

      if (insertAfter) {
        bar.insertBefore(dragItem, swapTarget.nextSibling);
      } else {
        bar.insertBefore(dragItem, swapTarget);
      }

      gsap.set(dragItem, { x: 0 });
      const newNaturalLeft = dragItem.getBoundingClientRect().left;
      const layoutShift = newNaturalLeft - oldNaturalLeft;
      startClientX += layoutShift;
      dx = e.clientX - startClientX;
      gsap.set(dragItem, { x: dx });

      items.forEach((el) => {
        if (el === dragItem) return;
        const delta = beforeLefts.get(el) - el.getBoundingClientRect().left;
        if (Math.abs(delta) > 0.5) {
          gsap.fromTo(el, { x: delta }, { x: 0, duration: 0.26, ease: "power3.out", overwrite: "auto" });
        }
      });
    }
  });

  function finishTaskbarDrag(e) {
    if (!dragItem) return;
    const item = dragItem;
    dragItem = null;
    try {
      if (e && e.pointerId != null) item.releasePointerCapture(e.pointerId);
    } catch (_) {}

    if (isReordering) {
      isReordering = false;
      item.classList.remove("is-tb-dragging");
      gsap.to(item, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.28,
        ease: "back.out(1.7)",
        clearProps: "transform",
      });
      saveOrder(bar);
      setTimeout(() => {
        suppressNextClick = false;
      }, 60);
    }
  }

  bar.addEventListener("pointerup", finishTaskbarDrag);
  bar.addEventListener("pointercancel", finishTaskbarDrag);

  window.__hannielSetTaskbarActive = (nextActiveId, opts = {}) => {
    bar.classList.toggle("is-compact", Boolean(opts.compact));
    const homeBtn = bar.querySelector('[data-tb-item="home"]');
    if (homeBtn) {
      homeBtn.style.display = nextActiveId === "projects" ? "" : "none";
    }
    bar.querySelectorAll("[data-tb-route]").forEach((el) => {
      el.classList.toggle("active", el.dataset.tbRoute === nextActiveId);
    });
  };
}
