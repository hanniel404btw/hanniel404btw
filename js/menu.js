// Trapdoor Off-Canvas Menu (2x2 Grid, Right-Aligned Process & About, Drop Interest Pills Commented Out)
import { navigateWithTransition } from "./transitions.js";

const LEFT_ITEMS = [
  {
    label: "Home",
    href: "index.html",
    personality: "handwriting",
    tag: "01 / index",
    previewTitle: "404 & cream minimalism",
  },
  {
    label: "Projects",
    href: "projects.html",
    personality: "gothic",
    tag: "02 / infinite map",
    previewTitle: "Chubbitz, Paper & Type",
  },
];

const RIGHT_ITEMS = [
  {
    label: "About",
    href: "about.html",
    personality: "bubbly",
    tag: "03 / brainstorm",
    previewTitle: "notes, doodles & tools",
  },
];

const ALL_ITEMS = [...LEFT_ITEMS, ...RIGHT_ITEMS];

/*
const INTEREST_PILLS = [
  { label: "the chubbitz", href: "projects.html" },
  { label: "playful paper", href: "projects.html" },
  { label: "swiss grids", href: "index.html" },
  { label: "gsap motion", href: "process.html" },
  { label: "sketchbook", href: "about.html" },
  { label: "404 moods", href: "index.html" },
  { label: "typography", href: "about.html" },
];
*/

function splitChars(text) {
  return text
    .split("")
    .map((ch) => `<span class="menu-ch-mask"><span class="menu-ch">${ch === " " ? "&nbsp;" : ch}</span></span>`)
    .join("");
}

function renderLinkItem(item, idx) {
  const charsHtml = splitChars(item.label);
  return `
    <a
      href="${item.href}"
      class="menu-link-item"
      data-index="${idx}"
      data-personality="${item.personality}"
    >
      <span class="menu-link-mask">
        <span class="menu-link-stack">
          <span class="menu-link-base">${charsHtml}</span>
          <span class="menu-link-alt">${charsHtml}</span>
        </span>
      </span>
      <span class="menu-link-meta">${item.tag}</span>
    </a>
  `;
}

