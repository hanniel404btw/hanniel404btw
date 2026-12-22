// Exact quentinbrivet.fr/about .now__card (Presence + Live Accra Clock + Figma "Syncing •••" Status Agent)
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
  let activeNodes = [];
  let activeTl = null;
  let stopped = false;

  const DEFAULT_PAIR = ["Available", "Open for freelance & collabs"];
  const BUSY_PAIRS = [
    ["Do not disturb", "Deep in Figma & GSAP"],
    ["In a meeting", "Back in a bit"],
  ];
  let pairIdx = 0;

  function clearTempNodes() {
    if (activeTl) {
      activeTl.kill();
      activeTl = null;
    }
    activeNodes.forEach((n) => n && n.remove());
    activeNodes = [];
  }

  function isInViewport() {
    if (!cardEl.isConnected) return false;
    const r = cardEl.getBoundingClientRect();
    return r.width > 0 && r.bottom > 40 && r.top < window.innerHeight - 40;
  }

  function runStatusSync() {
    if (stopped || busy || !isInViewport() || !stateEl || !subEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    busy = true;

    const r = stateEl.getBoundingClientRect();
    const nextPair = BUSY_PAIRS[pairIdx % BUSY_PAIRS.length];
    pairIdx++;

    const isInsideAbout = Boolean(cardEl.closest(".egg-window"));
    const layerCls = isInsideAbout ? " is-about-layer" : "";

    // Cloned Hanniel cursor
    const cursor = document.createElement("div");
    cursor.className = `clone-cursor${layerCls}`;
    cursor.style.setProperty("--cc-bg", "#3B5BDB");
    cursor.innerHTML = `
      <svg viewBox="-6 -6 42 46" aria-hidden="true">
        <path d="M 4 3.5 C 4 2 5.4 1.3 6.8 2.1 L 28.5 15.2 C 30 16.1 29.8 18.4 28 19 L 17.5 22.3 C 15.6 22.9 14.3 24.1 13.4 25.9 L 8.8 34.4 C 7.9 36.1 5.4 35.8 5 33.9 L 4 5 Z" fill="#3B5BDB" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" style="paint-order: stroke fill;"/>
      </svg>
      <span class="clone-cursor-pill">status</span>
    `;
    document.body.appendChild(cursor);

    const sel = document.createElement("div");
    sel.className = `live-sel-box${layerCls}`;
    sel.style.opacity = "0";
    sel.innerHTML = `<span class="live-sel-tag">Status</span><i class="ls-c tl"></i><i class="ls-c tr"></i><i class="ls-c bl"></i><i class="ls-c br"></i>`;
    document.body.appendChild(sel);

    const syncChip = document.createElement("div");
    syncChip.className = `live-action-chip ab-var${layerCls}`;
    syncChip.style.opacity = "0";
    syncChip.innerHTML = `<span class="ab-var__k">Syncing</span><span class="ab-dots"><i></i><i></i><i></i></span>`;
    document.body.appendChild(syncChip);

    activeNodes = [cursor, sel, syncChip];

    const placeOverlays = () => {
      if (!stateEl.isConnected) return;
      const sr = stateEl.getBoundingClientRect();
      sel.style.transform = `translate3d(${Math.round(sr.left - 4)}px, ${Math.round(sr.top - 4)}px, 0)`;
      sel.style.width = `${Math.max(24, Math.round(sr.width + 8))}px`;
      sel.style.height = `${Math.max(16, Math.round(sr.height + 8))}px`;
      const cx = Math.min(window.innerWidth - 115, sr.right + 12);
      syncChip.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(sr.top - 2)}px, 0)`;
    };
    placeOverlays();

    gsap.set(cursor, { x: r.left + 80, y: r.top - 36, opacity: 0, scale: 0.9 });

    activeTl = gsap.timeline({
      onComplete: () => {
        clearTempNodes();
        busy = false;
      },
    });

    activeTl
      .to(cursor, { opacity: 1, duration: 0.25 }, 0)
      .to(cursor, { x: r.left + 18, y: r.top + 8, duration: 0.52, ease: "power3.out" }, 0.05)
      .to(cursor, { scale: 0.78, duration: 0.08, yoyo: true, repeat: 1 }, 0.58)
      .call(placeOverlays, null, 0.64)
      .to(sel, { opacity: 1, duration: 0.16 }, 0.66)
      .to(syncChip, { opacity: 1, duration: 0.2 }, 0.72)
      .to({}, { duration: 0.95 })
      .call(() => {
        stateEl.textContent = nextPair[0];
        subEl.textContent = nextPair[1];
        cardEl.classList.add("is-busy");
        placeOverlays();
      })
      .to(syncChip, { opacity: 0, duration: 0.18 })
      .to({}, { duration: 3.2 })
      .call(placeOverlays)
      .to(syncChip, { opacity: 1, duration: 0.2 })
      .to({}, { duration: 0.95 })
      .call(() => {
        stateEl.textContent = DEFAULT_PAIR[0];
        subEl.textContent = DEFAULT_PAIR[1];
        cardEl.classList.remove("is-busy");
        placeOverlays();
      })
      .to([syncChip, sel], { opacity: 0, duration: 0.2 })
      .to(cursor, { x: r.left + 70, y: r.top - 30, opacity: 0, duration: 0.35, ease: "power2.in" });
  }

  const firstTimer = setTimeout(runStatusSync, 2800);
  const loopTimer = setInterval(runStatusSync, 11500);

  return function cleanupNowCard() {
    stopped = true;
    clearInterval(clockTimer);
    clearTimeout(firstTimer);
    clearInterval(loopTimer);
    clearTempNodes();
  };
}
