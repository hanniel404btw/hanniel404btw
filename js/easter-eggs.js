// Easter Eggs & Taskbar Windows: Bouncing DVD 404 + Cursor Wardrobe + About
// Windows launch directly from their taskbar icon to the screen center and shrink back into that icon on close.
import { assetPath } from "./paths.js";
import { renderNowCardMarkup, attachNowCard } from "./now-card.js";
import { isYouTagEnabled, setYouTagEnabled } from "./cursor.js";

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
    if (entry.cleanupNow) entry.cleanupNow();
    if (entry.aboutTimer) clearTimeout(entry.aboutTimer);
    if (entry.aboutSync) gsap.ticker.remove(entry.aboutSync);
    if (entry.aboutTl) {
      entry.aboutTl.kill();
      entry.aboutTl = null;
    }
    document.querySelectorAll(".is-about-layer").forEach((el) => el.remove());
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
          <span class="egg-win-title">404.dvd</span>
          <button type="button" class="egg-win-close" aria-label="Close">✕</button>
        </div>
        <div class="dvd-stage" id="dvd-stage">
          <div class="dvd-logo" id="dvd-logo" aria-label="404 DVD logo">
            <svg class="dvd-logo-svg" viewBox="0 0 132 68" fill="currentColor" aria-hidden="true">
              <text x="66" y="39" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-style="italic" font-weight="900" font-size="44" letter-spacing="-1.5" transform="skewX(-10) translate(8, 0)">404</text>
              <ellipse cx="66" cy="53" rx="54" ry="9.5" />
              <ellipse cx="66" cy="53" rx="14" ry="3.1" fill="#111111" />
              <text x="66" y="66" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-weight="800" font-size="8.5" letter-spacing="4.2">VIDEO</text>
            </svg>
          </div>
          <div class="dvd-hits" id="dvd-hits">corner hits: 0</div>
        </div>
      `;
    } else if (id === "wardrobe") {
      const tagOn = isYouTagEnabled();
      win.innerHTML = `
        <div class="egg-win-bar">
          <span class="egg-win-title">tag settings</span>
          <button type="button" class="egg-win-close" aria-label="Close">✕</button>
        </div>
        <div class="wardrobe-body">
          <div class="wb-group">
            <span class="wb-label">multiplayer "you" tag</span>
            <div class="wb-hats">
              <button type="button" class="wb-hat-btn" id="wb-tag-on" aria-pressed="${tagOn}">on</button>
              <button type="button" class="wb-hat-btn" id="wb-tag-off" aria-pressed="${!tagOn}">off</button>
            </div>
          </div>
          <div class="wb-group">
            <span class="wb-label">your tag color</span>
            <div class="wb-swatches">
              <button type="button" class="wb-swatch" data-color="#3B5BDB" style="background:#3B5BDB;" aria-label="Cobalt blue"></button>
              <button type="button" class="wb-swatch" data-color="#12B886" style="background:#12B886;" aria-label="Mint green"></button>
              <button type="button" class="wb-swatch" data-color="#7950F2" style="background:#7950F2;" aria-label="Violet"></button>
              <button type="button" class="wb-swatch" data-color="#111111" style="background:#111111;" aria-label="Ink black"></button>
              <label class="wb-color-picker" title="Pick any custom tag color">
                <input type="color" id="wb-color-input" value="#3B5BDB" aria-label="Custom tag color picker" />
                <span>+</span>
              </label>
            </div>
          </div>
        </div>
      `;
    } else if (id === "about") {
      win.classList.add("is-about");
      win.innerHTML = `
        <div class="egg-win-bar">
          <span class="egg-win-title">about · hanniel404btw</span>
          <button type="button" class="egg-win-close" aria-label="Close">✕</button>
        </div>
        <div class="qh-about">
          <div class="qh-avatar" id="about-win-face" title="Click to boop">
            <img src="${assetPath("assets/profile.png")}" alt="Hanniel" />
          </div>
          <p class="qh-hello">
            <span class="qh-hi-txt">Hey, I'm</span>
            <span class="qh-sel-name" id="qh-sel-name">
              <i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i>
              Hanniel
            </span>
          </p>
          <h3 class="qh-title" id="qh-title">I craft playful digital experiences.</h3>
          <p class="qh-lede">
            Creative developer &amp; designer based in Accra, Ghana. Turning rough briefs into tactile, story-driven websites, brand visuals, and 60fps motion.
          </p>
          <p class="qh-at">
            <span>Currently shipping</span>
            <span class="qh-at-pill">@TheChubbitz · &amp; freelance</span>
          </p>
          <div class="now__card-wrap" id="about-now-wrap">${renderNowCardMarkup("about")}</div>
          <div class="qh-ctas">
            <a href="https://mail.google.com/mail/?view=cm&fs=1&to=hanniel404btw@gmail.com" target="_blank" rel="noopener" class="qh-btn is-light">Let's talk</a>
            <a href="${assetPath("assets/Hanniel-CV.pdf")}" download="Hanniel-CV.pdf" class="qh-btn is-blue">Download CV ↓</a>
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

    const closeBtn = win.querySelector(".egg-win-close");
    if (closeBtn) {
      closeBtn.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
      });
      closeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeEggWindow(id);
      });
    }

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
      const colorInput = win.querySelector("#wb-color-input");
      const pickerLabel = win.querySelector(".wb-color-picker");
      win.querySelectorAll(".wb-swatch").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.documentElement.style.setProperty("--user-cursor-fill", btn.dataset.color);
          if (colorInput) colorInput.value = btn.dataset.color;
          if (pickerLabel) pickerLabel.style.background = "";
        });
      });

      if (colorInput) {
        const curFill = getComputedStyle(document.documentElement).getPropertyValue("--user-cursor-fill").trim();
        if (/^#[0-9a-f]{6}$/i.test(curFill)) colorInput.value = curFill;
        colorInput.addEventListener("input", () => {
          document.documentElement.style.setProperty("--user-cursor-fill", colorInput.value);
          if (pickerLabel) pickerLabel.style.background = colorInput.value;
        });
      }

      const btnOn = win.querySelector("#wb-tag-on");
      const btnOff = win.querySelector("#wb-tag-off");
      if (btnOn && btnOff) {
        const syncBtns = (on) => {
          btnOn.setAttribute("aria-pressed", String(on));
          btnOff.setAttribute("aria-pressed", String(!on));
          btnOn.style.background = on ? "var(--mui-primary)" : "";
          btnOn.style.color = on ? "#fff" : "";
          btnOff.style.background = !on ? "var(--mui-primary)" : "";
          btnOff.style.color = !on ? "#fff" : "";
        };
        syncBtns(isYouTagEnabled());
        btnOn.addEventListener("click", () => {
          setYouTagEnabled(true);
          syncBtns(true);
        });
        btnOff.addEventListener("click", () => {
          setYouTagEnabled(false);
          syncBtns(false);
        });
      }
    }

    if (id === "about") {
      const face = win.querySelector("#about-win-face");
      if (face) {
        face.addEventListener("click", () => {
          gsap.fromTo(face, { scale: 0.88, rotate: -6 }, { scale: 1, rotate: 0, duration: 0.45, ease: "elastic.out(1, 0.5)" });
        });
      }

      // Attach exact quentinbrivet.fr .now__card live clock + Figma Syncing status agent
      const aboutNowCard = win.querySelector("#about-now-card");
      if (aboutNowCard) {
        entry.cleanupNow = attachNowCard(aboutNowCard);
      }

      // Swarm-assemble the Quentin-hero-structured About popup from scratch:
      // Every text gets a live selection box -> typed inside that box -> styled -> resized -> repositioned
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const hello = win.querySelector(".qh-hello");
      const hiTxt = win.querySelector(".qh-hi-txt");
      const selName = win.querySelector("#qh-sel-name");
      const title = win.querySelector("#qh-title");
      const lede = win.querySelector(".qh-lede");
      const atRow = win.querySelector(".qh-at");
      const atSpan = atRow ? atRow.querySelector("span:first-child") : null;
      const atPill = atRow ? atRow.querySelector(".qh-at-pill") : null;
      const nowWrap = win.querySelector("#about-now-wrap");
      const ctas = Array.from(win.querySelectorAll(".qh-btn"));

      if (!reduced && title && lede && hiTxt) {
        const FULL_HI = hiTxt.textContent.trim();
        const FULL_T = title.textContent.trim();
        const FULL_L = lede.textContent.trim();
        const FULL_AT = atSpan ? atSpan.textContent.trim() : "";

        // Start empty, raw generic font, smaller scale, and slightly off-center (to be resized + repositioned later!)
        hiTxt.textContent = "";
        title.textContent = "";
        lede.textContent = "";
        if (atSpan) atSpan.textContent = "";

        [hello, title, lede, atRow].filter(Boolean).forEach((el) => el.classList.add("is-about-raw"));
        gsap.set(hello, { opacity: 1, x: -34, y: -12, scale: 0.84 });
        if (selName) gsap.set(selName, { opacity: 0, scale: 0.7 });
        gsap.set(title, { opacity: 1, x: 38, y: -10, scale: 0.72 });
        gsap.set(lede, { opacity: 1, x: -32, y: 14, scale: 0.82 });
        if (atRow) gsap.set(atRow, { opacity: 1, x: 30, y: 12, scale: 0.84 });
        if (atPill) gsap.set(atPill, { opacity: 0, scale: 0.75 });
        if (nowWrap) gsap.set(nowWrap, { opacity: 0, y: 18, scale: 0.9 });
        gsap.set(ctas, { opacity: 0, y: 14, scale: 0.85 });
        if (face) gsap.set(face, { opacity: 0, x: -28, y: -12, scale: 0.6, borderRadius: 4 });

        const makeAboutClone = (label, color) => {
          const el = document.createElement("div");
          el.className = "clone-cursor is-about-layer";
          el.style.setProperty("--cc-bg", color);
          el.innerHTML = `
            <svg viewBox="-6 -6 42 46" aria-hidden="true">
              <path d="M 4 3.5 C 4 2 5.4 1.3 6.8 2.1 L 28.5 15.2 C 30 16.1 29.8 18.4 28 19 L 17.5 22.3 C 15.6 22.9 14.3 24.1 13.4 25.9 L 8.8 34.4 C 7.9 36.1 5.4 35.8 5 33.9 L 4 5 Z" fill="${color}" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" style="paint-order: stroke fill;"/>
            </svg>
            <span class="clone-cursor-pill">${label}</span>
          `;
          document.body.appendChild(el);
          return el;
        };

        const makeAboutBox = (target, tag, cls = "") => {
          const b = document.createElement("div");
          b.className = `live-sel-box is-about-layer${cls ? " " + cls : ""}`;
          b.innerHTML = `<span class="live-sel-tag">${tag}</span><i class="ls-c tl"></i><i class="ls-c tr"></i><i class="ls-c bl"></i><i class="ls-c br"></i>`;
          document.body.appendChild(b);
          const place = () => {
            if (!target || !target.isConnected) return;
            const r = target.getBoundingClientRect();
            b.style.transform = `translate3d(${Math.round(r.left - 5)}px, ${Math.round(r.top - 5)}px, 0)`;
            b.style.width = `${Math.max(28, Math.round(r.width + 10))}px`;
            b.style.height = `${Math.max(20, Math.round(r.height + 10))}px`;
          };
          place();
          return { el: b, place };
        };

        const makeAboutChip = (target, text) => {
          const ch = document.createElement("div");
          ch.className = "live-action-chip is-about-layer";
          ch.textContent = text;
          document.body.appendChild(ch);
          const place = () => {
            if (!target || !target.isConnected) return;
            const r = target.getBoundingClientRect();
            const cx = Math.max(12, Math.min(window.innerWidth - 150, r.left + r.width * 0.5 - 45));
            const cy = Math.min(window.innerHeight - 44, r.bottom + 8);
            gsap.set(ch, { x: cx, y: cy });
          };
          place();
          gsap.fromTo(ch, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(1.6)" });
          return {
            el: ch,
            place,
            setText(t) { ch.textContent = t; },
            close() { gsap.to(ch, { opacity: 0, scale: 0.9, duration: 0.18, onComplete: () => ch.remove() }); },
          };
        };

        entry.aboutTimer = setTimeout(() => {
          if (!win.isConnected || entry.closing) return;
          const wr = win.getBoundingClientRect();
          const c1 = makeAboutClone("about · 1", "#3B5BDB");
          const c2 = makeAboutClone("about · 2", "#7950F2");
          const c3 = makeAboutClone("about · 3", "#12B886");
          const activeBoxes = new Set();
          const activeChips = new Set();

          const syncAll = () => {
            activeBoxes.forEach((b) => b.place());
            activeChips.forEach((ch) => ch.place());
          };
          entry.aboutSync = syncAll;
          gsap.ticker.add(syncAll);
          gsap.set([c1, c2, c3], { x: wr.left + wr.width * 0.5, y: wr.top + wr.height * 0.5, opacity: 0 });

          // Helper: Select Box -> Type inside box -> Style -> Resize -> Reposition
          function addTextLifecycle(tl, cursor, wrapperEl, textTargetEl, fullStr, tagName, themeCls, styleLabel, tStart, typeDur) {
            let box = null;
            let chip = null;
            const st = { n: 0 };

            // 1. Move to text & open selection box
            tl.to(cursor, {
              x: () => wrapperEl.getBoundingClientRect().left + 16,
              y: () => wrapperEl.getBoundingClientRect().top + 14,
              duration: 0.48,
              ease: "power3.out",
            }, tStart)
              .to(cursor, { scale: 0.8, duration: 0.08, yoyo: true, repeat: 1 }, tStart + 0.46)
              .call(() => {
                box = makeAboutBox(wrapperEl, tagName, themeCls);
                activeBoxes.add(box);
                textTargetEl.classList.add("cta-caret");
              }, null, tStart + 0.52)
              // 2. Type inside the selection box
              .to(st, {
                n: fullStr.length,
                duration: typeDur,
                ease: "none",
                onUpdate: () => {
                  textTargetEl.textContent = fullStr.slice(0, Math.round(st.n));
                  const r = textTargetEl.getBoundingClientRect();
                  gsap.set(cursor, { x: Math.min(window.innerWidth - 40, r.right + 8), y: r.top + r.height * 0.5 });
                },
              }, tStart + 0.58)
              .call(() => {
                textTargetEl.classList.remove("cta-caret");
              }, null, tStart + 0.6 + typeDur);

            // 3. Style (flip off raw generic font -> real brand font & weight)
            const tStyle = tStart + 0.72 + typeDur;
            tl.call(() => {
              chip = makeAboutChip(wrapperEl, styleLabel);
              activeChips.add(chip);
            }, null, tStyle)
              .to(cursor, { scale: 0.8, duration: 0.08, yoyo: true, repeat: 1 }, tStyle + 0.08)
              .call(() => {
                wrapperEl.classList.remove("is-about-raw");
              }, null, tStyle + 0.28)
              // 4. Resize from bottom-right corner handle
              .to(cursor, {
                x: () => wrapperEl.getBoundingClientRect().right,
                y: () => wrapperEl.getBoundingClientRect().bottom,
                duration: 0.36,
                ease: "power2.inOut",
              }, tStyle + 0.42)
              .call(() => {
                if (chip) chip.setText("Resize → 100%");
              }, null, tStyle + 0.78)
              .to(cursor, { scale: 0.78, duration: 0.08 }, tStyle + 0.78)
              .to(wrapperEl, {
                scale: 1,
                duration: 0.55,
                ease: "back.out(1.45)",
                onUpdate: () => {
                  const r = wrapperEl.getBoundingClientRect();
                  gsap.set(cursor, { x: r.right, y: r.bottom });
                },
              }, tStyle + 0.84)
              .to(cursor, { scale: 1, duration: 0.08 }, tStyle + 1.4)
              // 5. Reposition by dragging to final centered x:0, y:0
              .to(cursor, {
                x: () => wrapperEl.getBoundingClientRect().left + wrapperEl.getBoundingClientRect().width * 0.5,
                y: () => wrapperEl.getBoundingClientRect().top + wrapperEl.getBoundingClientRect().height * 0.5,
                duration: 0.32,
                ease: "power2.inOut",
              }, tStyle + 1.48)
              .call(() => {
                if (chip) chip.setText("Align → Center");
              }, null, tStyle + 1.8)
              .to(cursor, { scale: 0.78, duration: 0.08 }, tStyle + 1.8)
              .to(wrapperEl, {
                x: 0,
                y: 0,
                duration: 0.58,
                ease: "power3.inOut",
                onUpdate: () => {
                  const r = wrapperEl.getBoundingClientRect();
                  gsap.set(cursor, { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 });
                },
              }, tStyle + 1.86)
              .to(cursor, { scale: 1, duration: 0.1 }, tStyle + 2.46)
              .call(() => {
                if (chip) {
                  activeChips.delete(chip);
                  chip.close();
                }
                if (box) {
                  activeBoxes.delete(box);
                  box.el.remove();
                }
              }, null, tStyle + 2.58);
          }

          let faceBox = null;

          const abtTl = gsap.timeline({
            onComplete: () => {
              gsap.ticker.remove(syncAll);
              activeBoxes.forEach((b) => b.el.remove());
              activeBoxes.clear();
              activeChips.forEach((ch) => ch.el.remove());
              activeChips.clear();
              [hello, title, lede, atRow].filter(Boolean).forEach((el) => {
                el.classList.remove("is-about-raw");
                gsap.set(el, { clearProps: "transform" });
              });
              [c1, c2, c3].forEach((c) => c.remove());
            },
          });
          entry.aboutTl = abtTl;

          abtTl.to([c1, c2, c3], { opacity: 1, duration: 0.25, stagger: 0.08 }, 0);

          // C1: Greeting text full lifecycle (select -> type -> style -> resize -> reposition), then avatar
          addTextLifecycle(abtTl, c1, hello, hiTxt, FULL_HI, "Text · Greeting", "", "Font → UI Medium", 0.1, 0.75);
          if (selName) {
            abtTl.to(selName, { opacity: 1, scale: 1, duration: 0.42, ease: "back.out(1.8)" }, 1.25);
          }
          if (face) {
            abtTl
              .to(c1, {
                x: () => face.getBoundingClientRect().left + 32,
                y: () => face.getBoundingClientRect().top + 32,
                duration: 0.45,
                ease: "power2.inOut",
              }, 3.65)
              .call(() => {
                faceBox = makeAboutBox(face, "Radius · 0 → 22px");
                activeBoxes.add(faceBox);
              }, null, 4.1)
              .to(face, { opacity: 1, scale: 1, x: 0, y: 0, borderRadius: 22, duration: 0.85, ease: "back.out(1.5)" }, 4.14)
              .call(() => {
                if (faceBox) {
                  activeBoxes.delete(faceBox);
                  faceBox.el.remove();
                }
              }, null, 5.1);
          }

          // C2: Main Headline full lifecycle (select -> type -> style -> resize -> reposition)
          addTextLifecycle(abtTl, c2, title, title, FULL_T, "Text · Headline", "is-violet", "Font → Fredoka Bold", 0.25, 1.85);

          // C3: Bio Lede full lifecycle, then Status row + Now card + CTAs
          addTextLifecycle(abtTl, c3, lede, lede, FULL_L, "Text · Bio", "is-teal", "Style → Body Clean", 0.45, 2.45);
          if (atRow && atSpan) {
            addTextLifecycle(abtTl, c2, atRow, atSpan, FULL_AT, "Text · Shipping", "is-pink", "Style → Meta", 4.85, 0.95);
            if (atPill) abtTl.to(atPill, { opacity: 1, scale: 1, duration: 0.42, ease: "back.out(1.8)" }, 6.15);
          }

          if (nowWrap) {
            abtTl.to(nowWrap, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.4)" }, 5.6);
          }
          abtTl.to(ctas, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.16, ease: "back.out(1.6)" }, 6.1);

          // Converge clones cleanly at the end
          abtTl.to([c1, c2, c3], {
            x: wr.left + wr.width * 0.5,
            y: wr.top + wr.height * 0.5,
            opacity: 0,
            scale: 0.6,
            duration: 0.45,
            stagger: 0.05,
            ease: "power3.in",
          }, 8.6);
        }, 480);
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
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openWindows.size > 0) {
      const lastId = Array.from(openWindows.keys()).pop();
      if (lastId) closeEggWindow(lastId);
    }
  });
}
