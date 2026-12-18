// Desktop Taskbar (Start + Exact Uiverse Folder & Notepad + About + Theme Toggle)
import { navigateWithTransition } from "./transitions.js";
import { applyTheme, getSavedTheme } from "./pill-nav.js";

const SETTINGS_IMG = `<img class="tb-app-img" src="assets/Gear.png" alt="" aria-hidden="true" />`;

const TASKBAR_APPS = [
  {
    id: "projects",
    href: "projects.html",
    title: "Projects",
    svg: `<img class="tb-app-img" src="assets/folder.png" alt="" aria-hidden="true" />`,
  },
];

export function initTaskbar(activeId = "home", options = {}) {
  let bar = document.getElementById("app-taskbar");
  if (!bar) {
    bar = document.createElement("nav");
    bar.id = "app-taskbar";
    bar.className = "app-taskbar";
    bar.setAttribute("aria-label", "Desktop taskbar");
    document.body.appendChild(bar);
  }

  if (options.compact) {
    bar.classList.add("is-compact");
  }

  const curTheme = getSavedTheme();

  bar.innerHTML = `
    <button type="button" class="tb-start-btn" id="tb-start-btn" aria-label="Start Menu">
      <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <rect x="2" y="2" width="7" height="7" rx="1.6"/>
        <rect x="11" y="2" width="7" height="7" rx="1.6"/>
        <rect x="2" y="11" width="7" height="7" rx="1.6"/>
        <rect x="11" y="11" width="7" height="7" rx="1.6"/>
      </svg>
      <span class="tb-tooltip" role="tooltip">Menu</span>
    </button>
    <span class="tb-divider" aria-hidden="true"></span>
    ${TASKBAR_APPS.map(
      (app) => `
      <a
        href="${app.href}"
        class="tb-app-btn ${app.id === activeId ? "active" : ""}"
        aria-label="${app.title}"
      >
        ${app.svg}
        <span class="tb-tooltip" role="tooltip">${app.title}</span>
      </a>
    `
    ).join("")}
    <button type="button" class="tb-app-btn egg-trigger" data-egg="about" aria-label="About">
      <img class="tb-app-img" src="assets/finder.png" alt="" aria-hidden="true" />
      <span class="tb-tooltip" role="tooltip">About</span>
    </button>
    <button type="button" class="tb-app-btn egg-trigger" data-egg="dvd" aria-label="404 DVD">
      <img class="tb-app-img" src="assets/Optical Disk.png" alt="" aria-hidden="true" />
      <span class="tb-tooltip" role="tooltip">404 DVD</span>
    </button>
    <span class="tb-divider" aria-hidden="true"></span>
    <button type="button" class="tb-theme-btn egg-trigger" id="tb-settings-btn" data-egg="wardrobe" aria-label="Cursor Settings">
      ${SETTINGS_IMG}
      <span class="tb-tooltip" role="tooltip">Cursor Settings</span>
    </button>
  `;

  const startBtn = document.getElementById("tb-start-btn");
  if (startBtn) {
    startBtn.addEventListener("click", () => {
      window.dispatchEvent(new CustomEvent("hanniel:toggle-menu"));
    });
  }

  bar.querySelectorAll("a.tb-app-btn").forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (link.classList.contains("active")) {
        e.preventDefault();
        const scroller = document.getElementById("page-container") || window;
        scroller.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      e.preventDefault();
      navigateWithTransition(href);
    });
  });
}
