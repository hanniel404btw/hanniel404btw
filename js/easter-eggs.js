// Easter Eggs & Taskbar Windows: Bouncing DVD 404 + Cursor Wardrobe + About
// Windows launch directly from their taskbar icon to the screen center and shrink back into that icon on close.
import { assetPath } from "./paths.js";

const PINNED_EGGS_KEY = "hanniel404btw_eggs";
let initialized = false;

function getPinnedEggs() {
  try {
    return JSON.parse(localStorage.getItem(PINNED_EGGS_KEY) || "[]");
  } catch (_) {
    return [];
  }
}

function savePinnedEgg(id) {
  const list = getPinnedEggs();
  if (!list.includes(id)) {
    list.push(id);
    try {
      localStorage.setItem(PINNED_EGGS_KEY, JSON.stringify(list));
    } catch (_) {}
  }
}

function getEggMeta() {
  return {
    dvd: {
      id: "dvd",
      title: "DVD 404",
      iconSvg: `<img class="tb-app-img" src="${assetPath("assets/Optical Disk.png")}" alt="" aria-hidden="true" />`,
    },
    wardrobe: {
      id: "wardrobe",
      title: "Cursor Wardrobe",
      iconSvg: `<img class="tb-app-img" src="${assetPath("assets/Gear.png")}" alt="" aria-hidden="true" />`,
    },
    about: {
      id: "about",
      title: "About",
      iconSvg: `<img class="tb-app-img" src="${assetPath("assets/finder.png")}" alt="" aria-hidden="true" />`,
    },
  };
}

