// Tailless Theme-Aware Story Cursor + Pointing Hand + Live DOM Element Targeting + 15s/5s Timers + Avoidance
import { assetPath } from "./paths.js";

if (typeof ScrollTrigger !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function initStoryCursor(options = {}) {
  // Avatar guide is desktop-only; never let it stick over text on touch screens
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const isSubpage = Boolean(options && options.subpage);
  const scroller = document.getElementById("page-container");
  const scrollPrompt = document.getElementById("hero-scroll-continue");

  let pointer = document.getElementById("story-pointer");
  let follower = document.getElementById("story-follower");

  if (!pointer) {
    pointer = document.createElement("div");
    pointer.id = "story-pointer";
    pointer.className = "story-pointer";
    pointer.innerHTML = `
      <svg class="tailless-arrow" id="pointer-arrow" viewBox="-6 -6 42 46" aria-hidden="true">
        <path
          d="M 4 3.5 C 4 2 5.4 1.3 6.8 2.1 L 28.5 15.2 C 30 16.1 29.8 18.4 28 19 L 17.5 22.3 C 15.6 22.9 14.3 24.1 13.4 25.9 L 8.8 34.4 C 7.9 36.1 5.4 35.8 5 33.9 L 4 5 Z"
          fill="var(--avatar-cursor-fill)"
          stroke="var(--avatar-cursor-stroke)"
          stroke-width="6"
          stroke-linejoin="round"
          stroke-linecap="round"
          style="paint-order: stroke fill;"
        />
      </svg>
      <svg class="pointer-hand" id="pointer-hand" viewBox="0 0 36 36" aria-hidden="true">
        <path
          d="M12 20V9a2.2 2.2 0 0 1 4.4 0v7.5m0-9.5a2.2 2.2 0 0 1 4.4 0v9.5m0-7.5a2.2 2.2 0 0 1 4.4 0v8m0-4.5a2.1 2.1 0 0 1 4.2 0v7.2c0 6.2-4.6 10.3-10.6 10.3-4.7 0-7.8-2.6-9.5-6.6l-2.1-4.8a2.1 2.1 0 0 1 3.7-2l1.1 1.9"
          fill="var(--avatar-cursor-fill)"
          stroke="var(--avatar-cursor-stroke)"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <svg class="pointer-point" id="pointer-point" viewBox="0 0 36 36" aria-hidden="true">
        <path
          d="M14 16V6.5a2.2 2.2 0 0 1 4.4 0V15m0-2a2.1 2.1 0 0 1 4.2 0v3.5m0-1.5a2.1 2.1 0 0 1 4.2 0v4.2m0-2a2 2 0 0 1 4 0v5.5c0 5.6-4 9.3-9.5 9.3-4.3 0-7.3-2.3-9-5.8l-2-4.3a2.1 2.1 0 0 1 3.7-1.9l1.1 1.8"
          fill="var(--avatar-cursor-fill)"
          stroke="var(--avatar-cursor-stroke)"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    `;
    document.body.appendChild(pointer);
  }

  if (!follower) {
    follower = document.createElement("div");
    follower.id = "story-follower";
    follower.className = "story-follower";
    follower.innerHTML = `
      <div class="story-pfp" id="story-pfp">
        <img src="${assetPath("assets/profile.png")}" alt="Hanniel" onerror="this.style.display='none'" />
      </div>
      <div class="story-bubble-stack" id="story-bubble-stack"></div>
    `;
    document.body.appendChild(follower);
  }

  const arrowSvg = document.getElementById("pointer-arrow");
  const handSvg = document.getElementById("pointer-hand");
  const pointSvg = document.getElementById("pointer-point");
  const bubbleStack = document.getElementById("story-bubble-stack");

  function setPointerMode(mode) {
    if (arrowSvg) arrowSvg.style.display = mode === "arrow" ? "block" : "none";
    if (handSvg) handSvg.style.display = mode === "wave" ? "block" : "none";
    if (pointSvg) pointSvg.style.display = mode === "point" ? "block" : "none";
  }

  const state = {
    ax: -140,
    ay: window.innerHeight * 0.5,
    driftX: 0,
    driftY: 0,
    scale: 1.35,
    idleAmp: 0,
  };

  let curX = state.ax;
  let curY = state.ay;
  let followX = curX + 34;
  let followY = curY + 24;
  let t0 = performance.now();
  let driftTimer = null;
  let flinchMode = null;
  let flinchCooldown = 0;
  let fleeCooldown = 0;
  let lastSpokenTime = 0;
  let userMouseX = -999;
  let userMouseY = -999;
  let introPlayed = false;
  let hasLeftHero = false;
  let activeSectionStop = null;
  let interruptCount = 0;
  let menuOpen = false;

  // 1 Minute 3 Seconds Nap
  const NAP_TIMEOUT_MS = 63 * 1000;
  let napTimer = null;
  let napInterval = null;
  let isNapping = false;

  function spawnNapZ() {
    const z = document.createElement("span");
    z.className = "nap-z";
    z.textContent = Math.random() > 0.4 ? "z" : "Z";
    z.style.fontSize = `${14 + Math.random() * 10}px`;
    document.body.appendChild(z);

    gsap.fromTo(
      z,
      { x: curX + 10, y: curY - 12, opacity: 0.9, scale: 0.7 },
      {
        x: curX + 28 + (Math.random() - 0.5) * 24,
        y: curY - 68 - Math.random() * 20,
        opacity: 0,
        scale: 1.25,
        duration: 2.1,
        ease: "power1.out",
        onComplete: () => z.remove(),
      }
    );
  }

  function startNap() {
    if (isNapping || !introPlayed) return;
    isNapping = true;
    state.idleAmp = 0.08;
    say("I'm gonna take a nap", false, true);
    gsap.to([pointer, follower], { opacity: 0.72, duration: 0.8 });
    spawnNapZ();
    napInterval = setInterval(spawnNapZ, 1100);
  }

  function wakeUp() {
    clearTimeout(napTimer);
    if (isNapping) {
      isNapping = false;
      clearInterval(napInterval);
      gsap.to([pointer, follower], { opacity: 1, duration: 0.35 });
    }
    napTimer = setTimeout(startNap, NAP_TIMEOUT_MS);
  }

  function scheduleRandomDrift() {
    clearTimeout(driftTimer);
    const delay = 6500 + Math.random() * 8000;
    driftTimer = setTimeout(() => {
      if (state.idleAmp > 0.2 && !flinchMode && !isNapping && !menuOpen) {
        const rangeX = Math.min(180, window.innerWidth * 0.22);
        const rangeY = Math.min(110, window.innerHeight * 0.14);
        gsap.to(state, {
          driftX: (Math.random() - 0.5) * 2 * rangeX * state.idleAmp,
          driftY: (Math.random() - 0.5) * 2 * rangeY * state.idleAmp,
          duration: 1.8 + Math.random() * 1.1,
          ease: "power2.inOut",
        });
      }
      scheduleRandomDrift();
    }, delay);
  }
  scheduleRandomDrift();

  let cachedStopSelector = null;
  let cachedTargetEl = null;
  let cachedLiveCoords = { x: window.innerWidth * 0.42, y: window.innerHeight * 0.46 };
  let lastRectTime = 0;

  function getLiveTargetCoords(stop, now) {
    if (stop && stop.targetSelector) {
      if (now - lastRectTime < 180 && cachedStopSelector === stop.targetSelector) {
        return cachedLiveCoords;
      }
      lastRectTime = now;
      if (cachedStopSelector !== stop.targetSelector || !cachedTargetEl || !cachedTargetEl.isConnected) {
        cachedStopSelector = stop.targetSelector;
        cachedTargetEl = document.querySelector(stop.targetSelector);
      }
      if (cachedTargetEl) {
        const rect = cachedTargetEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          cachedLiveCoords = {
            x: Math.max(28, Math.min(window.innerWidth - (window.innerWidth < 820 ? 96 : 140), rect.left + rect.width * 0.52)),
            y: Math.max(72, Math.min(window.innerHeight - (window.innerWidth < 820 ? 110 : 130), rect.top + rect.height * 0.62)),
          };
          return cachedLiveCoords;
        }
      }
    }
    cachedLiveCoords = {
      x: window.innerWidth * (stop && stop.xPct ? stop.xPct() : 0.42),
      y: window.innerHeight * (stop && stop.yPct ? stop.yPct : 0.46),
    };
    return cachedLiveCoords;
  }

  function tick(now) {
    const t = (now - t0) * 0.001;
    const microX = (Math.sin(t * 0.75) * 10 + Math.sin(t * 1.7 + 1.1) * 3.5) * state.idleAmp;
    const microY = (Math.cos(t * 0.6) * 8 + Math.sin(t * 1.4 + 0.5) * 3) * state.idleAmp;

    // Live-track DOM target when a section is active & not mid-flinch
    if (introPlayed && !flinchMode && !menuOpen && activeSectionStop) {
      const live = getLiveTargetCoords(activeSectionStop, now);
      state.ax += (live.x - state.ax) * 0.14;
      state.ay += (live.y - state.ay) * 0.14;
    }

    if (flinchMode === "follow" && userMouseX > 0) {
      state.ax += (userMouseX + 38 - state.ax) * 0.08;
      state.ay += (userMouseY + 30 - state.ay) * 0.08;
    }

    // Gentle active avoidance so the user has freedom of movement
    let avoidX = 0;
    let avoidY = 0;
    if (introPlayed && !flinchMode && userMouseX > 0) {
      const dx = curX - userMouseX;
      const dy = curY - userMouseY;
      const d = Math.hypot(dx, dy);
      if (d > 1 && d < 120) {
        const push = ((120 - d) / 120) * 30;
        avoidX = (dx / d) * push;
        avoidY = (dy / d) * push;
      }
    }

    const targetX = state.ax + state.driftX + microX + avoidX;
    const targetY = state.ay + state.driftY + microY + avoidY;

    curX += (targetX - curX) * 0.12;
    curY += (targetY - curY) * 0.12;

    const edgePad = window.innerWidth < 820 ? 72 : 110;
    const pfpTargetX = Math.max(12, Math.min(window.innerWidth - edgePad, curX + 28 * state.scale));
    const pfpTargetY = Math.max(56, Math.min(window.innerHeight - (window.innerWidth < 820 ? 78 : 90), curY + 24 * state.scale + Math.sin(t * 2) * 2 * state.idleAmp));
    followX += (pfpTargetX - followX) * 0.09;
    followY += (pfpTargetY - followY) * 0.09;

    gsap.set(pointer, { x: curX, y: curY, scale: state.scale });
    gsap.set(follower, { x: followX, y: followY, scale: state.scale });

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function moveToTarget(stop) {
    gsap.to(state, {
      driftX: 0,
      driftY: 0,
      scale: stop.scale ? stop.scale() : 1,
      idleAmp: stop.idle ?? 0.3,
      duration: 0.55,
      ease: "power2.out",
      overwrite: "auto",
    });
  }

  let currentBubble = null;
  let typingTimer = null;
  let collapseTimer = null;
  let lastQueuedText = "";

  function collapseCurrentBubble() {
    if (!currentBubble) return;
    const toRemove = currentBubble;
    currentBubble = null;
    lastQueuedText = "";
    const smiley = toRemove.querySelector(".doodle-smiley");
    if (smiley && smiley.style.display !== "none") {
      gsap.to(smiley, { scale: 0, opacity: 0, duration: 0.2, ease: "back.in(2)" });
    }
    gsap.to(toRemove, {
      opacity: 0,
      y: -14,
      scale: 0.9,
      duration: 0.35,
      ease: "power2.in",
      onComplete: () => toRemove.remove(),
    });
  }

  function getBubbleCols(plainText) {
    const mobile = window.innerWidth < 820;
    const len = plainText.length;
    if (!mobile) {
      if (len <= 18) return len;
      if (len <= 36) return Math.min(28, len);
      return 30;
    }
    if (len <= 12) return len;
    if (len <= 22) return Math.min(16, len);
    if (len <= 40) return 14;
    return 12;
  }

  function renderBubbleHtml(text) {
    const segments = text.split(/(\*\*[^*]+\*\*)/g);
    return segments
      .map((seg) => {
        const isBold = seg.startsWith("**") && seg.endsWith("**");
        const clean = isBold ? seg.slice(2, -2) : seg;
        return clean
          .split(/(\s+)/)
          .map((token) => {
            if (/^\s+$/.test(token)) {
              return token
                .split("")
                .map((c) => `<span class="sb-ch">${c === " " ? "&nbsp;" : c}</span>`)
                .join("");
            }
            const chars = token
              .split("")
              .map((c) => `<span class="sb-ch${isBold ? " is-bold" : ""}">${c}</span>`)
              .join("");
            return `<span class="sb-word">${chars}</span>`;
          })
          .join("");
      })
      .join("");
  }

  function say(text, showSmiley = false, bypassCooldown = false) {
    if (!bubbleStack) return false;
    const now = performance.now();
    if (!bypassCooldown && now - lastSpokenTime < 15000) {
      return false;
    }
    if (lastQueuedText === text && currentBubble) return false;
    lastQueuedText = text;
    lastSpokenTime = now;

    clearTimeout(typingTimer);
    clearTimeout(collapseTimer);

    if (currentBubble) {
      const oldBubble = currentBubble;
      oldBubble.classList.add("is-ghost");
      gsap.to(oldBubble, {
        y: -48,
        opacity: 0,
        scale: 0.9,
        duration: 0.45,
        ease: "power2.out",
        onComplete: () => oldBubble.remove(),
      });
    }

    const plain = text.replace(/\*\*/g, "");
    const cols = getBubbleCols(plain);
    const isShort = plain.length <= (window.innerWidth < 820 ? 14 : 20);

    const newBubble = document.createElement("div");
    newBubble.className = `story-bubble${isShort ? " is-short" : ""}`;
    newBubble.style.setProperty("--bubble-cols", String(cols));
    newBubble.innerHTML = `
      <span class="story-typing-dots is-active" aria-hidden="true">
        <span></span><span></span><span></span>
      </span>
      <span class="story-bubble-text" style="display:none;"></span>
      <img class="doodle-smiley" src="${assetPath("assets/Slightly Smiling Face.gif")}" style="display:none;" alt="" />
    `;
    bubbleStack.appendChild(newBubble);
    currentBubble = newBubble;

    gsap.fromTo(
      newBubble,
      { x: -26, opacity: 0, scale: 0.88 },
      { x: 0, opacity: 1, scale: 1, duration: 0.42, ease: "back.out(1.6)" }
    );

    const dots = newBubble.querySelector(".story-typing-dots");
    const txtEl = newBubble.querySelector(".story-bubble-text");
    const smileyEl = newBubble.querySelector(".doodle-smiley");

    typingTimer = setTimeout(() => {
      if (!newBubble.isConnected) return;
      dots.classList.remove("is-active");
      txtEl.style.display = "block";
      if (smileyEl) {
        if (showSmiley) {
          smileyEl.style.display = "block";
          gsap.fromTo(
            smileyEl,
            { scale: 0, rotate: -18, opacity: 0 },
            { scale: 1, rotate: 0, opacity: 1, duration: 0.45, ease: "back.out(2.4)" }
          );
        } else {
          smileyEl.style.display = "none";
        }
      }

      txtEl.innerHTML = renderBubbleHtml(text);

      const chars = txtEl.querySelectorAll(".sb-ch");
      gsap.fromTo(
        chars,
        { opacity: 0, y: 6, filter: "blur(3px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.28, stagger: 0.014, ease: "power2.out" }
      );

      collapseTimer = setTimeout(() => {
        if (currentBubble === newBubble) collapseCurrentBubble();
      }, 5000);
    }, 1050);

    return true;
  }

  function triggerFlinch() {
    const now = performance.now();
    if (flinchMode || now < flinchCooldown || !introPlayed) return;
    flinchCooldown = now + 4200;
    wakeUp();

    gsap.fromTo(pointer, { rotation: -10 }, { rotation: 0, duration: 0.32, ease: "elastic.out(1, 0.5)" });

    // Pure movement reactions only (no collision speech bubbles): follow, move far away, or move slightly away
    let choice = Math.floor(Math.random() * 3);
    if (choice === 1 && now < fleeCooldown) choice = 2;

    if (choice === 0) {
      flinchMode = "follow";
      state.driftX = 0;
      state.driftY = 0;
      setTimeout(() => {
        flinchMode = null;
      }, 2800);
    } else if (choice === 1) {
      flinchMode = "flee";
      fleeCooldown = now + 10000;
      const farX = curX < window.innerWidth * 0.5 ? window.innerWidth * 0.78 : window.innerWidth * 0.16;
      const farY = curY < window.innerHeight * 0.5 ? window.innerHeight * 0.72 : window.innerHeight * 0.22;
      gsap.to(state, { ax: farX, ay: farY, driftX: 0, driftY: 0, duration: 0.55, ease: "power3.out" });
      setTimeout(() => {
        flinchMode = null;
      }, 2200);
    } else {
      flinchMode = "sidestep";
      const angle = Math.atan2(curY - userMouseY, curX - userMouseX);
      const nx = Math.max(40, Math.min(window.innerWidth - 160, curX + Math.cos(angle) * 115));
      const ny = Math.max(70, Math.min(window.innerHeight - 100, curY + Math.sin(angle) * 115));
      gsap.to(state, { ax: nx, ay: ny, driftX: 0, driftY: 0, duration: 0.45, ease: "power2.out" });
      setTimeout(() => {
        flinchMode = null;
      }, 1400);
    }
  }

  window.addEventListener("mousemove", (e) => {
    userMouseX = e.clientX;
    userMouseY = e.clientY;
    const dist = Math.hypot(e.clientX - curX, e.clientY - curY);
    if (dist < 100 && state.idleAmp > 0) {
      triggerFlinch();
    }
  });

  window.addEventListener("hanniel:menu-state", (e) => {
    menuOpen = Boolean(e.detail && e.detail.open);
    if (!introPlayed) return;
    wakeUp();
    if (menuOpen) {
      setPointerMode("arrow");
      moveToTarget({ xPct: () => 0.46, yPct: 0.22, scale: () => 0.95, idle: 0.45 });
      say("pick a room, or drop back down", false, true);
    } else if (activeSectionStop) {
      setPointerMode(activeSectionStop.pointer || "arrow");
      moveToTarget(activeSectionStop);
      say(activeSectionStop.text, activeSectionStop.smiley, true);
    }
  });

  gsap.set([pointer, follower], { opacity: 0 });

  let introLockActive = false;

  function blockIntroScroll(e) {
    if (!introLockActive) return;
    if (e.type === "keydown" && !["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Space", " "].includes(e.key)) return;
    e.preventDefault();
    if (scroller) scroller.scrollTop = 0;
  }

  function playHeroIntro() {
    if (introPlayed) return;
    introPlayed = true;
    wakeUp();
    introLockActive = true;
    document.body.classList.add("is-hero-intro-locking");
    if (scroller) scroller.scrollTop = 0;
    if (window.hannielLenis) window.hannielLenis.stop();
    window.addEventListener("wheel", blockIntroScroll, { passive: false });
    window.addEventListener("touchmove", blockIntroScroll, { passive: false });
    window.addEventListener("keydown", blockIntroScroll, { passive: false });

    const isMobile = window.innerWidth < 720;
    const cx = window.innerWidth * (isMobile ? 0.28 : 0.42);
    const cy = window.innerHeight * 0.48;
    const heroScale = isMobile ? 1.0 : 1.18;

    state.ax = -140;
    state.ay = cy;
    curX = -140;
    curY = cy;
    followX = -110;
    followY = cy + 24;

    const intro = gsap.timeline();
    intro
      .set([pointer, follower], { opacity: 1 })
      .to(state, {
        ax: cx,
        ay: cy,
        scale: heroScale,
        duration: 1.25,
        ease: "power3.out",
      })
      .call(() => {
        setPointerMode("wave");
        gsap.fromTo(
          handSvg,
          { rotation: -22 },
          { rotation: 24, duration: 0.14, yoyo: true, repeat: 8, ease: "sine.inOut" }
        );
        say("Hi, I'm Hanniel", true, true);
      })
      .to({}, { duration: 2.8 })
      .call(() => {
        setPointerMode("arrow");
        say("I'm a **digital creator**", false, true);
      })
      .to({}, { duration: 2.8 })
      .call(() => {
        say("and this is my website", false, true);
      })
      .to({}, { duration: 2.6 })
      .call(() => {
        say("scroll when you're ready", false, true);
        introLockActive = false;
        document.body.classList.remove("is-hero-intro-locking");
        if (window.hannielLenis) window.hannielLenis.start();
        window.removeEventListener("wheel", blockIntroScroll);
        window.removeEventListener("touchmove", blockIntroScroll);
        window.removeEventListener("keydown", blockIntroScroll);
      })
      .to(scrollPrompt, { opacity: 1, y: 0, duration: 0.65, ease: "power2.out" }, "+=0.6")
      .to(state, { idleAmp: 1, duration: 0.9, ease: "power2.out" }, "+=0.1");
  }

  window.addEventListener("hanniel:loader-done", playHeroIntro);

  if (isSubpage || window.__hannielSkipIntro) {
    introPlayed = true;
    wakeUp();
    state.ax = isSubpage ? window.innerWidth * 0.86 : (window.innerWidth < 720 ? window.innerWidth * 0.28 : window.innerWidth * 0.42);
    state.ay = isSubpage ? window.innerHeight * 0.24 : window.innerHeight * 0.48;
    state.scale = isSubpage ? 0.92 : (window.innerWidth < 720 ? 1.0 : 1.18);
    state.idleAmp = isSubpage ? 0.65 : 1;
    curX = state.ax;
    curY = state.ay;
    gsap.set([pointer, follower], { opacity: 1 });
    if (scrollPrompt) gsap.set(scrollPrompt, { opacity: 1, y: 0 });
  } else if (window.__hannielLoaderDone) {
    playHeroIntro();
  }

  const TOUR_STOPS = [
    {
      trigger: "#hero-track",
      start: "top top",
      end: "18% top",
      xPct: () => (window.innerWidth < 720 ? 0.28 : 0.42),
      yPct: 0.48,
      scale: () => (window.innerWidth < 720 ? 1.0 : 1.18),
      idle: 1,
      pointer: "arrow",
      text: "back at the top, still looking around?",
      smiley: false,
    },
    {
      trigger: "#hero-track",
      start: "23% top",
      end: "41% top",
      targetSelector: "#intro1-avatar-pill",
      scale: () => 0.95,
      idle: 0.25,
      pointer: "point",
      text: "that's me, keep scrolling!",
      smiley: true,
    },
    {
      trigger: "#hero-track",
      start: "46% top",
      end: "70% top",
      targetSelector: "#ch1-action-pill",
      scale: () => 0.95,
      idle: 0.25,
      pointer: "point",
      text: "psst, hover create or click boring",
      smiley: false,
    },
    {
      trigger: "#sec-ch2",
      start: "top 40%",
      end: "bottom 40%",
      targetSelector: "#steps",
      scale: () => 0.95,
      idle: 0.22,
      pointer: "point",
      text: "scroll or click a step to see how I work",
      smiley: false,
    },
    {
      trigger: "#sec-skills",
      start: "top 40%",
      end: "bottom 40%",
      targetSelector: "#wlBrain",
      scale: () => 0.95,
      idle: 0.22,
      pointer: "point",
      text: "click any named pill around the brain",
      smiley: false,
    },
    {
      trigger: "#sec-ai",
      start: "top 40%",
      end: "bottom 40%",
      targetSelector: ".i-direct-card",
      scale: () => 0.95,
      idle: 0.22,
      pointer: "point",
      text: "AI drafts fast, human taste directs",
      smiley: false,
    },
    {
      trigger: "#site-footer",
      start: "top 80%",
      end: "bottom bottom",
      targetSelector: "#footer-mail-pill",
      scale: () => 0.95,
      idle: 0.4,
      pointer: "point",
      text: "say hi anytime @hanniel404btw",
      smiley: true,
    },
  ];

  let stepAsideTimer = null;
  let storyTriggers = [];

  function activateStop(stop, idx) {
    if (!introPlayed || menuOpen) return;
    wakeUp();
    clearTimeout(stepAsideTimer);
    if (idx > 0) hasLeftHero = true;
    if (idx === 0 && !hasLeftHero) return;
    interruptCount = 0;
    const stopProxy = { ...stop };
    activeSectionStop = stopProxy;
    setPointerMode(stop.pointer || "arrow");
    requestAnimationFrame(() => moveToTarget(stopProxy));
    say(stop.text, stop.smiley, true);

    // After pointing out the section element, step aside so user has space to explore
    if (stop.targetSelector) {
      stepAsideTimer = setTimeout(() => {
        if (activeSectionStop !== stopProxy || menuOpen || isNapping) return;
        const sideX = curX < window.innerWidth * 0.5 ? 0.08 : 0.88;
        stopProxy.targetSelector = null;
        stopProxy.xPct = () => sideX;
        stopProxy.yPct = 0.72;
        stopProxy.idle = 0.45;
        setPointerMode("arrow");
        moveToTarget(stopProxy);
      }, 2400);
    }
  }

  function bindTourStops() {
    storyTriggers.forEach((t) => t.kill());
    storyTriggers = [];
    const curScroller = document.getElementById("page-container");
    TOUR_STOPS.forEach((stop, idx) => {
      const el = document.querySelector(stop.trigger);
      if (!el) return;
      storyTriggers.push(
        ScrollTrigger.create({
          trigger: el,
          scroller: curScroller || window,
          start: stop.start,
          end: stop.end,
          onEnter: () => activateStop(stop, idx),
          onEnterBack: () => activateStop(stop, idx),
        })
      );
    });
  }

  if (!isSubpage) {
    bindTourStops();
    ScrollTrigger.refresh();
  }

  window.__hannielSetStoryMode = (subpageMode) => {
    clearTimeout(stepAsideTimer);
    storyTriggers.forEach((t) => t.kill());
    storyTriggers = [];
    activeSectionStop = null;
    if (subpageMode) {
      introPlayed = true;
      setPointerMode("arrow");
      gsap.to(state, {
        ax: window.innerWidth * 0.86,
        ay: window.innerHeight * 0.24,
        scale: 0.92,
        idleAmp: 0.65,
        driftX: 0,
        driftY: 0,
        duration: 0.5,
        ease: "power2.out",
      });
    } else {
      bindTourStops();
    }
  };

  // Live "creative coder" edit choreography using Hanniel's own cursor (no subagents!)
  let ccEditTimer = null;
  function runCreativeCoderEdit(active) {
    const ccText = document.getElementById("intro1-creative-coder");
    const ccBox = document.getElementById("intro1-cc-box");
    const ccBadge = document.getElementById("intro1-cc-badge");
    if (!ccText || !ccBox) return;

    clearTimeout(ccEditTimer);

    if (!active) {
      ccText.classList.remove("is-gradient");
      gsap.set(ccBox, { opacity: 0, scale: 0.92 });
      if (ccBadge) gsap.set(ccBadge, { opacity: 0, y: 4 });
      return;
    }

    // Start as plain normal text with no box
    ccText.classList.remove("is-gradient");
    gsap.set(ccBox, { opacity: 0, scale: 0.92 });
    if (ccBadge) gsap.set(ccBadge, { opacity: 0, y: 4 });

    // Wait a beat for intro1 to fade into center, then glide Hanniel's cursor onto "creative coder"
    ccEditTimer = setTimeout(() => {
      if (!ccText.isConnected) return;
      const r = ccText.getBoundingClientRect();
      if (r.width === 0) return;

      const targetX = r.left + r.width * 0.58;
      const targetY = r.top + r.height * 0.56;

      // Override activeSectionStop temporarily so our cursor goes right to "creative coder"
      const prevStop = activeSectionStop;
      activeSectionStop = null;
      setPointerMode("arrow");

      gsap.to(state, {
        ax: targetX,
        ay: targetY,
        driftX: 0,
        driftY: 0,
        scale: 0.95,
        idleAmp: 0,
        duration: 0.85,
        ease: "power3.out",
        onComplete: () => {
          // Click press!
          gsap.timeline()
            .to(state, { scale: 0.78, duration: 0.12, ease: "power2.out" })
            .to(state, { scale: 0.95, duration: 0.2, ease: "back.out(2)" });

          // Reveal selection box + badge
          gsap.to(ccBox, { opacity: 1, scale: 1, duration: 0.38, ease: "back.out(1.6)" });
          if (ccBadge) gsap.to(ccBadge, { opacity: 1, y: 0, duration: 0.36, delay: 0.12, ease: "power2.out" });

          // Transform text into animated gradient after a readable pause
          setTimeout(() => {
            ccText.classList.add("is-gradient");
            gsap.fromTo(ccText, { scale: 0.96 }, { scale: 1, duration: 0.42, ease: "back.out(1.8)" });
            // Release back to normal stop tracking after showing it off
            setTimeout(() => {
              activeSectionStop = prevStop;
              state.idleAmp = 0.28;
            }, 1350);
          }, 560);
        },
      });
    }, 820);
  }

  window.addEventListener("hanniel:edit-creative-coder", (e) => {
    runCreativeCoderEdit(Boolean(e.detail && e.detail.active));
  });

  window.addEventListener("hanniel:ch1-state", (e) => {
    if (!e.detail || !introPlayed || menuOpen || isNapping) return;
    const count = e.detail.positiveCount || 0;
    const nextText =
      count === 0
        ? "psst, click the pills"
        : count === 1
          ? "now click the other one"
          : "much better.";
    say(nextText, count === 2, true);
  });
}
