// Home View Controller (Lenis + Hero/Intro choreography + Many Hats + Tools Brain + Manifesto + Loop Annotations)
import { initOdometerLoader } from "./loader.js";
import { initHeroFluidGradient } from "./hero-fluid.js";
import { initManyHats } from "./many-hats.js";
import { initToolsWorkStage } from "./tools-work.js";
import { initFooter } from "./footer.js";
import { initFooterSwarm } from "./footer-swarm.js";
import { initCtaSwarm } from "./cta-swarm.js";
import { assetPath } from "./paths.js";

export function mountHomeView(options = {}) {
  const skipLoader = Boolean(options && options.skipLoader);
  const pageContainer = document.getElementById("page-container");
  if (!pageContainer) return () => {};

  document.body.classList.remove("projects-page", "projects-stack-mode");
  document.body.style.backgroundColor = "";

  // Ensure root-safe asset URLs inside #page-container (in case swapped while URL was /projects/)
  pageContainer.querySelectorAll("img[src^='assets/'], video[src^='assets/'], a[href^='assets/']").forEach((el) => {
    if (el.hasAttribute("src")) el.setAttribute("src", assetPath(el.getAttribute("src")));
    if (el.hasAttribute("poster")) el.setAttribute("poster", assetPath(el.getAttribute("poster")));
    if (el.hasAttribute("href")) el.setAttribute("href", assetPath(el.getAttribute("href")));
  });

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.defaults({ scroller: pageContainer });

  let lenis = null;
  let lenisTicker = null;
  if (typeof Lenis !== "undefined") {
    lenis = new Lenis({
      wrapper: pageContainer,
      content: pageContainer.firstElementChild,
      lerp: 0.1,
    });
    window.hannielLenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    ScrollTrigger.scrollerProxy(pageContainer, {
      scrollTop(value) {
        if (arguments.length) {
          lenis.scrollTo(value, { immediate: true });
        }
        return pageContainer.scrollTop;
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
      },
      pinType: "transform",
    });

    lenisTicker = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(lenisTicker);
    gsap.ticker.lagSmoothing(0);
  }

  if (skipLoader) {
    const loaderEl = document.getElementById("loader-screen");
    if (loaderEl) loaderEl.style.display = "none";
    window.__hannielSkipIntro = true;
    window.__hannielLoaderDone = true;
    window.dispatchEvent(new CustomEvent("hanniel:loader-done"));
  } else {
    initOdometerLoader();
  }

  const cleanups = [];
  cleanups.push(initHeroFluidGradient());
  cleanups.push(initManyHats());
  cleanups.push(initToolsWorkStage());
  cleanups.push(initFooter());
  cleanups.push(initFooterSwarm());
  cleanups.push(initCtaSwarm());

  // 1. Hero Screen Card -> Fullscreen Expansion -> Centered Intro 1 -> Centered Intro 2 (zero scroll-up)
  (function initHeroAndCenteredIntros() {
    const track = document.getElementById("hero-track");
    const screenCard = document.getElementById("hero-screen-card");
    const ctaRow = document.getElementById("hero-cta-row");
    const portfolioHead = document.getElementById("hero-portfolio-head");
    const heroLoopNote = document.getElementById("hero-loop-note");
    const scrollContinue = document.getElementById("hero-scroll-continue");
    const glyphsEl = document.getElementById("hero-glyphs");
    const taskbar = document.getElementById("app-taskbar");
    const part1 = document.getElementById("intro-part1");
    const part2 = document.getElementById("intro-part2");
    const avatarPill = document.getElementById("intro1-avatar-pill");

    if (taskbar) {
      gsap.set(taskbar, { opacity: 0, y: 24, scale: 0.9, pointerEvents: "none" });
    }
    if (!track || !screenCard || !part1 || !part2) return;

    [part1, part2].forEach((box) => {
      box.querySelectorAll(".intro-sweep-txt").forEach((el) => {
        if (el.querySelector(".intro-ch")) return;
        const txt = el.textContent;
        el.innerHTML = txt
          .split("")
          .map((c) => `<span class="intro-ch">${c === " " ? "&nbsp;" : c}</span>`)
          .join("");
      });
    });

    const sweepChars = (box) => {
      const chars = box.querySelectorAll(".intro-ch");
      if (!chars.length) return;
      gsap.fromTo(
        chars,
        { color: "#9a9890" },
        {
          color: () => getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#111111",
          stagger: 0.022,
          duration: 0.34,
          ease: "power1.out",
          overwrite: "auto",
        }
      );
    };

    gsap.set(part1, { autoAlpha: 0, scale: 0.92, filter: "blur(10px)" });
    gsap.set(part2, { autoAlpha: 0, scale: 0.92, filter: "blur(10px)" });

    let taskbarShown = false;
    let part1Swept = false;
    let part2Swept = false;

    const showTaskbar = (show) => {
      if (!taskbar || show === taskbarShown) return;
      taskbarShown = show;
      gsap.to(taskbar, {
        opacity: show ? 1 : 0,
        y: show ? 0 : 24,
        scale: show ? 1 : 0.9,
        duration: show ? 0.42 : 0.24,
        ease: show ? "back.out(1.7)" : "power2.in",
        onStart: () => {
          taskbar.style.pointerEvents = show ? "auto" : "none";
        },
      });
    };

    const drawLoopArrow = (noteEl) => {
      if (!noteEl) return;
      const path = noteEl.querySelector("path.loop-arrow-path");
      const head = noteEl.querySelector("path.loop-arrow-head");
      const label = noteEl.querySelector(".hand-loop-txt");
      if (label) {
        gsap.fromTo(label, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" });
      }
      if (path && path.getTotalLength) {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, { strokeDashoffset: 0, duration: 0.72, delay: 0.14, ease: "power2.inOut" });
      }
      if (head && head.getTotalLength) {
        const hLen = head.getTotalLength();
        gsap.set(head, { strokeDasharray: hLen, strokeDashoffset: hLen });
        gsap.to(head, { strokeDashoffset: 0, duration: 0.26, delay: 0.74, ease: "power2.out" });
      }
    };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        onUpdate: (self) => {
          const p = self.progress;
          showTaskbar(p >= 0.28);

          if (p >= 0.31 && !part1Swept) {
            part1Swept = true;
            sweepChars(part1);
            if (avatarPill) {
              gsap.fromTo(
                avatarPill,
                { width: 0, opacity: 0 },
                { width: "2.35em", opacity: 1, duration: 0.6, ease: "back.out(1.4)" }
              );
            }
            gsap.fromTo(
              part1.querySelectorAll(".intro1-oval-accent"),
              { width: 0, opacity: 0 },
              { width: "1.9em", opacity: 1, duration: 0.5, stagger: 0.08, ease: "back.out(1.5)" }
            );
            // Trigger "creative coder" live selection + animated gradient edit sequence
            window.dispatchEvent(new CustomEvent("hanniel:edit-creative-coder", { detail: { active: true } }));
            if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
              const ccText = document.getElementById("intro1-creative-coder");
              const ccBox = document.getElementById("intro1-cc-box");
              const ccBadge = document.getElementById("intro1-cc-badge");
              if (ccText && ccBox) {
                setTimeout(() => {
                  gsap.to(ccBox, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(1.8)" });
                  if (ccBadge) gsap.to(ccBadge, { opacity: 1, y: 0, duration: 0.24, delay: 0.06 });
                  setTimeout(() => ccText.classList.add("is-gradient"), 260);
                }, 420);
              }
            }
          } else if (p < 0.24) {
            part1Swept = false;
            window.dispatchEvent(new CustomEvent("hanniel:edit-creative-coder", { detail: { active: false } }));
            if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
              const ccText = document.getElementById("intro1-creative-coder");
              const ccBox = document.getElementById("intro1-cc-box");
              const ccBadge = document.getElementById("intro1-cc-badge");
              if (ccText) ccText.classList.remove("is-gradient");
              if (ccBox) gsap.set(ccBox, { opacity: 0, scale: 0.92 });
              if (ccBadge) gsap.set(ccBadge, { opacity: 0, y: 4 });
            }
          }

          // Sync Figma Fill popover fade-away with Intro Part 1 scroll exit (both up and down!)
          const pop = document.querySelector(".figma-fill-popover");
          if (pop) {
            if (p >= 0.56 || p < 0.24) {
              const exitT = p >= 0.56 ? Math.min(1, (p - 0.56) / 0.12) : Math.min(1, (0.24 - p) / 0.08);
              const inv = Math.max(0, 1 - exitT);
              pop.style.opacity = String(inv);
              pop.style.transform = `scale(${(1 + exitT * 0.07).toFixed(3)})`;
              pop.style.filter = `blur(${(exitT * 10).toFixed(1)}px)`;
              if (exitT >= 0.98) {
                window.dispatchEvent(new CustomEvent("hanniel:dismiss-cc-popover"));
              }
            }
          }

          if (p >= 0.62 && !part2Swept) {
            part2Swept = true;
            window.dispatchEvent(new CustomEvent("hanniel:dismiss-cc-popover"));
            sweepChars(part2);
            drawLoopArrow(document.getElementById("intro2-loop-note"));
          } else if (p < 0.54) {
            part2Swept = false;
          }

          part1.style.pointerEvents = p >= 0.3 && p < 0.6 ? "auto" : "none";
          part2.style.pointerEvents = p >= 0.6 ? "auto" : "none";
          if (ctaRow) ctaRow.style.pointerEvents = p < 0.14 ? "auto" : "none";
        },
      },
    });

    tl.to(
      [portfolioHead, heroLoopNote, scrollContinue, glyphsEl].filter(Boolean),
      {
        opacity: 0,
        y: -26,
        duration: 0.24,
        ease: "power2.out",
      },
      0
    )
      .to(
        ctaRow,
        {
          scale: 0.72,
          y: 40,
          opacity: 0,
          duration: 0.22,
          ease: "power2.in",
        },
        0
      )
      .to(
        screenCard,
        {
          width: "100vw",
          height: "100svh",
          borderRadius: "0px 0px 0px 0px",
          borderWidth: 0,
          duration: 0.3,
          ease: "power2.inOut",
        },
        0.02
      )
      .to(
        part1,
        {
          autoAlpha: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.14,
          ease: "power2.out",
        },
        0.31
      )
      .to(
        part1,
        {
          autoAlpha: 0,
          scale: 1.07,
          filter: "blur(10px)",
          duration: 0.14,
          ease: "power2.in",
        },
        0.56
      )
      .to(
        part2,
        {
          autoAlpha: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.15,
          ease: "power2.out",
        },
        0.62
      )
      .to({}, { duration: 0.23 }, 0.77);

    // Hero entrance + handwritten loop-di-loop arrow draw-in
    const playEntrance = () => {
      if (portfolioHead) {
        gsap.fromTo(portfolioHead, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: "power3.out", delay: 0.12 });
      }
      if (screenCard) {
        gsap.fromTo(screenCard, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.22 });
      }
      if (scrollContinue) {
        gsap.to(scrollContinue, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", delay: 0.55 });
      }
      if (heroLoopNote) {
        gsap.delayedCall(0.45, () => drawLoopArrow(heroLoopNote));
      }
    };

    if (window.__hannielLoaderDone) playEntrance();
    else window.addEventListener("hanniel:loader-done", playEntrance, { once: true });

    // Any other handwritten loop-di-loop notes in the page draw when scrolled into view
    pageContainer.querySelectorAll(".hand-loop-note[data-scroll-draw]").forEach((note) => {
      ScrollTrigger.create({
        trigger: note,
        start: "top 82%",
        once: true,
        onEnter: () => drawLoopArrow(note),
      });
    });

    // Physics cloth-wave Ghana flag inside the rigid oval pill (with hover gust + pointer ripple)
    const ghanaPill = document.getElementById("intro1-ghana-pill");
    const ghanaCanvas = document.getElementById("ghana-flag-canvas");
    if (ghanaPill && ghanaCanvas) {
      const ctx = ghanaCanvas.getContext("2d");
      const W = 180;
      const H = 100;
      ghanaCanvas.width = W;
      ghanaCanvas.height = H;

      // Pre-render crisp Ghana flag texture (Red, Gold, Green + 5-point Black Star)
      const tex = document.createElement("canvas");
      tex.width = W;
      tex.height = H;
      const tctx = tex.getContext("2d");
      const stripeH = H / 3;
      tctx.fillStyle = "#CE1126";
      tctx.fillRect(0, 0, W, stripeH + 1);
      tctx.fillStyle = "#FCD116";
      tctx.fillRect(0, stripeH, W, stripeH + 1);
      tctx.fillStyle = "#006B3F";
      tctx.fillRect(0, stripeH * 2, W, stripeH + 1);

      // Centered 5-point Black Star
      const cx = W / 2;
      const cy = H / 2;
      const outerR = stripeH * 0.44;
      const innerR = outerR * 0.39;
      tctx.fillStyle = "#000000";
      tctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r;
        if (i === 0) tctx.moveTo(px, py);
        else tctx.lineTo(px, py);
      }
      tctx.closePath();
      tctx.fill();

      let phase = 0;
      let hovering = false;
      let gust = 0;
      let targetGust = 0;
      let pointerU = 0.5;
      let rippleAmp = 0;
      let ripplePhase = 0;
      let rafId = 0;
      let active = true;

      const onEnter = () => {
        hovering = true;
        targetGust = 1;
        rippleAmp = 1;
      };
      const onMove = (e) => {
        const r = ghanaPill.getBoundingClientRect();
        if (r.width > 0) pointerU = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
        rippleAmp = Math.min(1.25, rippleAmp + 0.14);
      };
      const onLeave = () => {
        hovering = false;
        targetGust = 0;
      };

      ghanaPill.addEventListener("pointerenter", onEnter);
      ghanaPill.addEventListener("pointermove", onMove);
      ghanaPill.addEventListener("pointerleave", onLeave);
      ghanaPill.addEventListener("click", () => {
        rippleAmp = 1.5;
      });

      function renderFlag() {
        if (!active || !ghanaCanvas.isConnected) return;
        rafId = requestAnimationFrame(renderFlag);

        // Skip drawing while Intro Part 1 is hidden to save battery
        if (part1 && parseFloat(getComputedStyle(part1).opacity) < 0.04) return;

        gust += (targetGust - gust) * 0.08;
        rippleAmp *= 0.94;
        phase += 0.065 + gust * 0.075;
        ripplePhase += 0.18;

        const baseAmp = 5.2 + gust * 4.4;
        const padY = 12;

        ctx.clearRect(0, 0, W, H);
        // Overscan fill so wave troughs never expose blank corners
        ctx.fillStyle = "#CE1126";
        ctx.fillRect(0, 0, W, H * 0.4);
        ctx.fillStyle = "#006B3F";
        ctx.fillRect(0, H * 0.6, W, H * 0.4);

        const sliceW = 4;
        for (let x = 0; x < W; x += sliceW) {
          const u = x / W;
          // Cloth anchored slightly more on left, freer flutter toward right
          const pin = 0.35 + 0.65 * u;
          const primary = Math.sin(u * Math.PI * 2.6 - phase);
          const secondary = Math.sin(u * Math.PI * 5.2 - phase * 1.45) * 0.28;
          const dist = Math.abs(u - pointerU);
          const ripple = Math.exp(-dist * 7) * Math.sin(dist * 24 - ripplePhase) * rippleAmp * 5.5;

          const dy = (primary + secondary) * baseAmp * pin + ripple;
          // Slope derivative for realistic cloth fold lighting/shading
          const slope = Math.cos(u * Math.PI * 2.6 - phase) * pin;

          ctx.drawImage(tex, x, 0, sliceW, H, x, dy - padY * 0.25, sliceW, H + padY * 0.5);

          // Specular highlight on wave crest, soft shadow in trough
          if (slope > 0.05) {
            ctx.fillStyle = `rgba(255, 255, 255, ${(slope * (0.22 + gust * 0.12)).toFixed(3)})`;
            ctx.fillRect(x, 0, sliceW, H);
          } else if (slope < -0.05) {
            ctx.fillStyle = `rgba(0, 0, 0, ${(-slope * (0.24 + gust * 0.1)).toFixed(3)})`;
            ctx.fillRect(x, 0, sliceW, H);
          }
        }
      }
      rafId = requestAnimationFrame(renderFlag);

      cleanups.push(() => {
        active = false;
        if (rafId) cancelAnimationFrame(rafId);
        ghanaPill.removeEventListener("pointerenter", onEnter);
        ghanaPill.removeEventListener("pointermove", onMove);
        ghanaPill.removeEventListener("pointerleave", onLeave);
      });
    }
  })();

  // 2. Hero 3D Parallax Floating Texts (paused when offscreen)
  (function initHeroGlyphs() {
    const host = document.getElementById("hero-glyphs");
    const hero = document.getElementById("dj-hero");
    if (!host || !hero) return;

    host.innerHTML = "";
    const WORDS = [
      "404", "UI", "motion", "accra", "gsap", "craft", "tactile", "figma",
      "code", "taste", "playful", "pixel", "◇", "○", "✦", "Δ", "sketch", "ship",
    ];

    const layers = [0, 1, 2].map((d) => {
      const l = document.createElement("div");
      l.className = "gl";
      l.dataset.d = String(d);
      host.appendChild(l);
      return l;
    });

    let seed = 404;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const arc = [-28, 208];
    const span = arc[1] - arc[0];
    WORDS.forEach((txt, n) => {
      const a = ((arc[0] + span * ((n * 0.618034) % 1) + (rand() * 10 - 5)) * Math.PI) / 180;
      const d = n % 3;
      const dist = 0.82 + rand() * 0.3;
      const s = document.createElement("span");
      const x = Math.cos(a) * 52 * dist;
      const y = Math.sin(a) * 44 * dist;
      const T = 11 + rand() * 5 + d * 1.5;
      s.textContent = txt;
      if (txt.length < 3 && /[◇○✦Δ]/.test(txt)) s.className = "sh";
      s.style.cssText = `--x:${x.toFixed(1)}vw;--y:${y.toFixed(1)}vh;--r:${(rand() * 24 - 12).toFixed(1)}deg;--t:${T.toFixed(1)}s;--d:${
        n < 12 ? (n * 0.16).toFixed(2) : (1.2 + rand() * T).toFixed(2)
      }s;--fs:${[13, 15, 18][d]}px;--gc:${["rgba(17,17,17,0.22)", "rgba(17,17,17,0.34)", "rgba(17,17,17,0.48)"][d]}`;
      layers[d].appendChild(s);
    });

    let mx = 0;
    let my = 0;
    let gx = 0;
    let gy = 0;
    let inView = true;
    let rafId = 0;

    const onPointerMove = (e) => {
      if (!inView) return;
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    function tick() {
      if (!inView) {
        rafId = 0;
        return;
      }
      if (Math.abs(mx - gx) > 0.0005 || Math.abs(my - gy) > 0.0005) {
        gx += (mx - gx) * 0.06;
        gy += (my - gy) * 0.06;
        layers.forEach((l, d) => {
          const k = (d + 1) * 14;
          l.style.transform = `translate3d(${(-gx * k * 1.6).toFixed(2)}px, ${(-gy * k).toFixed(2)}px, 0)`;
        });
      }
      rafId = requestAnimationFrame(tick);
    }

    let io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0] ? entries[0].isIntersecting : true;
          host.style.animationPlayState = inView ? "running" : "paused";
          if (inView && !rafId) rafId = requestAnimationFrame(tick);
        },
        { threshold: 0.01 }
      );
      io.observe(hero);
    }

    rafId = requestAnimationFrame(tick);
    cleanups.push(() => {
      inView = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (io) io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    });
  })();

  // 3. Smooth Page Background Color Transition per Section
  (function initSectionBgTransitions() {
    const sheet = document.getElementById("story-sheet-card");
    if (!sheet) return;
    const DARK_MAP = {
      "#eef0ff": "#171b2a",
      "#f5f3ee": "#141518",
      "#ece9e1": "#1a1c22",
    };
    const resolveBg = (raw) =>
      document.documentElement.getAttribute("data-theme") === "dark" ? DARK_MAP[raw] || "#141518" : raw;
    Array.from(pageContainer.querySelectorAll("[data-bg]")).forEach((sec) => {
      const color = sec.getAttribute("data-bg");
      ScrollTrigger.create({
        trigger: sec,
        start: "top 55%",
        end: "bottom 55%",
        onEnter: () => gsap.to(sheet, { backgroundColor: resolveBg(color), duration: 0.65, ease: "power2.out" }),
        onEnterBack: () => gsap.to(sheet, { backgroundColor: resolveBg(color), duration: 0.65, ease: "power2.out" }),
      });
    });
  })();

  // 4. Hero "copy email" quick action
  (function initHeroCopyEmail() {
    const btn = document.getElementById("hero-copy-email");
    if (!btn) return;
    const label = btn.querySelector("span:last-child");
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("hanniel404btw@gmail.com");
      } catch (_) {}
      if (label) {
        const prev = label.textContent;
        label.textContent = "copied!";
        setTimeout(() => {
          label.textContent = prev;
        }, 1800);
      }
    });
  })();

  // 5. Deep-link scroll: ?#hash or session handoff from the menu
  (function initHashScroll() {
    const go = (hash) => {
      const id = decodeURIComponent(String(hash || "").replace(/^#/, ""));
      const el = id && document.getElementById(id);
      if (!el) return false;
      requestAnimationFrame(() => {
        const y = el.getBoundingClientRect().top + pageContainer.scrollTop - 8;
        if (window.hannielLenis) window.hannielLenis.scrollTo(y, { immediate: true });
        else pageContainer.scrollTop = y;
      });
      return true;
    };
    let pending = null;
    try {
      pending = sessionStorage.getItem("hanniel_scroll_to");
      sessionStorage.removeItem("hanniel_scroll_to");
    } catch (_) {}
    const hash = pending || window.location.hash;
    if (hash) {
      setTimeout(() => go(hash), 240);
    }
    window.__hannielScrollToHash = go;
  })();

  // 6. Auto grey-to-black text reveal below the hero
  gsap.utils.toArray(".dj-craft .color-sweep, .dj-skills-sec .color-sweep, .dj-ai-sec .color-sweep").forEach((el) => {
    const txt = el.textContent;
    el.innerHTML = txt
      .split("")
      .map((c) => `<span class="sweep-ch">${c === " " ? "&nbsp;" : c}</span>`)
      .join("");
    const chars = el.querySelectorAll(".sweep-ch");
    gsap.fromTo(
      chars,
      { color: "#8c8c87" },
      {
        color: "#111111",
        stagger: 0.035,
        duration: 0.45,
        ease: "power1.out",
        scrollTrigger: {
          trigger: el,
          start: "top 75%",
          toggleActions: "play none none none",
        },
      }
    );
  });

  pageContainer.querySelectorAll(".aic, .lp").forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      scroller: pageContainer,
      start: "top 86%",
      onEnter: () => el.classList.add("in"),
    });
  });

  // 7. Chapter 01 Interactive Manifesto Pills
  (function initCh1Manifesto() {
    const actionPill = document.getElementById("ch1-action-pill");
    const actionInner = document.getElementById("ch1-action-inner");
    const negWrap = document.getElementById("ch1-neg-wrap");
    const negEl = document.getElementById("ch1-neg");
    const notWrap = document.getElementById("ch1-not-wrap");
    const notEl = document.getElementById("ch1-not");
    const boringPill = document.getElementById("ch1-pill-boring");
    const predictablePill = document.getElementById("ch1-pill-predictable");
    if (!actionPill || !actionInner || !negEl || !notWrap || !notEl || !boringPill || !predictablePill) return;

    const ACTION_STATES = [
      { word: "create", img: assetPath("assets/Paintbrush.png") },
      { word: "design", img: assetPath("assets/Artist Palette.gif") },
      { word: "cook", img: assetPath("assets/Brain.gif") },
      { word: "write", img: assetPath("assets/Writing Hand Dark Skin Tone.gif") },
      { word: "animate", img: assetPath("assets/Clapper Board.gif") },
      { word: "code", img: assetPath("assets/Keyboard.png") },
    ];

    const TOGGLE_CONFIG = {
      boring: {
        neg: { word: "boring", img: assetPath("assets/Face-Vomiting.gif") },
        pos: { word: "amazing", img: assetPath("assets/Star-Struck.gif") },
      },
      predictable: {
        neg: { word: "predictable", img: assetPath("assets/Unamused Face.gif") },
        pos: { word: "original", img: assetPath("assets/Smiling Face with Sunglasses.gif") },
      },
    };

    [...ACTION_STATES.map((s) => s.img), TOGGLE_CONFIG.boring.pos.img, TOGGLE_CONFIG.predictable.pos.img].forEach((src) => {
      const im = new Image();
      im.src = src;
    });

    function splitToChars(word) {
      return word
        .split("")
        .map((ch) => `<span class="ch1-ch">${ch === " " ? "&nbsp;" : ch}</span>`)
        .join("");
    }

    [actionInner, boringPill.querySelector(".ch1-word-inner"), predictablePill.querySelector(".ch1-word-inner")].forEach((el) => {
      if (el) el.innerHTML = splitToChars(el.textContent.trim());
    });

    function transitionPill(pillEl, nextData, onDone) {
      const emojiEl = pillEl.querySelector(".ch1-emoji");
      const wordInner = pillEl.querySelector(".ch1-word-inner");
      const oldChars = wordInner.querySelectorAll(".ch1-ch");

      gsap.to(emojiEl, {
        scale: 0,
        rotate: -18,
        opacity: 0,
        duration: 0.16,
        ease: "back.in(2)",
        onComplete: () => {
          emojiEl.src = nextData.img;
          gsap.fromTo(
            emojiEl,
            { scale: 0, rotate: -14, opacity: 0 },
            { scale: 1, rotate: 0, opacity: 1, duration: 0.36, ease: "back.out(2.4)" }
          );
        },
      });

      gsap.to(oldChars, {
        yPercent: -120,
        opacity: 0,
        duration: 0.18,
        stagger: 0.018,
        ease: "power2.in",
        onComplete: () => {
          const startW = pillEl.getBoundingClientRect().width;
          pillEl.style.width = "auto";
          wordInner.innerHTML = splitToChars(nextData.word);
          const targetW = pillEl.getBoundingClientRect().width;
          pillEl.style.width = `${startW}px`;

          gsap.to(pillEl, {
            width: targetW,
            duration: 0.38,
            ease: "power3.out",
            onComplete: () => {
              pillEl.style.width = "auto";
            },
          });

          const newChars = wordInner.querySelectorAll(".ch1-ch");
          gsap.fromTo(
            newChars,
            { yPercent: 120, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.32,
              stagger: 0.024,
              ease: "power3.out",
              onComplete: () => {
                if (onDone) onDone();
              },
            }
          );
        },
      });
    }

    let actionIdx = 0;
    let cycleTimer = null;
    let autoStartTimer = null;
    let actionAnimating = false;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const part2Container = document.getElementById("intro-part2");

    function advanceActionVerb(force = false) {
      if (actionAnimating) return;
      if (!force && part2Container) {
        const st = getComputedStyle(part2Container);
        if (st.visibility === "hidden" || parseFloat(st.opacity) < 0.6) return;
        const r = part2Container.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
      }
      actionAnimating = true;
      actionIdx = (actionIdx + 1) % ACTION_STATES.length;
      transitionPill(actionPill, ACTION_STATES[actionIdx], () => {
        actionAnimating = false;
      });
    }

    function startActionCycle(delayMs = 1750) {
      clearInterval(cycleTimer);
      cycleTimer = setInterval(advanceActionVerb, delayMs);
    }

    autoStartTimer = setTimeout(() => {
      startActionCycle(1750);
    }, 2200);

    cleanups.push(() => {
      clearInterval(cycleTimer);
      clearTimeout(autoStartTimer);
    });

    actionPill.addEventListener("mouseenter", () => {
      if (isCoarsePointer) return;
      clearTimeout(autoStartTimer);
      startActionCycle(1750);
    });
    actionPill.addEventListener("mouseleave", () => startActionCycle(2100));
    actionPill.addEventListener("click", () => advanceActionVerb(true));
    actionPill.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        advanceActionVerb(true);
      }
    });

    const toggleState = { boring: false, predictable: false };
    let currentNeg = "aren't";
    let currentNotVisible = false;

    function updateGrammarWords() {
      const nextNeg = toggleState.boring ? "are" : "aren't";
      const nextNotVisible = toggleState.boring && !toggleState.predictable;

      if (nextNeg !== currentNeg) {
        currentNeg = nextNeg;
        gsap.to(negEl, {
          yPercent: -110,
          opacity: 0,
          duration: 0.18,
          ease: "power2.in",
          onComplete: () => {
            const startW = negWrap.getBoundingClientRect().width;
            negWrap.style.width = "auto";
            negEl.textContent = nextNeg;
            negEl.classList.toggle("is-positive", nextNeg === "are");
            const targetW = negWrap.getBoundingClientRect().width;
            negWrap.style.width = `${startW}px`;
            gsap.to(negWrap, {
              width: targetW,
              duration: 0.34,
              ease: "power3.out",
              onComplete: () => {
                negWrap.style.width = "auto";
              },
            });
            gsap.fromTo(negEl, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.28, ease: "power3.out" });
          },
        });
      }

      if (nextNotVisible !== currentNotVisible) {
        currentNotVisible = nextNotVisible;
        if (nextNotVisible) {
          notWrap.style.width = "auto";
          const targetW = notWrap.scrollWidth;
          notWrap.style.width = "0px";
          gsap.to(notWrap, {
            width: targetW,
            opacity: 1,
            margin: "0 0.02em",
            duration: 0.34,
            ease: "power3.out",
            onComplete: () => {
              notWrap.style.width = "auto";
            },
          });
          gsap.fromTo(notEl, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: "power3.out" });
        } else {
          const startW = notWrap.getBoundingClientRect().width;
          notWrap.style.width = `${startW}px`;
          gsap.to(notEl, { yPercent: -100, opacity: 0, duration: 0.18, ease: "power2.in" });
          gsap.to(notWrap, {
            width: 0,
            opacity: 0,
            margin: "0 -0.12em",
            duration: 0.3,
            ease: "power3.inOut",
          });
        }
      }
    }

    function celebrateConfetti(pillEl, isDouble) {
      const rect = pillEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const count = isDouble ? 44 : 26;
      const palette = ["#3b5bdb", "#12b886", "#fcc419", "#ef2583", "#7950f2", "#38bdf8", "#4ade80"];
      for (let i = 0; i < count; i++) {
        const p = document.createElement("span");
        p.className = "ch1-confetti-piece";
        p.style.background = palette[i % palette.length];
        p.style.left = `${cx}px`;
        p.style.top = `${cy}px`;
        p.style.width = `${7 + Math.random() * 6}px`;
        p.style.height = `${5 + Math.random() * 5}px`;
        document.body.appendChild(p);
        const ang = -Math.PI + Math.random() * Math.PI * 2;
        const spread = (isDouble ? 130 : 85) + Math.random() * 110;
        const dx = Math.cos(ang) * spread;
        const dy = Math.sin(ang) * spread - 40;
        gsap
          .timeline({ onComplete: () => p.remove() })
          .to(p, {
            x: dx,
            y: dy,
            rotation: (Math.random() - 0.5) * 420,
            duration: 0.65 + Math.random() * 0.25,
            ease: "power3.out",
          })
          .to(p, { opacity: 0, scale: 0.5, duration: 0.55, ease: "power2.out" }, "-=0.25");
      }
    }

    function wireTogglePill(pillEl, key) {
      const cfg = TOGGLE_CONFIG[key];
      pillEl.addEventListener("click", () => {
        toggleState[key] = !toggleState[key];
        const isPos = toggleState[key];
        pillEl.setAttribute("aria-pressed", String(isPos));
        pillEl.classList.toggle("is-positive", isPos);

        gsap
          .timeline()
          .to(pillEl, { scale: 0.92, duration: 0.09, ease: "power2.in" })
          .to(pillEl, { scale: 1.05, duration: 0.18, ease: "back.out(2)" })
          .to(pillEl, { scale: 1, duration: 0.18, ease: "power2.out" });

        transitionPill(pillEl, isPos ? cfg.pos : cfg.neg);
        updateGrammarWords();

        const positiveCount = (toggleState.boring ? 1 : 0) + (toggleState.predictable ? 1 : 0);
        if (isPos) celebrateConfetti(pillEl, positiveCount === 2);
        window.dispatchEvent(
          new CustomEvent("hanniel:ch1-state", {
            detail: { positiveCount, bothPositive: positiveCount === 2 },
          })
        );
      });
    }

    wireTogglePill(boringPill, "boring");
    wireTogglePill(predictablePill, "predictable");

    [actionPill, boringPill, predictablePill].forEach((pillEl) => {
      let wiggleLoop = null;
      let isHovered = false;

      pillEl.addEventListener("mouseenter", () => {
        isHovered = true;
        gsap.to(pillEl, { scale: 1.08, duration: 0.25, ease: "back.out(2)" });
        if (wiggleLoop) wiggleLoop.kill();
        wiggleLoop = gsap.timeline({ repeat: -1, repeatDelay: 1 });
        wiggleLoop
          .to(pillEl, { rotation: -3.5, duration: 0.1, ease: "sine.inOut" })
          .to(pillEl, { rotation: 3.5, duration: 0.12, ease: "sine.inOut" })
          .to(pillEl, { rotation: -2, duration: 0.1, ease: "sine.inOut" })
          .to(pillEl, { rotation: 0, duration: 0.12, ease: "sine.out" });
      });

      pillEl.addEventListener("pointerdown", () => {
        gsap.to(pillEl, { scale: 0.91, duration: 0.08, ease: "power2.in", overwrite: "auto" });
      });

      pillEl.addEventListener("pointerup", () => {
        gsap
          .timeline()
          .to(pillEl, { scale: 1.12, duration: 0.16, ease: "back.out(2.2)" })
          .to(pillEl, { scale: isHovered ? 1.08 : 1, duration: 0.18, ease: "power2.out" });
      });

      pillEl.addEventListener("mouseleave", () => {
        isHovered = false;
        if (wiggleLoop) {
          wiggleLoop.kill();
          wiggleLoop = null;
        }
        gsap.to(pillEl, { scale: 1, rotation: 0, duration: 0.24, ease: "power2.out" });
      });
    });
  })();

  if (window.__hannielSetStoryMode) {
    window.__hannielSetStoryMode(false);
  }
  ScrollTrigger.refresh();

  return function unmountHomeView() {
    cleanups.forEach((fn) => {
      if (typeof fn === "function") fn();
    });
    ScrollTrigger.getAll().forEach((st) => st.kill());
    if (lenisTicker) gsap.ticker.remove(lenisTicker);
    if (lenis) lenis.destroy();
    window.hannielLenis = null;
    window.__hannielScrollToHash = null;
    const backTop = document.getElementById("footer-back-top");
    if (backTop) backTop.classList.remove("is-visible");
  };
}
