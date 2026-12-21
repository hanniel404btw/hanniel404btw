// Tools & Daily Stack Stage (.wl-stage + Bobbing Brain Explosion on Scroll + Pack Back Button + Click Brain to Explode + FLIP Morph)
import { navigateWithTransition } from "./transitions.js";
import { assetPath, pagePath } from "./paths.js";

export function initToolsWorkStage() {
  const stage = document.getElementById("wlToolsStage");
  const brainEl = document.getElementById("wlBrain");
  const packBtn = document.getElementById("wlPackBtn");
  const hintEl = document.getElementById("wlBrainHint");
  const scroller = document.getElementById("page-container");
  if (!stage || !brainEl) return () => {};

  // Clear existing pills if remounting via SPA
  stage.querySelectorAll(".wl-b").forEach((el) => el.remove());

  const CIRCLE_APPS = [
    { name: "GitHub", img: assetPath("assets/logos/github.png"), pos: "left:6%;top:22%;", kr: "-6deg", d: "0.4s" },
    { name: "Vercel", img: assetPath("assets/logos/vercel.svg"), pos: "right:7%;top:24%;", kr: "5deg", d: "1.1s" },
    { name: "Netlify", img: assetPath("assets/logos/netlify.png"), pos: "left:8%;top:74%;", kr: "4deg", d: "1.9s" },
    { name: "Claude", img: assetPath("assets/logos/claude.png"), pos: "right:8%;top:74%;", kr: "-5deg", d: "2.6s" },
    { name: "Antigravity", img: assetPath("assets/logos/antigravity.svg"), pos: "left:25%;top:85%;", kr: "6deg", d: "3.3s" },
    { name: "Dribbble", img: assetPath("assets/logos/dribbble.png"), pos: "right:25%;top:85%;", kr: "-4deg", d: "4.1s" },
  ];

  const OVAL_APPS = [
    {
      slug: "figma",
      name: "Figma",
      img: assetPath("assets/logos/figma.svg"),
      pos: "left:11%;top:8%;",
      kr: "-5deg",
      d: "0.0s",
      level: "Daily Driver · 4+ yrs",
      desc: "UI systems, interactive prototypes, component architecture, and layout exploration before writing production code.",
    },
    {
      slug: "gsap",
      name: "GSAP",
      img: assetPath("assets/logos/gsap.svg"),
      pos: "right:11%;top:9%;",
      kr: "4deg",
      d: "0.8s",
      level: "Advanced · Motion",
      desc: "ScrollTrigger choreography, CustomEase curves, FLIP layout morphing, and 60fps interactive timelines.",
    },
    {
      slug: "canva",
      name: "Canva",
      img: assetPath("assets/logos/canva.svg"),
      pos: "left:3%;top:37%;",
      kr: "4deg",
      d: "1.5s",
      level: "Daily Driver · Brand & Visuals",
      desc: "Rapid brand decks, social visuals, moodboards, and graphic compositions when speed and presentation matter.",
    },
    {
      slug: "firebase",
      name: "Firebase",
      img: assetPath("assets/logos/firebase.svg"),
      pos: "right:3%;top:37%;",
      kr: "-4deg",
      d: "1.9s",
      level: "Backend · Auth & Realtime DB",
      desc: "Authentication, Firestore realtime data, cloud hosting, and fast shipping for dynamic web and mobile projects.",
    },
    {
      slug: "react-native",
      name: "React Native",
      img: assetPath("assets/logos/react-native.svg"),
      pos: "left:4%;top:57%;",
      kr: "-3deg",
      d: "2.2s",
      level: "Intermediate · Mobile",
      desc: "Cross-platform mobile apps with tactile gestures, custom spring transitions, and native feel alongside Expo.",
    },
    {
      slug: "notion",
      name: "Notion",
      img: assetPath("assets/logos/notion.svg"),
      pos: "right:4%;top:57%;",
      kr: "3deg",
      d: "2.6s",
      level: "Daily Driver · Systems & Docs",
      desc: "Project hubs, creative briefs, content calendars, design documentation, and keeping chaotic ideas structured.",
    },
    {
      slug: "framer",
      name: "Framer",
      img: assetPath("assets/logos/framer.svg"),
      pos: "left:15%;top:74%;",
      kr: "-3deg",
      d: "2.9s",
      level: "Proficient · Interactive Web",
      desc: "High-craft landing page prototypes, physics-driven UI experiments, and expressive web concepts.",
    },
    {
      slug: "blender",
      name: "Blender",
      img: assetPath("assets/logos/blender.png"),
      pos: "right:15%;top:74%;",
      kr: "5deg",
      d: "3.6s",
      level: "Exploring · 3D",
      desc: "Stylized 3D props, lighting studies, and custom visual renders for web hero scenes.",
    },
  ];

  const allPills = [];

  CIRCLE_APPS.forEach((app) => {
    const el = document.createElement("span");
    el.className = "wl-b is-circle is-packed";
    el.setAttribute("aria-hidden", "true");
    el.style.cssText = `${app.pos}--kr:${app.kr};--d:${app.d};`;
    el.innerHTML = `<img src="${app.img}" alt="" decoding="async" />`;
    stage.appendChild(el);
    allPills.push(el);
  });

  OVAL_APPS.forEach((app) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "wl-b is-oval is-packed";
    btn.style.cssText = `${app.pos}--kr:${app.kr};--d:${app.d};`;
    btn.innerHTML = `<img src="${app.img}" alt="" decoding="async" /><b>${app.name}</b>`;
    btn.addEventListener("click", () => {
      if (!isPacked) expandPillToCenter(app, btn);
    });
    stage.appendChild(btn);
    allPills.push(btn);
  });

  let isPacked = true;
  let isTransitioningPack = false;
  let activeState = null;

  function computeOffsetsToBrain() {
    const bRect = brainEl.getBoundingClientRect();
    const bCx = bRect.left + bRect.width / 2;
    const bCy = bRect.top + bRect.height / 2;
    return allPills.map((el) => {
      const r = el.getBoundingClientRect();
      const curX = Number(gsap.getProperty(el, "x")) || 0;
      const curY = Number(gsap.getProperty(el, "y")) || 0;
      const curScale = Number(gsap.getProperty(el, "scale")) || 1;
      const w = curScale > 0.05 ? r.width / curScale : el.offsetWidth || 56;
      const h = curScale > 0.05 ? r.height / curScale : el.offsetHeight || 48;
      // Compute resting center regardless of current GSAP transform
      const restCx = r.left + r.width / 2 - curX;
      const restCy = r.top + r.height / 2 - curY;
      return {
        el,
        dx: bCx - restCx + (w * 0),
        dy: bCy - restCy + (h * 0),
      };
    });
  }

  // Park all icons inside the brain initially before scroll-trigger fires
  requestAnimationFrame(() => {
    gsap.set(allPills, { x: 0, y: 0, scale: 1, autoAlpha: 0 });
    const offsets = computeOffsetsToBrain();
    offsets.forEach(({ el, dx, dy }) => {
      gsap.set(el, { x: dx, y: dy, scale: 0, autoAlpha: 0 });
    });
    brainEl.classList.add("is-packed-ready");
    if (packBtn) gsap.set(packBtn, { autoAlpha: 0, scale: 0.86, pointerEvents: "none" });
  });

  function explodeFromBrain() {
    if (!isPacked || isTransitioningPack) return;
    isTransitioningPack = true;
    isPacked = false;
    brainEl.classList.remove("is-packed-ready");

    // Measure natural resting positions cleanly
    gsap.set(allPills, { x: 0, y: 0, scale: 1, autoAlpha: 0 });
    const offsets = computeOffsetsToBrain();
    offsets.forEach(({ el, dx, dy }) => {
      gsap.set(el, { x: dx, y: dy, scale: 0.12, autoAlpha: 0 });
    });

    gsap.fromTo(
      brainEl,
      { scale: 0.8, rotate: -10 },
      { scale: 1, rotate: 0, duration: 0.72, ease: "elastic.out(1.1, 0.45)" }
    );

    gsap.to(allPills, {
      x: 0,
      y: 0,
      scale: 1,
      autoAlpha: 1,
      duration: 0.68,
      stagger: { amount: 0.26, from: "random" },
      ease: "back.out(1.68)",
      onStart: () => {
        allPills.forEach((el) => el.classList.remove("is-packed"));
      },
      onComplete: () => {
        isTransitioningPack = false;
      },
    });

    if (hintEl) {
      hintEl.textContent = "Click any named pill floating around the brain to see how I use it.";
    }
    if (packBtn) {
      gsap.to(packBtn, {
        autoAlpha: 1,
        scale: 1,
        duration: 0.38,
        delay: 0.28,
        ease: "back.out(1.8)",
        onStart: () => {
          packBtn.style.pointerEvents = "auto";
        },
      });
    }
  }

  function packIntoBrain() {
    if (isPacked || isTransitioningPack) return;
    if (activeState) closeActive(true);
    isTransitioningPack = true;
    isPacked = true;

    allPills.forEach((el) => el.classList.add("is-packed"));
    if (packBtn) {
      packBtn.style.pointerEvents = "none";
      gsap.to(packBtn, { autoAlpha: 0, scale: 0.85, duration: 0.22, ease: "power2.in" });
    }

    const offsets = computeOffsetsToBrain();
    offsets.forEach(({ el, dx, dy }, idx) => {
      gsap.to(el, {
        x: dx,
        y: dy,
        scale: 0,
        autoAlpha: 0,
        duration: 0.46,
        delay: idx * 0.018,
        ease: "back.in(1.55)",
      });
    });

    gsap.delayedCall(0.36, () => {
      brainEl.classList.add("is-packed-ready");
      gsap.fromTo(
        brainEl,
        { scale: 1.18, rotate: 6 },
        { scale: 1, rotate: 0, duration: 0.6, ease: "elastic.out(1.1, 0.45)" }
      );
      if (hintEl) {
        hintEl.textContent = "All packed up! Click the brain to explode the stack again.";
      }
      isTransitioningPack = false;
    });
  }

  brainEl.addEventListener("click", () => {
    if (isPacked) {
      explodeFromBrain();
    } else {
      gsap.fromTo(
        brainEl,
        { scale: 0.88, rotate: -7 },
        { scale: 1, rotate: 0, duration: 0.55, ease: "elastic.out(1, 0.45)" }
      );
    }
  });

  brainEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      brainEl.click();
    }
  });

  if (packBtn) {
    packBtn.addEventListener("click", packIntoBrain);
  }

  // Explode icons automatically when scrolling into #sec-skills
  const st = ScrollTrigger.create({
    trigger: stage,
    scroller: scroller || window,
    start: "top 64%",
    once: true,
    onEnter: () => {
      explodeFromBrain();
    },
  });

  function expandPillToCenter(app, pillEl) {
    if (activeState || isPacked) return;

    const startRect = pillEl.getBoundingClientRect();
    const openScrollTop = scroller ? scroller.scrollTop : window.scrollY;

    const backdrop = document.createElement("div");
    backdrop.className = "wl-morph-backdrop";
    document.body.appendChild(backdrop);

    const morph = document.createElement("div");
    morph.className = "wl-morph-card";
    morph.setAttribute("role", "dialog");
    morph.setAttribute("aria-modal", "true");
    morph.setAttribute("aria-label", app.name);
    morph.innerHTML = `
      <div class="wl-morph-pill-preview">
        <img src="${app.img}" alt="" />
        <b>${app.name}</b>
      </div>
      <div class="wl-morph-full">
        <button type="button" class="wl-morph-close" aria-label="Close">✕</button>
        <div class="wl-morph-head">
          <div class="wl-morph-icon-box">
            <img src="${app.img}" alt="${app.name}" />
          </div>
          <div>
            <h3>${app.name}</h3>
            <span class="wl-morph-level">${app.level}</span>
          </div>
        </div>
        <p class="wl-morph-desc">${app.desc}</p>
        <div class="wl-morph-actions">
          <a href="${pagePath(`projects/?tool=${encodeURIComponent(app.slug)}`)}" class="wl-morph-cta pla b">
            <span>Explore ${app.name} works</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    `;
    document.body.appendChild(morph);

    const targetW = Math.min(430, window.innerWidth - 32);
    morph.style.width = `${targetW}px`;
    morph.style.height = "auto";
    const fullEl = morph.querySelector(".wl-morph-full");
    const previewEl = morph.querySelector(".wl-morph-pill-preview");
    fullEl.style.opacity = "1";
    fullEl.style.position = "relative";
    const targetH = Math.max(230, morph.offsetHeight);

    pillEl.style.visibility = "hidden";
    gsap.set(backdrop, { opacity: 0 });
    gsap.set(fullEl, { opacity: 0, y: 10 });
    gsap.set(previewEl, { opacity: 1 });

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;

    gsap.set(morph, {
      left: cx,
      top: cy,
      xPercent: -50,
      yPercent: -50,
      x: startRect.left + startRect.width / 2 - cx,
      y: startRect.top + startRect.height / 2 - cy,
      width: startRect.width,
      height: startRect.height,
      borderRadius: 999,
    });

    gsap.to(backdrop, { opacity: 1, duration: 0.32, ease: "power2.out" });
    gsap
      .timeline()
      .to(
        morph,
        {
          x: 0,
          y: 0,
          width: targetW,
          height: targetH,
          borderRadius: 28,
          duration: 0.52,
          ease: "expo.out",
        },
        0
      )
      .to(previewEl, { opacity: 0, scale: 0.9, duration: 0.18, ease: "power2.out" }, 0.06)
      .to(fullEl, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" }, 0.18);

    const onScrollWatch = () => {
      const cur = scroller ? scroller.scrollTop : window.scrollY;
      if (Math.abs(cur - openScrollTop) > 55) closeActive();
    };

    const onKey = (e) => {
      if (e.key === "Escape") closeActive();
    };

    if (scroller) scroller.addEventListener("scroll", onScrollWatch, { passive: true });
    window.addEventListener("scroll", onScrollWatch, { passive: true });
    window.addEventListener("keydown", onKey);

    backdrop.addEventListener("click", () => closeActive());
    morph.querySelector(".wl-morph-close").addEventListener("click", () => closeActive());
    morph.querySelector(".wl-morph-cta").addEventListener("click", (e) => {
      e.preventDefault();
      const href = e.currentTarget.getAttribute("href");
      closeActive(true);
      navigateWithTransition(href);
    });

    activeState = { pillEl, backdrop, morph, fullEl, previewEl, onScrollWatch, onKey, closing: false };
  }

  function closeActive(instant = false) {
    if (!activeState || activeState.closing) return;
    activeState.closing = true;
    const { pillEl, backdrop, morph, fullEl, previewEl, onScrollWatch, onKey } = activeState;

    if (scroller) scroller.removeEventListener("scroll", onScrollWatch);
    window.removeEventListener("scroll", onScrollWatch);
    window.removeEventListener("keydown", onKey);

    function cleanup() {
      pillEl.style.visibility = "visible";
      backdrop.remove();
      morph.remove();
      activeState = null;
    }

    if (instant) {
      cleanup();
      return;
    }

    const endRect = pillEl.getBoundingClientRect();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const pillVisibleInView = !isPacked && endRect.bottom > 0 && endRect.top < window.innerHeight;

    gsap.to(backdrop, { opacity: 0, duration: 0.28, ease: "power2.in" });

    if (pillVisibleInView) {
      gsap.to(fullEl, { opacity: 0, duration: 0.15, ease: "power2.in" });
      gsap.to(previewEl, { opacity: 1, scale: 1, duration: 0.22, delay: 0.12 });
      gsap.to(morph, {
        x: endRect.left + endRect.width / 2 - cx,
        y: endRect.top + endRect.height / 2 - cy,
        width: endRect.width,
        height: endRect.height,
        borderRadius: 999,
        duration: 0.44,
        ease: "expo.inOut",
        onComplete: cleanup,
      });
    } else {
      gsap.to(morph, {
        scale: 0.86,
        opacity: 0,
        duration: 0.22,
        ease: "power2.in",
        onComplete: cleanup,
      });
    }
  }

  return function cleanupToolsStage() {
    if (st) st.kill();
    if (activeState) closeActive(true);
  };
}
