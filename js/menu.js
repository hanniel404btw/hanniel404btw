// Trapdoor menu: Home + Projects + Process + Contact + Download CV
import { navigateWithTransition } from "./transitions.js";
import { assetPath, isProjectsRoute, pagePath } from "./paths.js";

function getMenuItems() {
  return [
    {
      label: "Home",
      href: pagePath(""),
      routeKey: "home",
      personality: "handwriting",
      tag: "01 / index",
      previewTitle: "404 & cream minimalism",
    },
    {
      label: "Projects",
      href: pagePath("projects/"),
      routeKey: "projects",
      personality: "gothic",
      tag: "02 / the work",
      previewTitle: "Chubbitz, Paper & Type",
    },
    {
      label: "Process",
      href: pagePath("#sec-ch2"),
      routeKey: "home",
      hash: "sec-ch2",
      personality: "serif",
      tag: "03 / how i work",
      previewTitle: "Messy brief to living site",
    },
    {
      label: "Contact",
      href: pagePath("#site-footer"),
      routeKey: "home",
      hash: "site-footer",
      personality: "bubbly",
      tag: "04 / say hi",
      previewTitle: "Open for cool builds",
    },
  ];
}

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
      data-route-key="${item.routeKey}"
      data-hash="${item.hash || ""}"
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

  const MENU_ITEMS = getMenuItems();
  let menuEl = document.getElementById("trapdoor-menu");
  let previewFloat = document.getElementById("menu-preview-float");

  if (!menuEl) {
    menuEl = document.createElement("aside");
    menuEl.id = "trapdoor-menu";
    menuEl.className = "trapdoor-menu";
    menuEl.setAttribute("aria-hidden", "true");
    menuEl.innerHTML = `
      <div class="trapdoor-grid trapdoor-2x2">
        <div class="td-cell td-tl">
          <span class="trapdoor-col-label">01 · home</span>
          ${renderLinkItem(MENU_ITEMS[0], 0)}
        </div>
        <div class="td-cell td-tr">
          <span class="trapdoor-col-label">02 · work</span>
          ${renderLinkItem(MENU_ITEMS[1], 1)}
        </div>
        <div class="td-cell td-bl">
          <span class="trapdoor-col-label">03 · how i work</span>
          ${renderLinkItem(MENU_ITEMS[2], 2)}
        </div>
        <div class="td-cell td-br">
          <span class="trapdoor-col-label">04 · say hi</span>
          ${renderLinkItem(MENU_ITEMS[3], 3)}
        </div>
      </div>

      <div class="trapdoor-contact-row">
        <span>say hi · hanniel404btw</span>
        <div class="trapdoor-contact-links">
          <a href="${assetPath("assets/Hanniel-CV.pdf")}" download="Hanniel-CV.pdf" class="trapdoor-cv-pill">
            <span>Download CV</span>
            <span aria-hidden="true">↓</span>
          </a>
          <a href="https://mail.google.com/mail/?view=cm&fs=1&to=hanniel404btw@gmail.com" target="_blank" rel="noopener">hanniel404btw@gmail.com</a>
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
    previewFloat.innerHTML = MENU_ITEMS.map(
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

      const targetRoute = item.dataset.routeKey;
      const hash = item.dataset.hash;
      const currentRoute = isProjectsRoute(window.location.pathname) ? "projects" : "home";

      if (targetRoute === currentRoute) {
        setTimeout(() => {
          if (hash) {
            if (window.__hannielScrollToHash) window.__hannielScrollToHash(hash);
            else {
              const el = document.getElementById(hash);
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }
          } else if (window.hannielLenis) {
            window.hannielLenis.scrollTo(0);
          } else {
            pageContainer.scrollTo({ top: 0, behavior: "smooth" });
          }
        }, 260);
        return;
      }

      if (hash) {
        try {
          sessionStorage.setItem("hanniel_scroll_to", hash);
        } catch (_) {}
      }
      setTimeout(() => {
        navigateWithTransition(href);
      }, 180);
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
