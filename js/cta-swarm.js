// Pre-Footer CTA Card Live Assembly Swarm:
// 1. Draw sharp selector rectangle from top-left -> bottom-right -> becomes sharp rectangle
// 2. Round edges (Radius 0px -> 32px)
// 3. Drag images/GIFs in from outside screen (left & right) into position
// 4. Drag texts & button into position, type live inside selection boxes, and style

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
  gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.18 });
  return {
    el: box,
    place,
    remove() {
      gsap.to(box, { opacity: 0, duration: 0.18, onComplete: () => box.remove() });
    },
  };
}

function makeChip(x, y, text) {
  const chip = document.createElement("div");
  chip.className = "live-action-chip";
  chip.textContent = text;
  document.body.appendChild(chip);
  const clampedX = Math.max(10, Math.min(window.innerWidth - 155, x + 16));
  const clampedY = Math.max(60, Math.min(window.innerHeight - 54, y + 32));
  gsap.set(chip, { x: clampedX, y: clampedY, opacity: 0, scale: 0.85 });
  gsap.to(chip, { opacity: 1, scale: 1, duration: 0.18, ease: "back.out(1.6)" });
  return {
    el: chip,
    setText(t) {
      chip.textContent = t;
    },
    moveTo(nx, ny) {
      const cx = Math.max(10, Math.min(window.innerWidth - 155, nx + 16));
      const cy = Math.max(60, Math.min(window.innerHeight - 54, ny + 32));
      gsap.set(chip, { x: cx, y: cy });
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
    card.classList.remove("is-swarm-hidden");
    gsap.set(card, { clearProps: "opacity,borderRadius" });
    headline.classList.remove("cta-headline-raw", "cta-caret");
    headlineTxt.textContent = FULL_HEADLINE;
    btnLabel.textContent = FULL_BTN;
    if (sticker) gsap.set(sticker, { opacity: 1, scale: 1, x: 0, y: 0, rotation: 0 });
    gsap.set(headline, { opacity: 1, x: 0, y: 0, scale: 1 });
    if (gif1) gsap.set(gif1, { opacity: 1, scale: 1, x: 0, y: 0, rotation: 0 });
    if (gif2) gsap.set(gif2, { opacity: 1, scale: 1, x: 0, y: 0, rotation: 0 });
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
      else if (o && o.remove) o.remove();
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

    const vw = window.innerWidth;
    const cRect = card.getBoundingClientRect();

    // Start card completely invisible (no dashed border!), texts offset & empty, GIFs outside screen left/right
    card.classList.add("is-swarm-hidden");
    gsap.set(card, { opacity: 0, borderRadius: 0 });
    headline.classList.add("cta-headline-raw");
    headlineTxt.textContent = "";
    btnLabel.textContent = "";
    gsap.set(headline, { opacity: 1, x: -46, y: 18 });
    if (sticker) gsap.set(sticker, { opacity: 0, x: -70, y: -32, rotation: -12 });
    if (gif1) gsap.set(gif1, { opacity: 1, x: -vw * 0.65, y: -24, scale: 0.9, rotation: -18 });
    if (gif2) gsap.set(gif2, { opacity: 1, x: vw * 0.65, y: 20, scale: 0.9, rotation: 18 });
    gsap.set(btn, { opacity: 0, x: 56, y: 24, scale: 0.92 });
    if (btnArrow) gsap.set(btnArrow, { opacity: 0, x: -6 });
    if (eyes) gsap.set(eyes, { opacity: 1, x: vw * 0.55, y: -48, scale: 0.9 });

    const c1 = makeClone("build · 1", "#0D99FF");
    const c2 = makeClone("build · 2", "#7950F2");
    const c3 = makeClone("build · 3", "#12B886");
    clones = [c1, c2, c3];

    c1.p = { x: cRect.left - 30, y: cRect.top - 30 };
    c2.p = { x: -40, y: cRect.top + cRect.height * 0.45 };
    c3.p = { x: vw + 40, y: cRect.top + cRect.height * 0.55 };
    clones.forEach((c) => {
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

    // =========================================================================
    // STAGE 1: Draw sharp selector box from top-left -> bottom-right -> turn into sharp rectangle
    // =========================================================================
    const drawRect = document.createElement("div");
    drawRect.className = "cta-draw-rect";
    document.body.appendChild(drawRect);
    overlays.push(drawRect);

    const drawState = { w: 0, h: 0 };
    let dimChip = null;

    tl.to(c1, { alpha: 1, duration: 0.22 }, 0)
      .to(c1.p, { x: cRect.left, y: cRect.top, duration: 0.42, ease: "power3.out" }, 0.04)
      .to(c1, { press: 0.78, duration: 0.08 }, 0.48)
      .call(() => {
        const r = card.getBoundingClientRect();
        drawRect.style.left = `${r.left}px`;
        drawRect.style.top = `${r.top}px`;
        dimChip = makeChip(r.left, r.top, "0 × 0");
        overlays.push(dimChip);
      }, null, 0.52)
      .to(
        drawState,
        {
          w: cRect.width,
          h: cRect.height,
          duration: 1.05,
          ease: "power2.inOut",
          onUpdate: () => {
            const r = card.getBoundingClientRect();
            drawRect.style.left = `${r.left}px`;
            drawRect.style.top = `${r.top}px`;
            drawRect.style.width = `${Math.round(drawState.w)}px`;
            drawRect.style.height = `${Math.round(drawState.h)}px`;
            c1.p.x = r.left + drawState.w;
            c1.p.y = r.top + drawState.h;
            if (dimChip) {
              dimChip.setText(`${Math.round(drawState.w)} × ${Math.round(drawState.h)}`);
              dimChip.moveTo(c1.p.x, c1.p.y);
            }
          },
        },
        0.56
      )
      .to(c1, { press: 1, duration: 0.1 }, 1.62)
      // Turn into sharp-cornered normal rectangle (border-radius: 0)
      .call(() => {
        card.classList.remove("is-swarm-hidden");
        gsap.set(card, { opacity: 1, borderRadius: 0 });
        drawRect.remove();
      }, null, 1.66)
      // =========================================================================
      // STAGE 2: Round the rectangle's edges (Radius 0px -> 32px)
      // =========================================================================
      .to(
        c1.p,
        {
          x: () => card.getBoundingClientRect().left + 12,
          y: () => card.getBoundingClientRect().top + 12,
          duration: 0.55,
          ease: "power2.inOut",
        },
        1.78
      )
      .to(c1, { press: 0.78, duration: 0.08 }, 2.34)
      .call(() => {
        if (dimChip) dimChip.setText("Radius · 0px");
      }, null, 2.38);

    const radState = { r: 0 };
    tl.to(
      radState,
      {
        r: 32,
        duration: 0.85,
        ease: "power2.inOut",
        onUpdate: () => {
          const cr = card.getBoundingClientRect();
          card.style.borderRadius = `${Math.round(radState.r)}px`;
          c1.p.x = cr.left + 12 + radState.r * 0.75;
          c1.p.y = cr.top + 12 + radState.r * 0.75;
          if (dimChip) {
            dimChip.setText(`Radius · ${Math.round(radState.r)}px`);
            dimChip.moveTo(c1.p.x, c1.p.y);
          }
        },
      },
      2.42
    )
      .to(c1, { press: 1, duration: 0.1 }, 3.3)
      .call(() => {
        if (dimChip) dimChip.close(0.18);
      }, null, 3.35);

    // =========================================================================
    // STAGE 3: Drag images/GIFs from outside screen (left & right) into position
    // =========================================================================
    tl.to([c2, c3], { alpha: 1, duration: 0.22 }, 3.15);

    if (gif1) {
      let g1Box = null;
      tl.call(() => {
        g1Box = makeSelBox(gif1, "Sparkles.png", "is-violet");
        tracked.add(g1Box);
        overlays.push(g1Box);
      }, null, 3.35)
        .to(c2, { press: 0.78, duration: 0.08 }, 3.35)
        .to(
          gif1,
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: 1.05,
            ease: "power3.out",
            onUpdate: () => {
              const r = gif1.getBoundingClientRect();
              c2.p.x = r.left + r.width * 0.5;
              c2.p.y = r.top + r.height * 0.5;
            },
          },
          3.42
        )
        .to(c2, { press: 1, duration: 0.1 }, 4.5)
        .call(() => {
          if (g1Box) {
            tracked.delete(g1Box);
            g1Box.remove();
          }
        }, null, 4.62);
    }

    if (gif2) {
      let g2Box = null;
      tl.call(() => {
        g2Box = makeSelBox(gif2, "Camera.gif", "is-teal");
        tracked.add(g2Box);
        overlays.push(g2Box);
      }, null, 3.5)
        .to(c3, { press: 0.78, duration: 0.08 }, 3.5)
        .to(
          gif2,
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: 1.05,
            ease: "power3.out",
            onUpdate: () => {
              const r = gif2.getBoundingClientRect();
              c3.p.x = r.left + r.width * 0.5;
              c3.p.y = r.top + r.height * 0.5;
            },
          },
          3.56
        )
        .to(c3, { press: 1, duration: 0.1 }, 4.64)
        .call(() => {
          if (g2Box) {
            tracked.delete(g2Box);
            g2Box.remove();
          }
        }, null, 4.76);
    }

    // =========================================================================
    // STAGE 4: Drag sticker & headline into place, type live, style, then button + Eyes.gif
    // =========================================================================
    if (sticker) {
      let sBox = null;
      tl.to(sticker, { opacity: 1, duration: 0.2 }, 4.55)
        .call(() => {
          sBox = makeSelBox(sticker, "badge · sticker");
          tracked.add(sBox);
          overlays.push(sBox);
        }, null, 4.6)
        .to(c1, { press: 0.78, duration: 0.08 }, 4.6)
        .to(
          sticker,
          {
            x: 0,
            y: 0,
            rotation: 0,
            duration: 0.78,
            ease: "power3.inOut",
            onUpdate: () => {
              const r = sticker.getBoundingClientRect();
              c1.p.x = r.left + r.width * 0.5;
              c1.p.y = r.top + r.height * 0.5;
            },
          },
          4.65
        )
        .to(c1, { press: 1, duration: 0.1 }, 5.45)
        .call(() => {
          if (sBox) {
            tracked.delete(sBox);
            sBox.remove();
          }
        }, null, 5.58);
    }

    // Headline: open box, type, drag into final position, style
    const hState = { n: 0 };
    let hBox = null;
    let hChip = null;
    tl.call(() => {
      hBox = makeSelBox(headline, "Text · Heading", "is-violet");
      tracked.add(hBox);
      overlays.push(hBox);
      headline.classList.add("cta-caret");
    }, null, 4.75)
      .to(
        hState,
        {
          n: FULL_HEADLINE.length,
          duration: 1.9,
          ease: "none",
          onUpdate: () => {
            headlineTxt.textContent = FULL_HEADLINE.slice(0, Math.round(hState.n));
            const r = headlineTxt.getBoundingClientRect();
            c2.p.x = Math.min(vw - 36, r.right + 8);
            c2.p.y = r.top + r.height * 0.55;
          },
        },
        4.82
      )
      .call(() => {
        headline.classList.remove("cta-caret");
        const r = headline.getBoundingClientRect();
        hChip = makeChip(r.left + 20, r.bottom - 10, "Align + Display Bold");
        overlays.push(hChip);
      }, null, 6.75)
      .to(c2, { press: 0.78, duration: 0.08 }, 6.78)
      .to(
        headline,
        {
          x: 0,
          y: 0,
          duration: 0.65,
          ease: "power3.inOut",
          onUpdate: () => {
            const r = headline.getBoundingClientRect();
            c2.p.x = r.left + r.width * 0.5;
            c2.p.y = r.top + r.height * 0.5;
          },
        },
        6.84
      )
      .call(() => {
        headline.classList.remove("cta-headline-raw");
      }, null, 7.22)
      .to(c2, { press: 1, duration: 0.1 }, 7.52)
      .call(() => {
        if (hChip) hChip.close(0.18);
        if (hBox) {
          tracked.delete(hBox);
          hBox.remove();
        }
      }, null, 7.68);

    // Button: drag into position, type label, then drag Eyes.gif from off-screen right onto corner
    let bBox = null;
    const bState = { n: 0 };
    tl.to(btn, { opacity: 1, duration: 0.2 }, 4.9)
      .call(() => {
        bBox = makeSelBox(btn, "Button · Primary", "is-teal");
        tracked.add(bBox);
        overlays.push(bBox);
      }, null, 4.95)
      .to(c3, { press: 0.78, duration: 0.08 }, 4.95)
      .to(
        btn,
        {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.75,
          ease: "power3.inOut",
          onUpdate: () => {
            const r = btn.getBoundingClientRect();
            c3.p.x = r.left + r.width * 0.5;
            c3.p.y = r.top + r.height * 0.5;
          },
        },
        5.02
      )
      .to(c3, { press: 1, duration: 0.1 }, 5.78)
      .to(
        bState,
        {
          n: FULL_BTN.length,
          duration: 1.25,
          ease: "none",
          onUpdate: () => {
            btnLabel.textContent = FULL_BTN.slice(0, Math.round(bState.n));
          },
        },
        5.85
      )
      .to(btnArrow, { opacity: 1, x: 0, duration: 0.35 }, 7.12)
      .call(() => {
        if (bBox) {
          tracked.delete(bBox);
          bBox.remove();
        }
      }, null, 7.3);

    if (eyes) {
      let eBox = null;
      tl.call(() => {
        eBox = makeSelBox(eyes, "Eyes.gif", "is-pink");
        tracked.add(eBox);
        overlays.push(eBox);
      }, null, 7.38)
        .to(c3, { press: 0.78, duration: 0.08 }, 7.38)
        .to(
          eyes,
          {
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.92,
            ease: "back.out(1.45)",
            onUpdate: () => {
              const r = eyes.getBoundingClientRect();
              c3.p.x = r.left + r.width * 0.5;
              c3.p.y = r.top + r.height * 0.5;
            },
          },
          7.44
        )
        .to(c3, { press: 1, duration: 0.1 }, 8.38)
        .call(() => {
          if (eBox) {
            tracked.delete(eBox);
            eBox.remove();
          }
        }, null, 8.52);
    }

    // Converge & vanish clones
    const endAt = 8.75;
    tl.call(() => {
      const r = card.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      clones.forEach((c, i) => {
        gsap.to(c.p, { x: cx, y: cy, duration: 0.5, delay: i * 0.05, ease: "power3.in" });
        gsap.to(c, { alpha: 0, press: 0.5, duration: 0.32, delay: 0.2 + i * 0.05 });
      });
    }, null, endAt)
      .to({}, { duration: 0.75 }, endAt);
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
