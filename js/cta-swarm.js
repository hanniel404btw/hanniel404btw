// Pre-Footer CTA Card Live Assembly Swarm (3 cloned Hanniel cursors assemble the entire card from scratch)

function makeClone(label, color) {
  const el = document.createElement("div");
  el.className = "clone-cursor";
  el.style.setProperty("--cc-bg", color);
  el.innerHTML = `
    <svg viewBox="-6 -6 42 46" aria-hidden="true">
      <path
        d="M 4 3.5 C 4 2 5.4 1.3 6.8 2.1 L 28.5 15.2 C 30 16.1 29.8 18.4 28 19 L 17.5 22.3 C 15.6 22.9 14.3 24.1 13.4 25.9 L 8.8 34.4 C 7.9 36.1 5.4 35.8 5 33.9 L 4 5 Z"
        fill="${color}"
        stroke="#FFFFFF"
        stroke-width="6"
        stroke-linejoin="round"
        stroke-linecap="round"
        style="paint-order: stroke fill;"
      />
    </svg>
    <span class="clone-cursor-pill">${label}</span>
  `;
  document.body.appendChild(el);
  return {
    el,
    p: { x: 0, y: 0 },
    press: 1,
    alpha: 0,
    sync() {
      this.el.style.transform = `translate3d(${this.p.x}px, ${this.p.y}px, 0) scale(${this.press})`;
      this.el.style.opacity = String(this.alpha);
    },
    remove() {
      this.el.remove();
    },
  };
}

function makeSelBox(targetEl, tagText, themeClass = "") {
  const box = document.createElement("div");
  box.className = `live-sel-box${themeClass ? " " + themeClass : ""}`;
  box.innerHTML = `
    <span class="live-sel-tag">${tagText}</span>
    <i class="ls-c tl"></i><i class="ls-c tr"></i><i class="ls-c bl"></i><i class="ls-c br"></i>
  `;
  document.body.appendChild(box);
  const place = () => {
    if (!targetEl || !targetEl.isConnected) return;
    const r = targetEl.getBoundingClientRect();
    box.style.transform = `translate3d(${Math.round(r.left - 5)}px, ${Math.round(r.top - 5)}px, 0)`;
    box.style.width = `${Math.max(12, Math.round(r.width + 10))}px`;
    box.style.height = `${Math.max(12, Math.round(r.height + 10))}px`;
  };
  place();
  gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.2 });
  return {
    el: box,
    place,
    remove() {
      gsap.to(box, { opacity: 0, duration: 0.2, onComplete: () => box.remove() });
    },
  };
}