export function initMenuDrawer() {
  const pageContainer = document.getElementById("page-container");
  if (!pageContainer) return;

  let menuEl = document.getElementById("trapdoor-menu");
  let previewFloat = document.getElementById("menu-preview-float");

  if (!menuEl) {
    menuEl = document.createElement("aside");
    menuEl.id = "trapdoor-menu";
    menuEl.className = "trapdoor-menu";
    menuEl.setAttribute("aria-hidden", "true");
    menuEl.innerHTML = `
      <div class="trapdoor-grid">
        <div class="menu-links-col-left">
          <span class="trapdoor-col-label">explore</span>
          <nav class="menu-links-list">
            ${LEFT_ITEMS.map((item, i) => renderLinkItem(item, i)).join("")}
          </nav>
        </div>

        <div class="menu-links-col-right">
          <span class="trapdoor-col-label">studio</span>
          <nav class="menu-links-list">
            ${RIGHT_ITEMS.map((item, i) => renderLinkItem(item, i + LEFT_ITEMS.length)).join("")}
          </nav>
        </div>
      </div>

      <div class="trapdoor-contact-row">
        <span>say hi, hanniel404btw</span>
        <div class="trapdoor-contact-links">
          <a href="mailto:hanniel404btw@gmail.com">hanniel404btw@gmail.com</a>
          <a href="https://github.com/hanniel404btw" target="_blank" rel="noopener">github.com/hanniel404btw</a>
        </div>
      </div>
    `;
    document.body.prepend(menuEl);
  }

  if (!previewFloat) {
    previewFloat = document.createElement("div");
    previewFloat.id = "menu-preview-float";
    previewFloat.className = "menu-preview-float";
    previewFloat.innerHTML = ALL_ITEMS.map(
      (item, i) => `
      <div class="menu-preview-card" data-preview-index="${i}">
        <span class="preview-tag">${item.tag}</span>
        <span class="preview-title">${item.previewTitle}</span>
      </div>
    `
    ).join("");
    menuEl.appendChild(previewFloat);
  }

  let isOpen = false;
  let menuTimeline = null;

  const mobileMediaQuery = window.matchMedia("(max-width: 720px)");
  const linkItems = Array.from(menuEl.querySelectorAll(".menu-link-item"));
  const previewCards = Array.from(previewFloat.querySelectorAll(".menu-preview-card"));

  const followX = gsap.quickTo(previewFloat, "x", { duration: 0.35, ease: "power3.out" });
  const followY = gsap.quickTo(previewFloat, "y", { duration: 0.35, ease: "power3.out" });

  linkItems.forEach((item, hoveredIdx) => {
    item.addEventListener("mouseenter", () => {
      gsap.to(previewFloat, { opacity: 1, duration: 0.2 });
      previewCards.forEach((card, idx) => {
        if (idx === hoveredIdx) {
          gsap.to(card, {
            scale: 1,
            rotation: (idx % 2 === 0 ? -1 : 1) * 4,
            duration: 0.45,
            ease: "elastic.out(1, 0.7)",
          });
        } else {
          gsap.to(card, { scale: 0, duration: 0.2, ease: "power2.in" });
        }
      });
    });

    item.addEventListener("mouseleave", () => {
      gsap.to(previewFloat, { opacity: 0, duration: 0.2 });
      previewCards.forEach((card) => gsap.to(card, { scale: 0, duration: 0.2 }));
    });

    item.addEventListener("mousemove", (e) => {
      followX(e.clientX + 24);
      followY(e.clientY - 50);
    });

    item.addEventListener("click", (e) => {
      const href = item.getAttribute("href");
      if (!href) return;
      e.preventDefault();
      toggleMenu(false);
      if (href === "about.html") {
        setTimeout(() => window.dispatchEvent(new CustomEvent("hanniel:open-about")), 220);
        return;
      }
      navigateWithTransition(href);
    });
  });

  function toggleMenu(forceState) {
    isOpen = typeof forceState === "boolean" ? forceState : !isOpen;
    menuEl.setAttribute("aria-hidden", String(!isOpen));
    pageContainer.classList.toggle("is-trapdoor-open", isOpen);
    document.body.classList.toggle("has-trapdoor-open", isOpen);

    if (window.hannielLenis) {
      if (isOpen) window.hannielLenis.stop();
      else window.hannielLenis.start();
    }

    if (menuTimeline) menuTimeline.kill();

    const isMobile = mobileMediaQuery.matches;
    menuTimeline = gsap.timeline();

    menuTimeline.to(
      pageContainer,
      {
        y: isOpen ? (isMobile ? "66svh" : "50svh") : "0svh",
        scale: isOpen ? (isMobile ? 0.85 : 0.94) : 1,
        borderRadius: isOpen ? "24px" : "0px",
        duration: isOpen ? 1 : 0.85,
        ease: "power4.inOut",
      },
      0
    );

    linkItems.forEach((item, i) => {
      const baseChars = item.querySelectorAll(".menu-link-base .menu-ch");
      const altChars = item.querySelectorAll(".menu-link-alt .menu-ch");
      menuTimeline.to(
        [baseChars, altChars],
        {
          y: isOpen ? "0%" : "115%",
          duration: isOpen ? 0.68 : 0.45,
          stagger: isOpen ? 0.025 : 0.012,
          ease: "power4.out",
        },
        isOpen ? 0.48 + i * 0.07 : 0.04
      );
    });

    if (!isOpen) {
      gsap.to(previewFloat, { opacity: 0, duration: 0.15 });
    }

    window.dispatchEvent(new CustomEvent("hanniel:menu-state", { detail: { open: isOpen } }));
  }

  pageContainer.addEventListener("click", (e) => {
    if (!isOpen) return;
    e.preventDefault();
    e.stopPropagation();
    toggleMenu(false);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) toggleMenu(false);
  });

  window.addEventListener("hanniel:toggle-menu", () => toggleMenu());
}
