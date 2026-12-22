// Exact quentinbrivet.fr/about .now__card (Presence + Live Accra Clock + Live Ticker-Tracked Figma Status Sync)
import { assetPath } from "./paths.js";

export function renderNowCardMarkup(idPrefix) {
  return `
    <div class="now__card" id="${idPrefix}-now-card">
      <div class="now__head">
        <span class="now__who">
          <img src="${assetPath("assets/profile.png")}" alt="Hanniel" width="32" height="32" />
          <i class="now__dot" aria-hidden="true"></i>
        </span>
        <span class="now__state">
          <b data-now-state>Available</b>
          <span data-now-sub>Open for freelance &amp; collabs</span>
        </span>
        <time class="now__clock" data-now-clock>--:-- GMT</time>
      </div>
      <div class="now__body">
        <p class="now__where"><b>Based in Accra</b>, Ghana · GMT+0</p>
      </div>
    </div>
  `;
}

export function attachNowCard(cardEl) {
  if (!cardEl) return () => {};

  const stateEl = cardEl.querySelector("[data-now-state]");
  const subEl = cardEl.querySelector("[data-now-sub]");
  const clockEl = cardEl.querySelector("[data-now-clock]");

  function updateClock() {
    if (!clockEl || !cardEl.isConnected) return;
    try {
      const fmt = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Accra",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());
      clockEl.textContent = `${fmt} GMT`;
    } catch (_) {
      const d = new Date();
      clockEl.textContent = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")} GMT`;
    }
  }
  updateClock();
  const clockTimer = setInterval(updateClock, 15000);

  let busy = false;
  let stopped = false;
  let activeTl = null;
  let activeSync = null;
  let activeNodes = [];

  const DEFAULT_PAIR = ["Available", "Open for freelance & collabs"];
  const BUSY_PAIRS = [
    ["Do not disturb", "Deep in Figma & GSAP"],
    ["In a meeting", "Back in a bit"],
  ];
  let pairIdx = 0;

  function teardownOverlays() {
    if (activeTl) {
      activeTl.kill();
      activeTl = null;
    }
    if (activeSync) {
      gsap.ticker.remove(activeSync);
      activeSync = null;
    }
    activeNodes.forEach((n) => n && n.remove());
    activeNodes = [];
  }

  function isVisibleNow() {
    if (!cardEl.isConnected) return false;
    const r = cardEl.getBoundingClientRect();
    return r.width > 0 && r.bottom > 30 && r.top < window.innerHeight - 30;
  }

  function runStatusSync() {
    if (stopped || busy || !isVisibleNow() || !stateEl || !subEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    busy = true;

    const isInsideAbout = Boolean(cardEl.closest(".egg-window"));
    const layerCls = isInsideAbout ? " is-about-layer" : "";
    const nextPair = BUSY_PAIRS[pairIdx % BUSY_PAIRS.length];
    pairIdx++;

    const cursor = document.createElement("div");
    cursor.className = `clone-cursor${layerCls}`;
    cursor.style.setProperty("--cc-bg", "#0D99FF");
    cursor.innerHTML = `
      <svg viewBox="-6 -6 42 46" aria-hidden="true">
        <path d="M 4 3.5 C 4 2 5.4 1.3 6.8 2.1 L 28.5 15.2 C 30 16.1 29.8 18.4 28 19 L 17.5 22.3 C 15.6 22.9 14.3 24.1 13.4 25.9 L 8.8 34.4 C 7.9 36.1 5.4 35.8 5 33.9 L 4 5 Z" fill="#0D99FF" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" style="paint-order: stroke fill;"/>
      </svg>
      <span class="clone-cursor-pill">status</span>
    `;
    document.body.appendChild(cursor);

    const sel = document.createElement("div");
    sel.className = `live-sel-box${layerCls}`;
    sel.style.cssText = "border-color:#0d99ff;background:rgba(13,153,255,0.07);opacity:0;";
    sel.innerHTML = `<span class="live-sel-tag" style="background:#0d99ff;">Status</span><i class="ls-c tl"></i><i class="ls-c tr"></i><i class="ls-c bl"></i><i class="ls-c br"></i>`;
    document.body.appendChild(sel);

    const syncChip = document.createElement("div");
    syncChip.className = `live-action-chip ab-var${layerCls}`;
    syncChip.style.opacity = "0";
    syncChip.innerHTML = `<span class="ab-var__k">Syncing</span><span class="ab-dots"><i></i><i></i><i></i></span>`;
    document.body.appendChild(syncChip);

    activeNodes = [cursor, sel, syncChip];

    // Cursor offset relative to stateEl top-left so it tracks smoothly even during scroll
    const cOff = { dx: 70, dy: -28, scale: 0.9, alpha: 0 };

    // Live ticker keeps selection box, syncing chip, and cursor glued to stateEl on EVERY frame
    activeSync = () => {
      if (!isVisibleNow()) {
        teardownOverlays();
        busy = false;
        return;
      }
      const sr = stateEl.getBoundingClientRect();
      sel.style.transform = `translate3d(${Math.round(sr.left - 5)}px, ${Math.round(sr.top - 4)}px, 0)`;
      sel.style.width = `${Math.max(30, Math.round(sr.width + 10))}px`;
      sel.style.height = `${Math.max(18, Math.round(sr.height + 8))}px`;

      const chipX = Math.max(10, Math.min(window.innerWidth - 115, sr.right + 12));
      syncChip.style.transform = `translate3d(${Math.round(chipX)}px, ${Math.round(sr.top - 2)}px, 0)`;

      cursor.style.transform = `translate3d(${Math.round(sr.left + cOff.dx)}px, ${Math.round(sr.top + cOff.dy)}px, 0) scale(${cOff.scale})`;
      cursor.style.opacity = String(cOff.alpha);
    };
    activeSync();
    gsap.ticker.add(activeSync);

    activeTl = gsap.timeline({
      onComplete: () => {
        teardownOverlays();
        busy = false;
      },
    });

    activeTl
      .to(cOff, { dx: 18, dy: 6, scale: 1, alpha: 1, duration: 0.48, ease: "power3.out" }, 0)
      .to(cOff, { scale: 0.78, duration: 0.08, yoyo: true, repeat: 1 }, 0.5)
      .to(sel, { opacity: 1, duration: 0.16 }, 0.56)
      .to(syncChip, { opacity: 1, duration: 0.18 }, 0.62)
      .to({}, { duration: 0.95 })
      .call(() => {
        stateEl.textContent = nextPair[0];
        subEl.textContent = nextPair[1];
        cardEl.classList.add("is-busy");
      })
      .to([syncChip, sel], { opacity: 0, duration: 0.18 }, "+=0.22")
      .to(cOff, { dx: 74, dy: -26, alpha: 0, duration: 0.28, ease: "power2.in" }, "<0.04")
      .to({}, { duration: 3.1 })
      .to(cOff, { dx: 18, dy: 6, alpha: 1, scale: 1, duration: 0.36, ease: "power2.out" })
      .to([sel, syncChip], { opacity: 1, duration: 0.18 })
      .to({}, { duration: 0.9 })
      .call(() => {
        stateEl.textContent = DEFAULT_PAIR[0];
        subEl.textContent = DEFAULT_PAIR[1];
        cardEl.classList.remove("is-busy");
      })
      .to([syncChip, sel], { opacity: 0, duration: 0.16 }, "+=0.18")
      .to(cOff, { dx: 74, dy: -26, alpha: 0, duration: 0.28, ease: "power2.in" }, "<0.04");
  }

  let st = null;
  let initialTimer = null;
  if (cardEl.closest(".egg-window")) {
    initialTimer = setTimeout(runStatusSync, 1400);
  } else if (typeof ScrollTrigger !== "undefined") {
    st = ScrollTrigger.create({
      trigger: cardEl,
      scroller: document.getElementById("page-container") || window,
      start: "top 82%",
      onEnter: () => {
        clearTimeout(initialTimer);
        initialTimer = setTimeout(runStatusSync, 700);
      },
    });
  }
  const loopTimer = setInterval(runStatusSync, 9000);

  return function cleanupNowCard() {
    stopped = true;
    clearInterval(clockTimer);
    clearTimeout(initialTimer);
    clearInterval(loopTimer);
    if (st) st.kill();
    teardownOverlays();
  };
}
