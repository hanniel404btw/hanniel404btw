// Real Mouse Custom Cursor: Theme-Aware Cobalt Sticker Pointer + Trailing "you" Pill (Module D)
// Shrinks on any mouse press and stays shrunk until release; right-click waves in user cursor color.
export function initCustomCursor() {
  const hasFinePointer =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
    window.matchMedia("(any-pointer: fine)").matches;
  if (!hasFinePointer) return;

  let arrow = document.getElementById("user-cursor-arrow");
  let pill = document.getElementById("user-cursor-pill");

  if (!arrow) {
    arrow = document.createElement("div");
    arrow.id = "user-cursor-arrow";
    arrow.className = "user-cursor-arrow";
    arrow.innerHTML = `
      <span class="user-cursor-hat" id="user-cursor-hat" aria-hidden="true"></span>
      <svg class="uc-svg uc-arrow" viewBox="-6 -6 42 46" aria-hidden="true" style="width:100%;height:100%;overflow:visible;">
        <path
          d="M 4 3.5 C 4 2 5.4 1.3 6.8 2.1 L 28.5 15.2 C 30 16.1 29.8 18.4 28 19 L 17.5 22.3 C 15.6 22.9 14.3 24.1 13.4 25.9 L 8.8 34.4 C 7.9 36.1 5.4 35.8 5 33.9 L 4 5 Z"
          fill="var(--user-cursor-fill)"
          stroke="var(--user-cursor-stroke)"
          stroke-width="6.5"
          stroke-linejoin="round"
          stroke-linecap="round"
          style="paint-order: stroke fill;"
        />
      </svg>
      <svg class="uc-svg uc-point" viewBox="0 0 36 36" aria-hidden="true" style="display:none;width:32px;height:32px;overflow:visible;">
        <path
          d="M14 16V6.5a2.2 2.2 0 0 1 4.4 0V15m0-2a2.1 2.1 0 0 1 4.2 0v3.5m0-1.5a2.1 2.1 0 0 1 4.2 0v4.2m0-2a2 2 0 0 1 4 0v5.5c0 5.6-4 9.3-9.5 9.3-4.3 0-7.3-2.3-9-5.8l-2-4.3a2.1 2.1 0 0 1 3.7-1.9l1.1 1.8"
          fill="var(--user-cursor-fill)"
          stroke="var(--user-cursor-stroke)"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <svg class="uc-svg uc-text" viewBox="0 0 24 32" aria-hidden="true" style="display:none;width:22px;height:30px;overflow:visible;">
        <path
          d="M7 4h10M7 28h10M12 4v24"
          fill="none"
          stroke="var(--user-cursor-stroke)"
          stroke-width="5.5"
          stroke-linecap="round"
        />
        <path
          d="M7 4h10M7 28h10M12 4v24"
          fill="none"
          stroke="var(--user-cursor-fill)"
          stroke-width="2.6"
          stroke-linecap="round"
        />
      </svg>
      <svg class="uc-svg uc-grab" viewBox="0 0 36 36" aria-hidden="true" style="display:none;width:32px;height:32px;overflow:visible;">
        <path
          d="M11 18v-4.5a2 2 0 0 1 4 0V17m0-4a2 2 0 0 1 4 0v4m0-3.5a2 2 0 0 1 4 0v4.5m0-3a2 2 0 0 1 4 0v6.5c0 5.5-4 9-9.2 9-4.1 0-7-2.2-8.6-5.5l-1.8-4a2 2 0 0 1 3.5-1.9L11 18z"
          fill="var(--user-cursor-fill)"
          stroke="var(--user-cursor-stroke)"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <svg class="uc-svg uc-wave" viewBox="0 0 36 36" aria-hidden="true" style="display:none;width:34px;height:34px;overflow:visible;transform-origin:18px 28px;">
        <path
          d="M12 20V9a2.2 2.2 0 0 1 4.4 0v7.5m0-9.5a2.2 2.2 0 0 1 4.4 0v9.5m0-7.5a2.2 2.2 0 0 1 4.4 0v8m0-4.5a2.1 2.1 0 0 1 4.2 0v7.2c0 6.2-4.6 10.3-10.6 10.3-4.7 0-7.8-2.6-9.5-6.6l-2.1-4.8a2.1 2.1 0 0 1 3.7-2l1.1 1.9"
          fill="var(--user-cursor-fill)"
          stroke="var(--user-cursor-stroke)"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    `;
    document.body.appendChild(arrow);
  }

  if (!pill) {
    pill = document.createElement("div");
    pill.id = "user-cursor-pill";
    pill.className = "user-cursor-pill";
    pill.textContent = "you";
    document.body.appendChild(pill);
  }

  function isDesktop() {
    return (
      window.innerWidth > 820 &&
      (window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
        window.matchMedia("(any-pointer: fine)").matches)
    );
  }

  function setVisible(show) {
    const visible = show && isDesktop();
    arrow.style.opacity = visible ? "1" : "0";
    pill.style.opacity = visible ? "1" : "0";
    document.body.classList.toggle("has-custom-cursor", isDesktop());
  }

  gsap.set([arrow, pill], { x: -100, y: -100 });
  setVisible(false);

  const xArrow = gsap.quickTo(arrow, "x", { duration: 0.16, ease: "power3.out" });
  const yArrow = gsap.quickTo(arrow, "y", { duration: 0.16, ease: "power3.out" });
  const rotArrow = gsap.quickTo(arrow, "rotation", { duration: 0.28, ease: "power2.out" });
  const xPill = gsap.quickTo(pill, "x", { duration: 0.38, ease: "power3.out" });
  const yPill = gsap.quickTo(pill, "y", { duration: 0.38, ease: "power3.out" });

  let lastX = 0;
  let settleTimer = null;
  let isWaving = false;
  let isGrabbing = false;
  let isPressed = false;
  let hoverBaseScale = 1;
  let lastHoverMode = "arrow";
  let waveTimeout = null;

  const svgs = {
    arrow: arrow.querySelector(".uc-arrow"),
    point: arrow.querySelector(".uc-point"),
    text: arrow.querySelector(".uc-text"),
    grab: arrow.querySelector(".uc-grab"),
    wave: arrow.querySelector(".uc-wave"),
  };

  function setCursorMode(mode) {
    Object.entries(svgs).forEach(([k, el]) => {
      if (el) el.style.display = k === mode ? "block" : "none";
    });
  }

  function applyScale(duration = 0.16, ease = "back.out(1.8)") {
    const targetScale = isPressed ? 0.78 : hoverBaseScale;
    gsap.to(arrow, { scale: targetScale, duration, ease, overwrite: "auto" });
    gsap.to(pill, { scale: isPressed ? 0.92 : 1, duration, ease: "power2.out", overwrite: "auto" });
  }

  function handlePointerMove(e) {
    if (e.pointerType && e.pointerType !== "mouse") {
      setVisible(false);
      return;
    }
    if (!isDesktop()) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const vx = e.clientX - lastX;
    lastX = e.clientX;

    xArrow(e.clientX);
    yArrow(e.clientY);
    if (!isWaving) rotArrow(Math.max(-18, Math.min(18, vx * 0.55)));

    xPill(e.clientX + 20);
    yPill(e.clientY + 20);

    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if (!isWaving) rotArrow(0);
    }, 90);
  }

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("mousemove", handlePointerMove, { passive: true });

  document.addEventListener("mouseleave", () => setVisible(false));
  window.addEventListener("blur", () => {
    isPressed = false;
    isGrabbing = false;
    applyScale(0.14);
    setVisible(false);
  });
  window.addEventListener("resize", () => {
    if (!isDesktop()) setVisible(false);
  });

  document.addEventListener("mouseover", (e) => {
    if (isWaving || isGrabbing) return;
    const grabbable = e.target.closest(".nav-pill, .egg-win-bar, .footer-sticker, .loader-sticker, [data-tb-item]");
    const clickable = e.target.closest(
      "a, button, [role='button'], .ch1-pill, .wl-b.is-oval, #wlBrain, .egg-trigger, .gallery-cell"
    );
    const textable = e.target.closest("input, textarea, p, h1, h2, h3");

    if (grabbable && !e.target.closest("#pill-hamburger")) {
      lastHoverMode = clickable ? "point" : "grab";
      hoverBaseScale = 1.06;
    } else if (clickable) {
      lastHoverMode = "point";
      hoverBaseScale = 1.1;
    } else if (textable) {
      lastHoverMode = "text";
      hoverBaseScale = 1;
    } else {
      lastHoverMode = "arrow";
      hoverBaseScale = 1;
    }

    setCursorMode(lastHoverMode);
    if (!isPressed) {
      applyScale(0.2);
    }
  });

  // Shrink on ANY mouse button press (click, hold, or drag) and stay shrunk until release
  window.addEventListener(
    "pointerdown",
    (e) => {
      if ((e.pointerType && e.pointerType !== "mouse") || e.button === 2 || !isDesktop()) return;
      isPressed = true;
      const grabbable = e.target && e.target.closest && e.target.closest(".nav-pill, .egg-win-bar, .footer-sticker, .loader-sticker");
      if (grabbable && !e.target.closest("#pill-hamburger") && !isWaving) {
        isGrabbing = true;
        setCursorMode("grab");
        pill.textContent = "grab";
      }
      applyScale(0.09, "power2.out");
    },
    { capture: true }
  );

  function releasePress() {
    if (!isPressed && !isGrabbing) return;
    isPressed = false;
    if (isGrabbing) {
      isGrabbing = false;
      if (!isWaving) {
        pill.textContent = "you";
        setCursorMode(lastHoverMode);
      }
    }
    applyScale(0.2, "back.out(2.1)");
  }

  window.addEventListener("pointerup", releasePress, { capture: true });
  window.addEventListener("pointercancel", releasePress, { capture: true });

  // Easter Egg: Right-click to wave your own cursor in your cursor color!
  window.addEventListener("contextmenu", (e) => {
    if (!isDesktop()) return;
    e.preventDefault();
    isWaving = true;
    clearTimeout(waveTimeout);
    setCursorMode("wave");
    pill.textContent = "hi!";
    gsap.fromTo(
      svgs.wave,
      { rotation: -24 },
      { rotation: 26, duration: 0.13, yoyo: true, repeat: 7, ease: "sine.inOut" }
    );
    waveTimeout = setTimeout(() => {
      isWaving = false;
      pill.textContent = isGrabbing ? "grab" : "you";
      setCursorMode(isGrabbing ? "grab" : lastHoverMode);
      gsap.set(svgs.wave, { rotation: 0 });
    }, 1400);
  });

  const userHat = document.getElementById("user-cursor-hat");
  const HAT_SVGS = {
    none: "",
    crown: `<svg width="20" height="14" viewBox="0 0 24 16"><path d="M2 14L4 4l5 5 3-7 3 7 5-5 2 10z" fill="#FCC419" stroke="#111111" stroke-width="2" stroke-linejoin="round"/></svg>`,
    cap: `<svg width="20" height="14" viewBox="0 0 24 16"><path d="M3 13C3 6 7 2 12 2s9 4 9 11z" fill="var(--user-cursor-fill)" stroke="#111111" stroke-width="2"/><rect x="2" y="11" width="20" height="4" rx="2" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/></svg>`,
    halo: `<svg width="20" height="10" viewBox="0 0 24 12"><ellipse cx="12" cy="6" rx="9" ry="3.5" fill="none" stroke="#FCC419" stroke-width="2.5"/></svg>`,
  };

  window.addEventListener("hanniel:cursor-hat", (e) => {
    const hat = (e.detail && e.detail.hat) || "none";
    if (userHat) userHat.innerHTML = HAT_SVGS[hat] || "";
  });

  window.hannielCursor = {
    setForced(mode) {
      if (mode === "grabbing") {
        isGrabbing = true;
        isPressed = true;
        setCursorMode("grab");
        pill.textContent = "grab";
        applyScale(0.12, "power2.out");
      } else {
        isGrabbing = false;
        isPressed = false;
        if (!isWaving) {
          pill.textContent = "you";
          setCursorMode(lastHoverMode);
        }
        applyScale(0.18, "back.out(2)");
      }
    },
  };
}
