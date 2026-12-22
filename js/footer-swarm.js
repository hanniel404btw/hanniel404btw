// Footer 3-Cursor Clone Live Editing Swarm (inspired by quentinbrivet.fr AgentChaos)
// Clones Hanniel's cursor 3 times to type out hanniel404btw in a generic font,
// style hanniel / 404 / btw fonts & colors live, and drag/resize/reposition the emoji stickers.

function createCursorClone(label, color) {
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

function createLiveSelBox(targetEl, tagText, themeClass = "") {
  const box = document.createElement("div");
  box.className = `live-sel-box${themeClass ? " " + themeClass : ""}`;
  box.innerHTML = `
    <span class="live-sel-tag">${tagText}</span>
    <i class="ls-c tl"></i>
    <i class="ls-c tr"></i>
    <i class="ls-c bl"></i>
    <i class="ls-c br"></i>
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
  gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.16 });
  return {
    el: box,
    place,
    setTag(txt) {
      const t = box.querySelector(".live-sel-tag");
      if (t) t.textContent = txt;
    },
    remove() {
      gsap.to(box, {
        opacity: 0,
        duration: 0.18,
        onComplete: () => box.remove(),
      });
    },
  };
}

function showActionChip(x, y, text) {
  const chip = document.createElement("div");
  chip.className = "live-action-chip";
  chip.textContent = text;
  document.body.appendChild(chip);
  gsap.set(chip, { x: x + 18, y: y + 36, opacity: 0, scale: 0.85 });
  gsap.to(chip, { opacity: 1, scale: 1, duration: 0.18, ease: "back.out(1.8)" });
  return {
    setText(next) {
      chip.textContent = next;
    },
    moveTo(nx, ny) {
      gsap.set(chip, { x: nx + 18, y: ny + 36 });
    },
    close(delay = 0.25) {
      gsap.to(chip, {
        opacity: 0,
        scale: 0.9,
        duration: 0.18,
        delay,
        onComplete: () => chip.remove(),
      });
    },
  };
}

export function initFooterSwarm() {
  const footer = document.getElementById("site-footer");
  const wordmark = document.getElementById("footer-wordmark");
  const fwHanniel = document.getElementById("fw-hanniel");
  const fw404 = document.getElementById("fw-404");
  const fwBtw = document.getElementById("fw-btw");
  const scroller = document.getElementById("page-container");

  if (!footer || !wordmark || !fwHanniel || !fw404 || !fwBtw) return () => {};

  const stickers = [
    document.getElementById("footer-sticker-1"),
    document.getElementById("footer-sticker-2"),
    document.getElementById("footer-sticker-3"),
  ].filter(Boolean);

  let isRunning = false;
  let activeTl = null;
  let activeClones = [];
  let activeOverlays = [];
  let tickFn = null;
  let hasPlayedOnce = false;

  // Ensure final styled state when idle
  function applyFinalState() {
    wordmark.classList.remove("is-swarm-raw");
    fwHanniel.classList.remove("fw-caret");
    fw404.classList.remove("fw-caret");
    fwBtw.classList.remove("fw-caret");
    fwHanniel.textContent = "hanniel";
    fw404.textContent = "404";
    fwBtw.textContent = "btw";
    fwHanniel.classList.add("is-styled");
    fw404.classList.add("is-styled");
    fwBtw.classList.add("is-styled");
    stickers.forEach((s) => {
      gsap.set(s, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 });
    });
  }

  function cleanupRun() {
    if (activeTl) {
      activeTl.kill();
      activeTl = null;
    }
    if (tickFn) {
      gsap.ticker.remove(tickFn);
      tickFn = null;
    }
    activeClones.forEach((c) => c.remove());
    activeClones = [];
    activeOverlays.forEach((o) => {
      if (o && o.el && o.el.isConnected) o.el.remove();
      else if (o && o.remove) o.remove();
    });
    activeOverlays = [];
    isRunning = false;
  }

  function runSwarm() {
    if (isRunning) cleanupRun();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyFinalState();
      return;
    }

    isRunning = true;
    hasPlayedOnce = true;

    const wmRect = wordmark.getBoundingClientRect();
    const originX = window.innerWidth * 0.5;
    const originY = Math.max(120, Math.min(window.innerHeight - 160, wmRect.top + wmRect.height * 0.5));

    // Reset wordmark to empty generic sans-serif font
    wordmark.classList.add("is-swarm-raw");
    fwHanniel.classList.remove("is-styled", "fw-caret");
    fw404.classList.remove("is-styled", "fw-caret");
    fwBtw.classList.remove("is-styled", "fw-caret");
    fwHanniel.textContent = "";
    fw404.textContent = "";
    fwBtw.textContent = "";

    // Displace stickers into off-axis staging positions with smaller scale
    const stagingOffsets = [
      { x: -110, y: -44, scale: 0.58, rotation: -24 },
      { x: 105, y: 38, scale: 0.62, rotation: 22 },
      { x: 85, y: -52, scale: 0.55, rotation: -18 },
    ];
    stickers.forEach((s, i) => {
      const off = stagingOffsets[i % stagingOffsets.length];
      gsap.set(s, { x: off.x, y: off.y, scale: off.scale, rotation: off.rotation, opacity: 0.92 });
    });

    // Spawn 3 cursor clones of Hanniel's cursor
    const cType = createCursorClone("clone · 1", "#3B5BDB");
    const cDrag = createCursorClone("clone · 2", "#E64980");
    const cResize = createCursorClone("clone · 3", "#12B886");
    activeClones = [cType, cDrag, cResize];

    activeClones.forEach((c) => {
      c.p.x = originX;
      c.p.y = originY;
      c.alpha = 0;
      c.press = 1;
      c.sync();
    });

    const trackedBoxes = new Set();
    tickFn = () => {
      activeClones.forEach((c) => c.sync());
      trackedBoxes.forEach((b) => b.place());
    };
    gsap.ticker.add(tickFn);

    const tl = gsap.timeline({
      onComplete: () => {
        applyFinalState();
        cleanupRun();
      },
    });
    activeTl = tl;

    // 0. Fan out the 3 clones from Hanniel's cursor center (slower, deliberate pace)
    tl.to(cType, { alpha: 1, duration: 0.28 }, 0)
      .to(cDrag, { alpha: 1, duration: 0.28 }, 0.12)
      .to(cResize, { alpha: 1, duration: 0.28 }, 0.24)
      .to(cType.p, { x: wmRect.left + 20, y: wmRect.top + wmRect.height * 0.55, duration: 0.62, ease: "power3.out" }, 0.08)
      .to(cDrag.p, { x: originX - 180, y: originY - 50, duration: 0.72, ease: "power3.out" }, 0.14)
      .to(cResize.p, { x: originX + 180, y: originY + 20, duration: 0.76, ease: "power3.out" }, 0.2);

    // ---------------------------------------------------------
    // CLONE 1: Type out hanniel404btw in generic font, then swap
    // font of hanniel, color of 404, font of btw LIVE
    // ---------------------------------------------------------
    const typeState = { n: 0 };
    const fullWord = "hanniel404btw";
    tl.call(() => {
      fwHanniel.classList.add("fw-caret");
    }, null, 0.74)
      .to(cType, { press: 0.78, duration: 0.09, yoyo: true, repeat: 1 }, 0.72)
      .to(
        typeState,
        {
          n: fullWord.length,
          duration: 1.85,
          ease: "none",
          onUpdate: () => {
            const count = Math.round(typeState.n);
            const slice = fullWord.slice(0, count);
            fwHanniel.textContent = slice.slice(0, Math.min(7, slice.length));
            fw404.textContent = count > 7 ? slice.slice(7, Math.min(10, slice.length)) : "";
            fwBtw.textContent = count > 10 ? slice.slice(10) : "";

            fwHanniel.classList.toggle("fw-caret", count <= 7);
            fw404.classList.toggle("fw-caret", count > 7 && count <= 10);
            fwBtw.classList.toggle("fw-caret", count > 10);

            const activeEl = count > 10 ? fwBtw : count > 7 ? fw404 : fwHanniel;
            const r = activeEl.getBoundingClientRect();
            if (r.width >= 0) {
              cType.p.x = r.right + 6;
              cType.p.y = r.top + r.height * 0.58;
            }
          },
        },
        0.82
      )
      .call(() => {
        fwHanniel.classList.remove("fw-caret");
        fw404.classList.remove("fw-caret");
        fwBtw.classList.remove("fw-caret");
      }, null, 2.8);

    // Helper for selecting a text segment & swapping its style live
    function scheduleTextStyleStep(targetEl, tagText, chipText, startTime) {
      let box = null;
      let chip = null;
      tl.call(() => {
        const r = targetEl.getBoundingClientRect();
        gsap.to(cType.p, { x: r.left + r.width * 0.5, y: r.top + r.height * 0.52, duration: 0.48, ease: "power2.inOut" });
      }, null, startTime)
        .to(cType, { press: 0.78, duration: 0.09, yoyo: true, repeat: 1 }, startTime + 0.46)
        .call(() => {
          box = createLiveSelBox(targetEl, tagText);
          trackedBoxes.add(box);
          activeOverlays.push(box);
          const r = targetEl.getBoundingClientRect();
          chip = showActionChip(r.left + r.width * 0.45, r.bottom - 18, chipText);
          activeOverlays.push(chip);
        }, null, startTime + 0.52)
        .call(() => {
          targetEl.classList.add("is-styled");
          if (box) box.place();
          gsap.fromTo(targetEl, { scale: 0.94 }, { scale: 1, duration: 0.42, ease: "back.out(1.8)" });
        }, null, startTime + 0.95)
        .call(() => {
          if (chip) chip.close(0.22);
          if (box) {
            trackedBoxes.delete(box);
            box.remove();
          }
        }, null, startTime + 1.62);
    }

    scheduleTextStyleStep(fwHanniel, "Text · hanniel", "Font → Display Bold", 3.05);
    scheduleTextStyleStep(fw404, "Text · 404", "Fill → Cobalt #3B5BDB", 4.95);
    scheduleTextStyleStep(fwBtw, "Text · btw", "Font → Handwriting", 6.85);

    // ---------------------------------------------------------
    // CLONE 2: Drag & reposition emoji stickers (slower)
    // ---------------------------------------------------------
    stickers.forEach((sticker, idx) => {
      const tStart = 0.95 + idx * 1.85;
      let sBox = null;

      tl.call(() => {
        const r = sticker.getBoundingClientRect();
        gsap.to(cDrag.p, { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5, duration: 0.56, ease: "power2.inOut" });
      }, null, tStart)
        .to(cDrag, { press: 0.78, duration: 0.09 }, tStart + 0.56)
        .call(() => {
          sBox = createLiveSelBox(sticker, `sticker_${idx + 1}.gif`, "is-pink");
          trackedBoxes.add(sBox);
          activeOverlays.push(sBox);
        }, null, tStart + 0.62)
        .to(
          sticker,
          {
            x: 0,
            y: 0,
            rotation: idx === 1 ? 6 : -6,
            duration: 0.96,
            ease: "power3.inOut",
            onUpdate: () => {
              const r = sticker.getBoundingClientRect();
              cDrag.p.x = r.left + r.width * 0.5;
              cDrag.p.y = r.top + r.height * 0.5;
              if (sBox) sBox.place();
            },
          },
          tStart + 0.68
        )
        .to(cDrag, { press: 1, duration: 0.12 }, tStart + 1.66)
        .call(() => {
          if (sBox) {
            trackedBoxes.delete(sBox);
            sBox.remove();
          }
        }, null, tStart + 1.78);
    });

    // ---------------------------------------------------------
    // CLONE 3: Resize & settle each sticker after Clone 2 drops it (slower)
    // ---------------------------------------------------------
    stickers.forEach((sticker, idx) => {
      const tStart = 2.85 + idx * 1.85;
      let rBox = null;
      let chip = null;
      const sizeProxy = { w: Math.round((stagingOffsets[idx]?.scale || 0.6) * 86) };

      tl.call(() => {
        const r = sticker.getBoundingClientRect();
        gsap.to(cResize.p, { x: r.right, y: r.bottom, duration: 0.54, ease: "power2.inOut" });
      }, null, tStart)
        .to(cResize, { press: 0.78, duration: 0.09 }, tStart + 0.54)
        .call(() => {
          rBox = createLiveSelBox(sticker, "Resize", "is-teal");
          trackedBoxes.add(rBox);
          activeOverlays.push(rBox);
          const r = sticker.getBoundingClientRect();
          chip = showActionChip(r.right, r.bottom - 12, `W ${sizeProxy.w}px`);
          activeOverlays.push(chip);
        }, null, tStart + 0.6)
        .to(
          sticker,
          {
            scale: 1,
            rotation: 0,
            duration: 0.86,
            ease: "back.out(1.45)",
            onUpdate: () => {
              const r = sticker.getBoundingClientRect();
              cResize.p.x = r.right;
              cResize.p.y = r.bottom;
              if (rBox) rBox.place();
              if (chip) chip.moveTo(r.right, r.bottom - 12);
            },
          },
          tStart + 0.64
        )
        .to(
          sizeProxy,
          {
            w: 86,
            duration: 0.86,
            ease: "power2.out",
            onUpdate: () => {
              if (chip) chip.setText(`W ${Math.round(sizeProxy.w)}px`);
            },
          },
          tStart + 0.64
        )
        .to(cResize, { press: 1, duration: 0.12 }, tStart + 1.54)
        .call(() => {
          if (chip) chip.close(0.2);
          if (rBox) {
            trackedBoxes.delete(rBox);
            rBox.remove();
          }
        }, null, tStart + 1.66);
    });

    // Final converge & merge clones back into center
    const endAt = 8.65;
    tl.call(() => {
      const r = wordmark.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      activeClones.forEach((c, i) => {
        gsap.to(c.p, { x: cx, y: cy, duration: 0.56, delay: i * 0.06, ease: "power3.in" });
        gsap.to(c, { alpha: 0, press: 0.5, duration: 0.36, delay: 0.24 + i * 0.06 });
      });
    }, null, endAt)
      .to({}, { duration: 0.8 }, endAt);
  }

  // Wait until the footer wordmark is actually near the center of the screen
  // so it never fires while the user is still watching the CTA above
  const st = ScrollTrigger.create({
    trigger: wordmark,
    scroller: scroller || window,
    start: "top 68%",
    once: true,
    onEnter: () => {
      if (!hasPlayedOnce) runSwarm();
    },
  });

  return function cleanupFooterSwarm() {
    if (st) st.kill();
    cleanupRun();
    applyFinalState();
  };
}