export function initEasterEggs() {
  if (initialized) return;
  initialized = true;

  const openWindows = new Map();

  function findTaskbarButton(id) {
    const bar = document.getElementById("app-taskbar");
    if (!bar) return null;
    return bar.querySelector(`[data-egg="${id}"]`) || bar.querySelector(`[data-egg-pin="${id}"]`);
  }

  function setTaskbarOpenIndicator(id, isOpen) {
    const btn = findTaskbarButton(id);
    if (btn) btn.classList.toggle("is-window-open", isOpen);
  }

  function pinEggToTaskbar(id) {
    savePinnedEgg(id);
    const bar = document.getElementById("app-taskbar");
    if (!bar || findTaskbarButton(id)) return;

    const meta = getEggMeta()[id];
    if (!meta) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tb-app-btn tb-egg-pin egg-trigger";
    btn.dataset.tbItem = id;
    btn.dataset.eggPin = id;
    btn.dataset.egg = id;
    btn.setAttribute("aria-label", meta.title);
    btn.innerHTML = `${meta.iconSvg}<span class="tb-tooltip" role="tooltip">${meta.title}</span>`;

    bar.appendChild(btn);
    gsap.fromTo(btn, { scale: 0, width: 0 }, { scale: 1, width: 38, duration: 0.45, ease: "back.out(2)" });
  }

  setTimeout(() => {
    const meta = getEggMeta();
    getPinnedEggs().forEach((id) => {
      if (meta[id]) pinEggToTaskbar(id);
    });
  }, 150);

  function computeIconDeltaFromCenter(id, fallbackEl = null) {
    const targetEl = findTaskbarButton(id) || fallbackEl;
    if (!targetEl) return { dx: 0, dy: window.innerHeight * 0.42 };
    const r = targetEl.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return { dx: 0, dy: window.innerHeight * 0.42 };
    const iconCx = r.left + r.width / 2;
    const iconCy = r.top + r.height / 2;
    return {
      dx: iconCx - window.innerWidth / 2,
      dy: iconCy - window.innerHeight / 2,
    };
  }

  function closeEggWindow(id) {
    const entry = openWindows.get(id);
    if (!entry || entry.closing) return;
    entry.closing = true;
    if (entry.rafId) cancelAnimationFrame(entry.rafId);
    setTaskbarOpenIndicator(id, false);

    const { dx, dy } = computeIconDeltaFromCenter(id, entry.sourceEl);
    gsap.to(entry.win, {
      x: dx,
      y: dy,
      scale: 0.12,
      rotation: 0,
      opacity: 0,
      duration: 0.34,
      ease: "power3.in",
      overwrite: "auto",
      onComplete: () => {
        entry.win.remove();
        openWindows.delete(id);
      },
    });
  }

  function openEggWindow(id, sourceEl = null) {
    pinEggToTaskbar(id);

    // Clicking an already-open taskbar icon minimizes it back into the taskbar icon
    if (openWindows.has(id)) {
      closeEggWindow(id);
      return;
    }

    const win = document.createElement("div");
    win.className = "egg-window";
    win.id = `egg-window-${id}`;

    if (id === "dvd") {
      win.innerHTML = `
        <div class="egg-win-bar">
          <span class="egg-win-title">bouncing 404.exe</span>
          <button type="button" class="egg-win-close" aria-label="Close">✕</button>
        </div>
        <div class="dvd-stage" id="dvd-stage">
          <div class="dvd-logo" id="dvd-logo">hanniel<span>404</span>btw</div>
          <div class="dvd-hits" id="dvd-hits">corner hits: 0</div>
        </div>
      `;
    } else if (id === "wardrobe") {
      win.innerHTML = `
        <div class="egg-win-bar">
          <span class="egg-win-title">cursor wardrobe</span>
          <button type="button" class="egg-win-close" aria-label="Close">✕</button>
        </div>
        <div class="wardrobe-body">
          <div class="wb-group">
            <span class="wb-label">your cursor color</span>
            <div class="wb-swatches">
              <button type="button" class="wb-swatch" data-color="#3B5BDB" style="background:#3B5BDB;"></button>
              <button type="button" class="wb-swatch" data-color="#12B886" style="background:#12B886;"></button>
              <button type="button" class="wb-swatch" data-color="#7950F2" style="background:#7950F2;"></button>
              <button type="button" class="wb-swatch" data-color="#111111" style="background:#111111;"></button>
            </div>
          </div>
          <div class="wb-group">
            <span class="wb-label">your cursor hat</span>
            <div class="wb-hats">
              <button type="button" class="wb-hat-btn" data-hat="none">none</button>
              <button type="button" class="wb-hat-btn" data-hat="crown">crown</button>
              <button type="button" class="wb-hat-btn" data-hat="cap">beanie</button>
              <button type="button" class="wb-hat-btn" data-hat="halo">halo</button>
            </div>
          </div>
        </div>
      `;
    } else if (id === "about") {
      win.classList.add("is-about");
      win.innerHTML = `
        <div class="egg-win-bar">
          <span class="egg-win-title">about hanniel404btw</span>
          <button type="button" class="egg-win-close" aria-label="Close">✕</button>
        </div>
        <div class="about-win-body">
          <div class="about-win-head">
            <div class="about-win-face" id="about-win-face" title="Click to boop 404">
              <svg viewBox="0 0 320 380" aria-label="404 face">
                <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="26">
                  <g transform="translate(0,112.5)">
                    <g transform="translate(15,0)">
                      <polyline points="37,0 0,120 75,120"></polyline>
                      <polyline points="55,120 55,155" stroke-dasharray="35 35"></polyline>
                    </g>
                    <g transform="translate(230,0)">
                      <polyline points="37,0 0,120 75,120"></polyline>
                      <polyline points="55,120 55,155" stroke-dasharray="35 35"></polyline>
                    </g>
                  </g>
                  <rect x="132.5" y="112.5" width="55" height="155" rx="18" ry="18"></rect>
                  <g transform="translate(65,334)">
                    <path d="M 0 30 C 0 30 40 0 95 0"></path>
                    <path d="M 95 0 C 150 0 190 30 190 30"></path>
                  </g>
                </g>
              </svg>
            </div>
            <div>
              <span class="about-win-badge">digital creator · accra, ghana</span>
              <h3>Hey, I'm Hanniel.</h3>
              <p class="about-win-sub">UI/UX, creative frontend, brand graphics &amp; tactile motion.</p>
            </div>
          </div>

          <div class="about-win-grid">
            <div class="about-win-panel">
              <h4>The short version</h4>
              <p class="about-win-copy">
                I build playful, story-driven websites and interfaces that feel alive the second you scroll. I love pairing clean layout systems with expressive GSAP choreography, custom SVG craft, and a little bit of chaos.
              </p>
              <p class="about-win-copy">
                Recently shipped @TheChubbitz while exploring interactive tools, mobile builds in React Native, and real-time AI-assisted workflows where human taste always stays in charge.
              </p>
            </div>
            <div class="about-win-panel">
              <h4>Quick snapshot</h4>
              <div class="about-win-stats">
                <div class="about-stat"><b>4+ yrs</b><span>Design &amp; UI</span></div>
                <div class="about-stat"><b>60 fps</b><span>Motion obsessed</span></div>
                <div class="about-stat"><b>GMT+0</b><span>Accra, Ghana</span></div>
                <div class="about-stat"><b>404</b><span>Zero templates</span></div>
              </div>
              <div class="about-win-tags" style="margin-top:0.25rem;">
                <span>Figma</span>
                <span>GSAP</span>
                <span>Canva</span>
                <span>Firebase</span>
                <span>Notion</span>
                <span>React Native</span>
                <span>Antigravity</span>
                <span>Blender</span>
              </div>
            </div>
          </div>

          <div class="about-win-foot">
            <a href="${assetPath("assets/Hanniel-CV.pdf")}" download="Hanniel-CV.pdf" class="about-cv-link">Download CV ↓</a>
            <span>hanniel404btw@gmail.com · github.com/hanniel404btw</span>
          </div>
        </div>
      `;
    }

    document.body.appendChild(win);
    const entry = { win, sourceEl, rafId: null, closing: false };
    openWindows.set(id, entry);
    setTaskbarOpenIndicator(id, true);

    const { dx, dy } = computeIconDeltaFromCenter(id, sourceEl);
    gsap.set(win, {
      left: "50%",
      top: "50%",
      xPercent: -50,
      yPercent: -50,
      x: dx,
      y: dy,
      scale: 0.14,
      opacity: 0.15,
    });

    gsap.to(win, {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 0.46,
      ease: "back.out(1.36)",
    });

    const bar = win.querySelector(".egg-win-bar");
    const qX = gsap.quickTo(win, "x", { duration: 0.22, ease: "power3.out" });
    const qY = gsap.quickTo(win, "y", { duration: 0.22, ease: "power3.out" });
    const qRot = gsap.quickTo(win, "rotation", { duration: 0.26, ease: "power2.out" });

    let drag = false;
    let sx = 0;
    let sy = 0;
    let ox = 0;
    let oy = 0;
    let cx = 0;
    let cy = 0;
    let lastPx = 0;

    bar.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".egg-win-close")) return;
      drag = true;
      sx = e.clientX;
      sy = e.clientY;
      lastPx = e.clientX;
      ox = Number(gsap.getProperty(win, "x")) || 0;
      oy = Number(gsap.getProperty(win, "y")) || 0;
      cx = ox;
      cy = oy;
      bar.style.cursor = "grabbing";
      try {
        bar.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    bar.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const vx = e.clientX - lastPx;
      lastPx = e.clientX;
      cx = ox + (e.clientX - sx);
      cy = oy + (e.clientY - sy);
      qX(cx);
      qY(cy);
      qRot(Math.max(-5, Math.min(5, vx * 0.25)));
    });

    function endWinDrag() {
      if (!drag) return;
      drag = false;
      bar.style.cursor = "grab";
      qRot(0);
    }

    bar.addEventListener("pointerup", endWinDrag);
    bar.addEventListener("pointercancel", endWinDrag);

    win.querySelector(".egg-win-close").addEventListener("click", () => closeEggWindow(id));

    if (id === "dvd") {
      const stage = win.querySelector("#dvd-stage");
      const logo = win.querySelector("#dvd-logo");
      const hitsEl = win.querySelector("#dvd-hits");
      const colors = ["#3B5BDB", "#12B886", "#7950F2", "#FCC419", "#E64980"];
      let x = 24;
      let y = 24;
      let vx = 1.9;
      let vy = 1.5;
      let cIdx = 0;
      let corners = 0;

      function bounceTick() {
        if (!win.isConnected || entry.closing) return;
        const maxX = Math.max(10, stage.clientWidth - logo.offsetWidth);
        const maxY = Math.max(10, stage.clientHeight - logo.offsetHeight);
        x += vx;
        y += vy;

        let hitX = false;
        let hitY = false;

        if (x <= 0 || x >= maxX) {
          vx *= -1;
          x = Math.max(0, Math.min(maxX, x));
          hitX = true;
        }
        if (y <= 0 || y >= maxY) {
          vy *= -1;
          y = Math.max(0, Math.min(maxY, y));
          hitY = true;
        }

        if (hitX || hitY) {
          cIdx = (cIdx + 1) % colors.length;
          logo.style.color = colors[cIdx];
          if (hitX && hitY) {
            corners++;
            hitsEl.textContent = `corner hits: ${corners}`;
          }
        }

        logo.style.transform = `translate(${x}px, ${y}px)`;
        entry.rafId = requestAnimationFrame(bounceTick);
      }
      entry.rafId = requestAnimationFrame(bounceTick);
    }

    if (id === "wardrobe") {
      win.querySelectorAll(".wb-swatch").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.documentElement.style.setProperty("--user-cursor-fill", btn.dataset.color);
        });
      });

      win.querySelectorAll(".wb-hat-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          window.dispatchEvent(new CustomEvent("hanniel:cursor-hat", { detail: { hat: btn.dataset.hat } }));
        });
      });
    }

    if (id === "about") {
      const face = win.querySelector("#about-win-face");
      if (face) {
        face.addEventListener("click", () => {
          gsap.fromTo(face, { scale: 0.88, rotate: -6 }, { scale: 1, rotate: 0, duration: 0.45, ease: "elastic.out(1, 0.5)" });
        });
      }
    }
  }

  // Event delegation so reordered taskbar items or swapped DOM views always work
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented) return;
    const trigger = e.target.closest("[data-egg]");
    if (!trigger) return;
    openEggWindow(trigger.dataset.egg, trigger);
  });

  window.addEventListener("hanniel:open-about", () => openEggWindow("about"));
}
