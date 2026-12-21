// Selected-Work-Inspired Tools & Stack Stage (deckerj.com .wl-stage + Bobbing Brain + Circle vs Oval Named Pills + True FLIP Pill-to-Center-Card Morph)
import { navigateWithTransition } from "./transitions.js";

export function initToolsWorkStage() {
  const stage = document.getElementById("wlToolsStage");
  const scroller = document.getElementById("page-container");
  if (!stage) return;

  // Ambient full-circle floating pills (non-clickable)
  const CIRCLE_APPS = [
    { name: "GitHub", img: "assets/logos/github.png", pos: "left:6%;top:22%;", kr: "-6deg", d: "0.4s" },
    { name: "Vercel", img: "assets/logos/vercel.svg", pos: "right:7%;top:24%;", kr: "5deg", d: "1.1s" },
    { name: "Netlify", img: "assets/logos/netlify.png", pos: "left:8%;top:74%;", kr: "4deg", d: "1.9s" },
    { name: "Claude", img: "assets/logos/claude.png", pos: "right:8%;top:74%;", kr: "-5deg", d: "2.6s" },
    { name: "Antigravity", img: "assets/logos/antigravity.svg", pos: "left:26%;top:84%;", kr: "6deg", d: "3.3s" },
    { name: "Dribbble", img: "assets/logos/dribbble.png", pos: "right:26%;top:84%;", kr: "-4deg", d: "4.1s" },
  ];

  // Interactive oval named pills (click to physically morph & expand to center card)
  const OVAL_APPS = [
    {
      slug: "figma",
      name: "Figma",
      img: "assets/logos/figma.svg",
      pos: "left:13%;top:9%;",
      kr: "-5deg",
      d: "0.0s",
      level: "Daily Driver · 4+ yrs",
      desc: "UI systems, interactive prototypes, component architecture, and layout exploration before writing production code.",
    },
    {
      slug: "gsap",
      name: "GSAP",
      img: "assets/logos/gsap.svg",
      pos: "right:13%;top:10%;",
      kr: "4deg",
      d: "0.8s",
      level: "Advanced · Motion",
      desc: "ScrollTrigger choreography, CustomEase curves, FLIP layout morphing, and 60fps interactive timelines.",
    },
    {
      slug: "canva",
      name: "Canva",
      img: "assets/logos/canva.svg",
      pos: "left:4%;top:48%;",
      kr: "4deg",
      d: "1.5s",
      level: "Daily Driver · Brand & Visuals",
      desc: "Rapid brand decks, social visuals, moodboards, and graphic compositions when speed and presentation matter.",
    },
    {
      slug: "react-native",
      name: "React Native",
      img: "assets/logos/react-native.svg",
      pos: "right:4%;top:48%;",
      kr: "-4deg",
      d: "2.2s",
      level: "Intermediate · Mobile",
      desc: "Cross-platform mobile apps with tactile gestures, custom spring transitions, and native feel alongside Expo.",
    },
    {
      slug: "framer",
      name: "Framer",
      img: "assets/logos/framer.svg",
      pos: "left:15%;top:62%;",
      kr: "-3deg",
      d: "2.9s",
      level: "Proficient · Interactive Web",
      desc: "High-craft landing page prototypes, physics-driven UI experiments, and expressive web concepts.",
    },
    {
      slug: "blender",
      name: "Blender",
      img: "assets/logos/blender.png",
      pos: "right:15%;top:62%;",
      kr: "5deg",
      d: "3.6s",
      level: "Exploring · 3D",
      desc: "Stylized 3D props, lighting studies, and custom visual renders for web hero scenes.",
    },
  ];

  CIRCLE_APPS.forEach((app) => {
    const el = document.createElement("span");
    el.className = "wl-b is-circle";
    el.setAttribute("aria-hidden", "true");
    el.style.cssText = `${app.pos}--kr:${app.kr};--d:${app.d};`;
    el.innerHTML = `<img src="${app.img}" alt="" decoding="async" />`;
    stage.appendChild(el);
  });

  OVAL_APPS.forEach((app) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "wl-b is-oval";
    btn.style.cssText = `${app.pos}--kr:${app.kr};--d:${app.d};`;
    btn.innerHTML = `<img src="${app.img}" alt="" decoding="async" /><b>${app.name}</b>`;
    btn.addEventListener("click", () => expandPillToCenter(app, btn));
    stage.appendChild(btn);
  });

  let activeState = null;

  function expandPillToCenter(app, pillEl) {
    if (activeState) return;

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
          <a href="projects.html?tool=${encodeURIComponent(app.slug)}" class="wl-morph-cta pla b">
            <span>Explore ${app.name} works</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    `;
    document.body.appendChild(morph);

    // Measure natural expanded card height
    const targetW = Math.min(430, window.innerWidth - 32);
    morph.style.width = `${targetW}px`;
    morph.style.height = "auto";
    const fullEl = morph.querySelector(".wl-morph-full");
    const previewEl = morph.querySelector(".wl-morph-pill-preview");
    fullEl.style.opacity = "1";
    fullEl.style.position = "relative";
    const targetH = Math.max(230, morph.offsetHeight);

    // Reset to exact pill bounds for seamless morph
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
    const tl = gsap.timeline();
    tl.to(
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
      if (Math.abs(cur - openScrollTop) > 55) {
        closeActive();
      }
    };

    const onKey = (e) => {
      if (e.key === "Escape") closeActive();
    };

    if (scroller) scroller.addEventListener("scroll", onScrollWatch, { passive: true });
    window.addEventListener("scroll", onScrollWatch, { passive: true });
    window.addEventListener("keydown", onKey);

    backdrop.addEventListener("click", closeActive);
    morph.querySelector(".wl-morph-close").addEventListener("click", closeActive);
    morph.querySelector(".wl-morph-cta").addEventListener("click", (e) => {
      e.preventDefault();
      const href = e.currentTarget.getAttribute("href");
      navigateWithTransition(href);
    });

    activeState = { pillEl, backdrop, morph, fullEl, previewEl, onScrollWatch, onKey, closing: false };
  }

  function closeActive() {
    if (!activeState || activeState.closing) return;
    activeState.closing = true;
    const { pillEl, backdrop, morph, fullEl, previewEl, onScrollWatch, onKey } = activeState;

    if (scroller) scroller.removeEventListener("scroll", onScrollWatch);
    window.removeEventListener("scroll", onScrollWatch);
    window.removeEventListener("keydown", onKey);

    const endRect = pillEl.getBoundingClientRect();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const pillVisibleInView = endRect.bottom > 0 && endRect.top < window.innerHeight;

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

    function cleanup() {
      pillEl.style.visibility = "visible";
      backdrop.remove();
      morph.remove();
      activeState = null;
    }
  }
}