function makeChip(x, y, text) {
  const chip = document.createElement("div");
  chip.className = "live-action-chip";
  chip.textContent = text;
  document.body.appendChild(chip);
  const clampedX = Math.max(10, Math.min(window.innerWidth - 150, x + 16));
  const clampedY = Math.max(60, Math.min(window.innerHeight - 60, y + 32));
  gsap.set(chip, { x: clampedX, y: clampedY, opacity: 0, scale: 0.85 });
  gsap.to(chip, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(1.6)" });
  return {
    el: chip,
    setText(t) {
      chip.textContent = t;
    },
    close(delay = 0.2) {
      gsap.to(chip, { opacity: 0, scale: 0.9, duration: 0.18, delay, onComplete: () => chip.remove() });
    },
  };
}

export function initCtaSwarm() {
  const card = document.getElementById("pre-footer-cta");
  const sticker = document.getElementById("cta-sticker");
  const headline = document.getElementById("cta-headline");
  const headlineTxt = document.getElementById("cta-headline-txt");
  const gif1 = document.getElementById("cta-gif-1");
  const gif2 = document.getElementById("cta-gif-2");
  const btn = document.getElementById("cta-action-btn");
  const btnLabel = document.getElementById("cta-btn-label");
  const btnArrow = document.getElementById("cta-btn-arrow");
  const eyes = document.getElementById("cta-btn-eyes");
  const scroller = document.getElementById("page-container");

  if (!card || !headline || !headlineTxt || !btn || !btnLabel) return () => {};

  const FULL_HEADLINE = headlineTxt.textContent.trim();
  const FULL_BTN = btnLabel.textContent.trim();

  let hasRun = false;
  let running = false;
  let tl = null;
  let tickFn = null;
  let clones = [];
  let overlays = [];

  function setFinalState() {
    card.classList.remove("is-swarm-building");
    headline.classList.remove("cta-headline-raw", "cta-caret");
    headlineTxt.textContent = FULL_HEADLINE;
    btnLabel.textContent = FULL_BTN;
    if (sticker) gsap.set(sticker, { opacity: 1, scale: 1, y: 0, rotation: 0 });
    if (gif1) gsap.set(gif1, { opacity: 1, scale: 1, rotation: 0 });
    if (gif2) gsap.set(gif2, { opacity: 1, scale: 1, rotation: 0 });
    gsap.set(btn, { opacity: 1, scale: 1, x: 0, y: 0 });
    if (btnArrow) gsap.set(btnArrow, { opacity: 1, x: 0 });
    if (eyes) gsap.set(eyes, { opacity: 1, scale: 1, x: 0, y: 0 });
  }

  function cleanup() {
    if (tl) {
      tl.kill();
      tl = null;
    }
    if (tickFn) {
      gsap.ticker.remove(tickFn);
      tickFn = null;
    }
    clones.forEach((c) => c.remove());
    clones = [];
    overlays.forEach((o) => {
      if (o && o.el && o.el.isConnected) o.el.remove();
    });
    overlays = [];
    running = false;
  }

  function runAssembly() {
    if (running) cleanup();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFinalState();
      return;
    }
    running = true;
    hasRun = true;

    const cRect = card.getBoundingClientRect();
    const cx = cRect.left + cRect.width * 0.5;
    const cy = cRect.top + cRect.height * 0.5;

    // Reset card to blank blueprint wireframe state
    card.classList.add("is-swarm-building");
    headline.classList.add("cta-headline-raw");
    headlineTxt.textContent = "";
    btnLabel.textContent = "";
    if (sticker) gsap.set(sticker, { opacity: 0, scale: 0.7, y: -26, rotation: -12 });
    if (gif1) gsap.set(gif1, { opacity: 0, scale: 0.2, rotation: -25 });
    if (gif2) gsap.set(gif2, { opacity: 0, scale: 0.2, rotation: 25 });
    gsap.set(btn, { opacity: 0, scale: 0.5 });
    if (btnArrow) gsap.set(btnArrow, { opacity: 0, x: -8 });
    if (eyes) gsap.set(eyes, { opacity: 0, scale: 0.35, x: 52, y: -44 });

    const cFrame = makeClone("build · 1", "#3B5BDB");
    const cType = makeClone("build · 2", "#7950F2");
    const cBtn = makeClone("build · 3", "#12B886");
    clones = [cFrame, cType, cBtn];

    clones.forEach((c) => {
      c.p.x = cx;
      c.p.y = cy;
      c.alpha = 0;
      c.press = 1;
      c.sync();
    });

    const tracked = new Set();
    tickFn = () => {
      clones.forEach((c) => c.sync());
      tracked.forEach((b) => b.place());
    };
    gsap.ticker.add(tickFn);

    tl = gsap.timeline({
      onComplete: () => {
        setFinalState();
        cleanup();
      },
    });

    // Fan out all 3 clones (slow, readable pace)
    tl.to(cFrame, { alpha: 1, duration: 0.35 }, 0)
      .to(cType, { alpha: 1, duration: 0.35 }, 0.16)
      .to(cBtn, { alpha: 1, duration: 0.35 }, 0.32)
      .to(cFrame.p, { x: cRect.left + 12, y: cRect.top + 12, duration: 0.85, ease: "power3.out" }, 0.08)
      .to(cType.p, { x: cRect.left + 44, y: cRect.top + cRect.height * 0.45, duration: 0.92, ease: "power3.out" }, 0.22)
      .to(cBtn.p, { x: cRect.right - 160, y: cRect.top + cRect.height * 0.52, duration: 0.98, ease: "power3.out" }, 0.34);

    // 1. BUILD 1: Frame fill + sticker drop (slower)
    let frameBox = null;
    let frameChip = null;
    tl.to(cFrame, { press: 0.78, duration: 0.12 }, 0.98)
      .call(() => {
        frameBox = makeSelBox(card, "Frame · CTA_Card");
        tracked.add(frameBox);
        overlays.push(frameBox);
        frameChip = makeChip(cRect.left + 20, cRect.top + 10, `Fill · Surface`);
        overlays.push(frameChip);
      }, null, 1.08)
      .to(cFrame.p, { x: cRect.right - 20, y: cRect.bottom - 18, duration: 1.45, ease: "power2.inOut" }, 1.15)
      .call(() => {
        card.classList.remove("is-swarm-building");
        if (frameChip) frameChip.setText(`${Math.round(cRect.width)} × ${Math.round(cRect.height)}`);
      }, null, 2.2)
      .to(cFrame, { press: 1, duration: 0.14 }, 2.65)
      .call(() => {
        if (frameChip) frameChip.close(0.28);
        if (frameBox) {
          tracked.delete(frameBox);
          frameBox.remove();
        }
      }, null, 2.9);

    if (sticker) {
      let sBox = null;
      tl.call(() => {
        const sr = sticker.getBoundingClientRect();
        gsap.to(cFrame.p, { x: sr.left + sr.width * 0.5, y: sr.top + sr.height * 0.5, duration: 0.78, ease: "power2.inOut" });
      }, null, 3.35)
        .to(cFrame, { press: 0.8, duration: 0.1, yoyo: true, repeat: 1 }, 4.18)
        .call(() => {
          sBox = makeSelBox(sticker, "badge · sticker");
          tracked.add(sBox);
          overlays.push(sBox);
        }, null, 4.24)
        .to(sticker, { opacity: 1, scale: 1, y: 0, rotation: 0, duration: 0.92, ease: "back.out(1.6)", onUpdate: () => sBox && sBox.place() }, 4.28)
        .call(() => {
          if (sBox) {
            tracked.delete(sBox);
            sBox.remove();
          }
        }, null, 5.48);
    }

    // 2. BUILD 2: Type headline in raw font, flip to Display font, pop GIFs (slower)
    const hState = { n: 0 };
    let hBox = null;
    let hChip = null;
    tl.call(() => headline.classList.add("cta-caret"), null, 1.5)
      .to(
        hState,
        {
          n: FULL_HEADLINE.length,
          duration: 3.1,
          ease: "none",
          onUpdate: () => {
            headlineTxt.textContent = FULL_HEADLINE.slice(0, Math.round(hState.n));
            const r = headlineTxt.getBoundingClientRect();
            cType.p.x = Math.min(cRect.right - 40, r.right + 8);
            cType.p.y = r.top + r.height * 0.55;
          },
        },
        1.58
      )
      .call(() => {
        headline.classList.remove("cta-caret");
        hBox = makeSelBox(headline, "Text · Heading", "is-violet");
        tracked.add(hBox);
        overlays.push(hBox);
        const r = headline.getBoundingClientRect();
        hChip = makeChip(r.left + 40, r.bottom - 14, "Font → Display Bold");
        overlays.push(hChip);
      }, null, 4.9)
      .to(cType, { press: 0.78, duration: 0.12, yoyo: true, repeat: 1 }, 5.05)
      .call(() => {
        headline.classList.remove("cta-headline-raw");
        if (hBox) hBox.place();
        gsap.fromTo(headline, { scale: 0.97 }, { scale: 1, duration: 0.52, ease: "back.out(1.7)" });
      }, null, 5.45)
      .call(() => {
        if (hChip) hChip.close(0.28);
        if (hBox) {
          tracked.delete(hBox);
          hBox.remove();
        }
      }, null, 6.4);

    if (gif1) tl.to(gif1, { opacity: 1, scale: 1, rotation: 0, duration: 0.65, ease: "back.out(2)" }, 6.55);
    if (gif2) tl.to(gif2, { opacity: 1, scale: 1, rotation: 0, duration: 0.65, ease: "back.out(2)" }, 6.95);

    // 3. BUILD 3: Spawn button pill, type label, drag Eyes.gif onto corner (slower)
    let bBox = null;
    let bChip = null;
    const bState = { n: 0 };
    tl.to(cBtn, { press: 0.78, duration: 0.12 }, 2.1)
      .call(() => {
        bBox = makeSelBox(btn, "Button · Primary", "is-teal");
        tracked.add(bBox);
        overlays.push(bBox);
        const r = btn.getBoundingClientRect();
        bChip = makeChip(r.left, r.bottom - 10, "Fill · #2442F6");
        overlays.push(bChip);
      }, null, 2.2)
      .to(btn, { opacity: 1, scale: 1, duration: 0.85, ease: "back.out(1.6)", onUpdate: () => bBox && bBox.place() }, 2.26)
      .to(
        bState,
        {
          n: FULL_BTN.length,
          duration: 2.15,
          ease: "none",
          onUpdate: () => {
            btnLabel.textContent = FULL_BTN.slice(0, Math.round(bState.n));
            if (bBox) bBox.place();
          },
        },
        3.25
      )
      .to(btnArrow, { opacity: 1, x: 0, duration: 0.5, ease: "power2.out" }, 5.5)
      .call(() => {
        if (bChip) bChip.close(0.25);
        if (bBox) {
          tracked.delete(bBox);
          bBox.remove();
        }
      }, null, 5.95);

    if (eyes) {
      let eBox = null;
      tl.call(() => {
        const er = eyes.getBoundingClientRect();
        gsap.to(cBtn.p, { x: er.left + er.width * 0.5, y: er.top + er.height * 0.5, duration: 0.72, ease: "power2.inOut" });
      }, null, 6.2)
        .to(cBtn, { press: 0.78, duration: 0.12 }, 6.95)
        .call(() => {
          eBox = makeSelBox(eyes, "Eyes.gif", "is-pink");
          tracked.add(eBox);
          overlays.push(eBox);
        }, null, 7.05)
        .to(eyes, { opacity: 1, scale: 1, x: 0, y: 0, duration: 1.15, ease: "back.out(1.6)", onUpdate: () => {
          const er = eyes.getBoundingClientRect();
          cBtn.p.x = er.left + er.width * 0.5;
          cBtn.p.y = er.top + er.height * 0.5;
          if (eBox) eBox.place();
        } }, 7.12)
        .to(cBtn, { press: 1, duration: 0.14 }, 8.35)
        .call(() => {
          if (eBox) {
            tracked.delete(eBox);
            eBox.remove();
          }
        }, null, 8.6);
    }

    // Converge & vanish clones
    const endAt = 8.95;
    tl.call(() => {
      clones.forEach((c, i) => {
        gsap.to(c.p, { x: cx, y: cy, duration: 0.65, delay: i * 0.06, ease: "power3.in" });
        gsap.to(c, { alpha: 0, press: 0.5, duration: 0.38, delay: 0.28 + i * 0.06 });
      });
    }, null, endAt)
      .to({}, { duration: 0.9 }, endAt);
  }

  const st = ScrollTrigger.create({
    trigger: card,
    scroller: scroller || window,
    start: "top 78%",
    once: true,
    onEnter: () => {
      if (!hasRun) runAssembly();
    },
  });

  return function cleanupCtaSwarm() {
    if (st) st.kill();
    cleanup();
    setFinalState();
  };
}
