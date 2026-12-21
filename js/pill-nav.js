// Single Movable Top-Center Pill (Playful Craft hanniel404btw + Menu Button)
import { pagePath } from "./paths.js";

const THEME_KEY = "hanniel404btw_theme";

export function getSavedTheme() {
  return "light";
}

export function applyTheme(theme) {
  const t = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", t);
  window.dispatchEvent(new CustomEvent("hanniel:theme-changed", { detail: { theme: t } }));
  return t;
}

export function initPillNav() {
  document.documentElement.setAttribute("data-font-pair", "02");
  applyTheme("light");

  let pill = document.getElementById("nav-pill-container");
  if (!pill) {
    pill = document.createElement("header");
    pill.id = "nav-pill-container";
    pill.className = "nav-pill";
    pill.innerHTML = `
      <a href="${pagePath("")}" class="nav-pill-brand-slot" id="nav-pill-brand-slot" aria-label="hanniel404btw home">
        <span class="brand-lockup">
          <span class="brand-main">hanniel404</span><span class="brand-btw">btw</span>
        </span>
      </a>

      <button type="button" class="nav-menu-btn" id="pill-hamburger" aria-label="Toggle navigation menu" aria-expanded="false">
        <span class="pill-hamburger-bars" aria-hidden="true">
          <span class="bar bar-1"></span>
          <span class="bar bar-2"></span>
          <span class="bar bar-3"></span>
        </span>
        <span class="nav-menu-label" id="nav-menu-label">Menu</span>
      </button>
    `;
    document.body.appendChild(pill);
  }

  const menuBtn = document.getElementById("pill-hamburger");
  const menuLabel = document.getElementById("nav-menu-label");

  let isDragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let offsetX = 0;
  let offsetY = 0;
  let currentX = 0;
  let currentY = 0;
  let menuOpenState = false;

  function updateNavbarTheme(isOpen) {
    const activeTheme = document.documentElement.getAttribute("data-theme") || "light";
    if (!isOpen || activeTheme === "light") {
      pill.classList.remove("is-dark-nav");
      return;
    }
    const pageContainer = document.getElementById("page-container");
    if (!pageContainer) {
      pill.classList.add("is-dark-nav");
      return;
    }
    const pillRect = pill.getBoundingClientRect();
    const pageRect = pageContainer.getBoundingClientRect();
    pill.classList.toggle("is-dark-nav", pillRect.top + pillRect.height / 2 < pageRect.top);
  }

  window.addEventListener("hanniel:theme-changed", () => updateNavbarTheme(menuOpenState));

  function clampPos(nx, ny) {
    const rect = pill.getBoundingClientRect();
    const baseLeft = window.innerWidth / 2 - rect.width / 2;
    const baseTop = 18;
    return {
      x: Math.max(-baseLeft + 12, Math.min(window.innerWidth - rect.width - baseLeft - 12, nx)),
      y: Math.max(-baseTop + 8, Math.min(window.innerHeight - rect.height - baseTop - 12, ny)),
    };
  }

  pill.addEventListener("pointerdown", (e) => {
    if (e.target.closest("#pill-hamburger")) return;
    isDragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    offsetX = currentX;
    offsetY = currentY;
    pill.classList.add("is-dragging");
    pill.setPointerCapture(e.pointerId);
  });

  pill.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
    const clamped = clampPos(offsetX + dx, offsetY + dy);
    currentX = clamped.x;
    currentY = clamped.y;
    gsap.to(pill, { x: currentX, y: currentY, duration: 0.16, ease: "power2.out", overwrite: "auto" });
    updateNavbarTheme(menuOpenState);
  });

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    pill.classList.remove("is-dragging");
    try {
      pill.releasePointerCapture(e.pointerId);
    } catch (_) {}
  }

  pill.addEventListener("pointerup", endDrag);
  pill.addEventListener("pointercancel", endDrag);

  pill.addEventListener("dblclick", () => {
    currentX = 0;
    currentY = 0;
    gsap.to(pill, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.72)" });
  });

  pill.addEventListener("click", (e) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  });

  if (menuBtn) {
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      window.dispatchEvent(new CustomEvent("hanniel:toggle-menu"));
    });

    window.addEventListener("hanniel:menu-state", (e) => {
      const open = Boolean(e.detail && e.detail.open);
      menuOpenState = open;
      menuBtn.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      if (menuLabel) menuLabel.textContent = open ? "Close" : "Menu";
      setTimeout(() => updateNavbarTheme(open), 60);
    });
  }
}
