// Infinite gallery (desktop) + staggered sticker stack (mobile/tablet) with clean SPA unmount
import { PROJECTS_DATA } from "./projects-data.js";
import { pagePath } from "./paths.js";

gsap.registerPlugin(CustomEase);
CustomEase.create("hop", "0.9, 0, 0.1, 1");

function ensureProjectsSupportDom() {
  if (!document.getElementById("chub-svg-filters")) {
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <svg id="chub-svg-filters" aria-hidden="true" width="0" height="0" style="position:absolute;pointer-events:none;">
        <defs>
          <filter id="wobble" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="wobble-sm" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="boil-0"><feTurbulence type="turbulence" baseFrequency="0.015" numOctaves="2" seed="1" result="noise" /><feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" /></filter>
          <filter id="boil-1"><feTurbulence type="turbulence" baseFrequency="0.015" numOctaves="2" seed="2" result="noise" /><feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" /></filter>
          <filter id="boil-2"><feTurbulence type="turbulence" baseFrequency="0.015" numOctaves="2" seed="3" result="noise" /><feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" /></filter>
          <filter id="boil-3"><feTurbulence type="turbulence" baseFrequency="0.015" numOctaves="2" seed="4" result="noise" /><feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" /></filter>
        </defs>
      </svg>
    `;
    document.body.prepend(wrap.firstElementChild);
  }

  let modal = document.getElementById("project-modal-backdrop");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "project-modal-backdrop";
    modal.className = "project-modal-backdrop";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <button type="button" class="modal-close-btn" id="modal-close-btn" aria-label="Close project details" data-cursor="close">
        <span class="material-symbols-outlined">close</span>
      </button>

      <div class="project-split-grid">
        <div class="split-col">
          <span class="split-label">project overview</span>
          <h2 class="split-title" id="split-project-title"></h2>
          <div class="split-tags" id="split-project-tags"></div>
          <div class="split-meta-list">
            <div>
              <span class="split-label">client</span>
              <strong id="split-client"></strong>
            </div>
            <div>
              <span class="split-label">date made</span>
              <strong id="split-date"></strong>
            </div>
          </div>
          <p class="split-copy" id="split-desc"></p>
          <div style="margin-top:1.1rem;display:flex;gap:0.65rem;flex-wrap:wrap;" id="split-links"></div>
        </div>

        <div class="split-center-slot" id="split-center-slot"></div>

        <div class="split-col">
          <span class="split-label">how i made it</span>
          <p class="split-copy" id="split-how" style="margin-bottom:1.1rem;"></p>

          <span class="split-label">tools &amp; stack</span>
          <div class="split-tags" id="split-tools" style="margin-bottom:1.1rem;"></div>

          <span class="split-label">behind the scenes</span>
          <p class="split-copy" id="split-notes"></p>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }
  return modal;
}

export function initInfiniteGallery() {
  document.body.classList.add("projects-page");
  ensureProjectsSupportDom();

  const viewport = document.getElementById("projects-viewport");
  const zoomStage = document.getElementById("gallery-zoom-stage");
  const canvas = document.getElementById("gallery-canvas");
  const coordsEl = document.getElementById("gallery-coords");
  const modalBackdrop = document.getElementById("project-modal-backdrop");
  const modalCloseBtn = document.getElementById("modal-close-btn");

  if (!viewport || !zoomStage || !canvas) {
    return () => {
      document.body.classList.remove("projects-page", "projects-stack-mode");
    };
  }

  const STACK_BREAKPOINT = 900;
  const ITEM_W = 240;
  const ITEM_H = 290;
  const ITEM_GAP = 150;
  const CELL_W = ITEM_W + ITEM_GAP;
  const CELL_H = ITEM_H + ITEM_GAP;

  let offsetX = 0;
  let offsetY = 0;
  let targetX = 0;
  let targetY = 0;

  let isDragging = false;
  let dragMoved = false;
  let startPointerX = 0;
  let startPointerY = 0;
  let dragStartTargetX = 0;
  let dragStartTargetY = 0;

  let edgeVelX = 0;
  let edgeVelY = 0;
  let isExpanded = false;
  let activeEl = null;
  let expandedEl = null;
  let originalRect = null;
  let stackMode = false;

  const cellPool = new Map();

  function isStackViewport() {
    return window.innerWidth <= STACK_BREAKPOINT;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const activeToolFilter = (urlParams.get("tool") || "").trim().toLowerCase();
  const matchedProjects = activeToolFilter
    ? PROJECTS_DATA.filter((p) =>
        [...(p.tools || []), ...(p.tags || [])].some((t) => t.toLowerCase().includes(activeToolFilter))
      )
    : PROJECTS_DATA;
  const ACTIVE_PROJECTS = matchedProjects.length ? matchedProjects : PROJECTS_DATA;

  if (activeToolFilter) {
    const hud = document.querySelector(".gallery-hud");
    if (hud) {
      hud.querySelectorAll(".gallery-filter-badge").forEach((b) => b.remove());
      hud.style.pointerEvents = "auto";
      const badge = document.createElement("a");
      badge.className = "gallery-filter-badge";
      badge.href = pagePath("projects/");
      badge.style.cssText =
        "display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:999px;background:var(--mui-primary);color:#fff;font-weight:700;text-decoration:none;";
      badge.innerHTML = `<span>filter: ${activeToolFilter}</span><span aria-hidden="true">✕</span>`;
      hud.prepend(badge);
    }
  }

  function getProjectForCell(gx, gy) {
    const idx = (((gx * 3 + gy * 7) % ACTIVE_PROJECTS.length) + ACTIVE_PROJECTS.length) % ACTIVE_PROJECTS.length;
    return ACTIVE_PROJECTS[idx];
  }

  function clearCanvas() {
    cellPool.clear();
    canvas.innerHTML = "";
  }

  function populateModal(project) {
    const titleEl = document.getElementById("split-project-title");
    const tagsEl = document.getElementById("split-project-tags");
    const clientEl = document.getElementById("split-client");
    const dateEl = document.getElementById("split-date");
    const descEl = document.getElementById("split-desc");
    const howEl = document.getElementById("split-how");
    const toolsEl = document.getElementById("split-tools");
    const notesEl = document.getElementById("split-notes");
    const linksEl = document.getElementById("split-links");

    if (titleEl) {
      titleEl.textContent = project.title;
      titleEl.style.fontFamily = project.titleFont;
    }
    if (tagsEl) tagsEl.innerHTML = project.tags.map((t) => `<span class="split-tag">${t}</span>`).join("");
    if (clientEl) {
      clientEl.innerHTML = project.clientUrl
        ? `<a href="${project.clientUrl}" target="_blank" rel="noopener" style="color:var(--mui-primary);text-decoration:underline;">${project.client}</a>`
        : project.client;
    }
    if (dateEl) dateEl.textContent = project.date;
    if (descEl) descEl.textContent = project.summary;
    if (linksEl) {
      linksEl.innerHTML = project.liveUrl
        ? `<a href="${project.liveUrl}" target="_blank" rel="noopener" class="btn-pill" style="padding:0.5rem 1rem;font-size:0.86rem;"><span>visit website</span><span class="material-symbols-outlined" style="font-size:16px;">open_in_new</span></a>`
        : "";
    }
    if (howEl) howEl.textContent = project.howMade;
    if (toolsEl) toolsEl.innerHTML = project.tools.map((t) => `<span class="split-tag">${t}</span>`).join("");
    if (notesEl) notesEl.textContent = project.notes;
  }

  function openStackModal(el, project) {
    isExpanded = true;
    activeEl = el;
    document.body.style.backgroundColor = project.hoverPageBg;
    populateModal(project);

    modalBackdrop.classList.add("is-open");
    gsap.to(modalBackdrop, { opacity: 1, duration: 0.4, ease: "power2.out" });

    const centerSlot = document.getElementById("split-center-slot");
    if (centerSlot) {
      centerSlot.innerHTML = project.renderCard();
      centerSlot.classList.add("is-filled");
    }

    gsap.fromTo(
      ".split-col, .split-center-slot",
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "hop" }
    );
  }

  function closeStackModal(instant = false) {
    if (!isExpanded) return;
    if (instant) {
      modalBackdrop.classList.remove("is-open");
      gsap.set(modalBackdrop, { opacity: 0 });
      const centerSlot = document.getElementById("split-center-slot");
      if (centerSlot) {
        centerSlot.innerHTML = "";
        centerSlot.classList.remove("is-filled");
      }
      document.body.style.backgroundColor = "";
      activeEl = null;
      isExpanded = false;
      return;
    }
    gsap.to(".split-col, .split-center-slot", {
      opacity: 0,
      y: 12,
      duration: 0.25,
      ease: "power2.in",
    });
    gsap.to(modalBackdrop, {
      opacity: 0,
      duration: 0.35,
      ease: "power2.out",
      onComplete: () => {
        modalBackdrop.classList.remove("is-open");
        const centerSlot = document.getElementById("split-center-slot");
        if (centerSlot) {
          centerSlot.innerHTML = "";
          centerSlot.classList.remove("is-filled");
        }
        document.body.style.backgroundColor = "";
        activeEl = null;
        isExpanded = false;
      },
    });
  }

  function buildStickerStack() {
    clearCanvas();
    stackMode = true;
    document.body.classList.add("projects-stack-mode");
    viewport.classList.add("is-stack");
    gsap.set(zoomStage, { clearProps: "transform" });

    ACTIVE_PROJECTS.forEach((project, i) => {
      const el = document.createElement("div");
      el.className = "gallery-cell stack-card";
      el.dataset.projectId = project.id;
      el.dataset.cursor = "inspect";
      if (project.cursorBg) el.dataset.cursorBg = project.cursorBg;
      if (project.cursorFg) el.dataset.cursorFg = project.cursorFg;
      el.style.setProperty("--stack-i", String(i));
      el.innerHTML = project.renderCard();
      el.addEventListener("click", () => {
        if (isExpanded) return;
        openStackModal(el, project);
      });
      canvas.appendChild(el);
      cellPool.set(`stack-${project.id}`, el);
    });

    if (coordsEl) coordsEl.textContent = `${ACTIVE_PROJECTS.length} project${ACTIVE_PROJECTS.length === 1 ? "" : "s"}`;
  }

  function createCellElement(gx, gy) {
    const project = getProjectForCell(gx, gy);
    const el = document.createElement("div");
    el.className = "gallery-cell";
    el.dataset.projectId = project.id;
    el.dataset.cursor = "inspect";
    if (project.cursorBg) el.dataset.cursorBg = project.cursorBg;
    if (project.cursorFg) el.dataset.cursorFg = project.cursorFg;
    el.innerHTML = project.renderCard();

    el.addEventListener("mouseenter", () => {
      if (isDragging || isExpanded) return;
      document.body.style.backgroundColor = project.hoverPageBg;
    });

    el.addEventListener("mouseleave", () => {
      if (isExpanded) return;
      document.body.style.backgroundColor = "";
    });

    el.addEventListener("click", () => {
      if (dragMoved || isExpanded) return;
      expandCardToCenter(el, project);
    });

    canvas.appendChild(el);
    return el;
  }

  function updateVirtualGrid() {
    if (stackMode) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const minGx = Math.floor((offsetX - vw * 0.65) / CELL_W);
    const maxGx = Math.ceil((offsetX + vw * 1.65) / CELL_W);
    const minGy = Math.floor((offsetY - vh * 0.65) / CELL_H);
    const maxGy = Math.ceil((offsetY + vh * 1.65) / CELL_H);

    const activeKeys = new Set();

    for (let gx = minGx; gx <= maxGx; gx++) {
      for (let gy = minGy; gy <= maxGy; gy++) {
        const key = `${gx},${gy}`;
        activeKeys.add(key);

        let cell = cellPool.get(key);
        if (!cell) {
          cell = createCellElement(gx, gy);
          cellPool.set(key, cell);
        }

        const x = gx * CELL_W - offsetX;
        const y = gy * CELL_H - offsetY;
        cell.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    }

    for (const [key, cell] of cellPool.entries()) {
      if (!activeKeys.has(key)) {
        if (cell === activeEl && isExpanded) continue;
        cell.remove();
        cellPool.delete(key);
      }
    }
  }

  function buildInfiniteMap() {
    clearCanvas();
    stackMode = false;
    document.body.classList.remove("projects-stack-mode");
    viewport.classList.remove("is-stack");
    offsetX = 0;
    offsetY = 0;
    targetX = 0;
    targetY = 0;
    updateVirtualGrid();
  }

  function syncMode(force = false) {
    const nextStack = isStackViewport();
    if (!force && nextStack === stackMode) return;
    if (isExpanded) {
      if (stackMode) closeStackModal(true);
      else closeExpandedCard(true);
    }
    if (nextStack) buildStickerStack();
    else buildInfiniteMap();
  }

  viewport.addEventListener("mousemove", (e) => {
    if (stackMode || isDragging || isExpanded) {
      edgeVelX = 0;
      edgeVelY = 0;
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const deadLeft = vw * 0.1;
    const deadRight = vw * 0.9;
    const deadTop = vh * 0.1;
    const deadBottom = vh * 0.9;

    edgeVelX = 0;
    edgeVelY = 0;

    if (e.clientX < deadLeft) {
      edgeVelX = -((deadLeft - e.clientX) / deadLeft) * 8;
    } else if (e.clientX > deadRight) {
      edgeVelX = ((e.clientX - deadRight) / (vw - deadRight)) * 8;
    }

    if (e.clientY < deadTop) {
      edgeVelY = -((deadTop - e.clientY) / deadTop) * 8;
    } else if (e.clientY > deadBottom) {
      edgeVelY = ((e.clientY - deadBottom) / (vh - deadBottom)) * 8;
    }
  });

  viewport.addEventListener("mouseleave", () => {
    edgeVelX = 0;
    edgeVelY = 0;
  });

  viewport.addEventListener("pointerdown", (e) => {
    if (stackMode || isExpanded) return;
    isDragging = true;
    dragMoved = false;
    startPointerX = e.clientX;
    startPointerY = e.clientY;
    dragStartTargetX = targetX;
    dragStartTargetY = targetY;

    viewport.classList.add("is-grabbing");
    if (window.hannielCursor) window.hannielCursor.setForced("grabbing");

    gsap.to(zoomStage, {
      scale: 0.86,
      duration: 0.35,
      ease: "power2.out",
    });
  });

  const onWindowPointerMove = (e) => {
    if (!isDragging || stackMode) return;
    const dx = e.clientX - startPointerX;
    const dy = e.clientY - startPointerY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragMoved = true;

    targetX = dragStartTargetX - dx * 1.15;
    targetY = dragStartTargetY - dy * 1.15;
  };

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    viewport.classList.remove("is-grabbing");
    if (window.hannielCursor) window.hannielCursor.setForced(null);

    gsap.to(zoomStage, {
      scale: 1,
      duration: 0.6,
      ease: "elastic.out(1, 0.72)",
    });
  }

  window.addEventListener("pointermove", onWindowPointerMove);
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  viewport.addEventListener(
    "wheel",
    (e) => {
      if (stackMode || isExpanded) return;
      e.preventDefault();
      targetX += e.deltaX * 0.9;
      targetY += e.deltaY * 0.9;
    },
    { passive: false }
  );

  const tickerFn = () => {
    if (stackMode || isExpanded) return;
    targetX += edgeVelX;
    targetY += edgeVelY;
    offsetX += (targetX - offsetX) * 0.12;
    offsetY += (targetY - offsetY) * 0.12;
    updateVirtualGrid();

    if (coordsEl) {
      coordsEl.textContent = `x: ${Math.round(offsetX)} · y: ${Math.round(offsetY)}`;
    }
  };
  gsap.ticker.add(tickerFn);

  function expandCardToCenter(el, project) {
    isExpanded = true;
    activeEl = el;
    originalRect = el.getBoundingClientRect();

    document.body.style.backgroundColor = project.hoverPageBg;
    el.style.visibility = "hidden";
    populateModal(project);

    document.querySelectorAll(".gallery-cell").forEach((cell) => {
      if (cell !== activeEl) {
        gsap.to(cell, { opacity: 0, duration: 0.5, ease: "power2.out" });
      }
    });

    modalBackdrop.classList.add("is-open");
    gsap.to(modalBackdrop, { opacity: 1, duration: 0.5, ease: "power2.out" });

    expandedEl = document.createElement("div");
    expandedEl.className = "expanded-item";
    expandedEl.innerHTML = project.renderCard();
    expandedEl.addEventListener("click", () => closeExpandedCard());
    document.body.appendChild(expandedEl);

    const targetW = 290;
    const targetH = 350;

    gsap.fromTo(
      expandedEl,
      {
        width: ITEM_W,
        height: ITEM_H,
        x: originalRect.left + ITEM_W / 2 - window.innerWidth / 2,
        y: originalRect.top + ITEM_H / 2 - window.innerHeight / 2,
        left: "50%",
        top: "50%",
        xPercent: -50,
        yPercent: -50,
      },
      {
        width: targetW,
        height: targetH,
        x: 0,
        y: 0,
        duration: 1,
        ease: "hop",
      }
    );

    gsap.fromTo(
      ".split-col",
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.65, delay: 0.38, stagger: 0.08, ease: "hop" }
    );
  }

  function closeExpandedCard(instant = false) {
    if (!isExpanded) return;

    if (stackMode) {
      closeStackModal(instant);
      return;
    }

    if (!expandedEl || !originalRect) {
      isExpanded = false;
      return;
    }

    const finish = () => {
      if (expandedEl && expandedEl.parentNode) expandedEl.remove();
      if (activeEl) activeEl.style.visibility = "visible";
      expandedEl = null;
      activeEl = null;
      originalRect = null;
      isExpanded = false;
      document.body.style.backgroundColor = "";
    };

    if (instant) {
      modalBackdrop.classList.remove("is-open");
      gsap.set(modalBackdrop, { opacity: 0 });
      finish();
      return;
    }

    gsap.to(".split-col", {
      opacity: 0,
      y: 16,
      duration: 0.3,
      ease: "power2.in",
    });

    gsap.to(modalBackdrop, {
      opacity: 0,
      duration: 0.45,
      ease: "power2.out",
      onComplete: () => modalBackdrop.classList.remove("is-open"),
    });

    document.querySelectorAll(".gallery-cell").forEach((cell) => {
      if (cell !== activeEl) {
        gsap.to(cell, { opacity: 1, duration: 0.5, delay: 0.3, ease: "power2.out" });
      }
    });

    gsap.to(expandedEl, {
      width: ITEM_W,
      height: ITEM_H,
      x: originalRect.left + ITEM_W / 2 - window.innerWidth / 2,
      y: originalRect.top + ITEM_H / 2 - window.innerHeight / 2,
      duration: 1,
      ease: "hop",
      onComplete: finish,
    });
  }

  const onModalCloseClick = () => closeExpandedCard();
  const onBackdropClick = (e) => {
    if (e.target === modalBackdrop) closeExpandedCard();
  };
  const onKeyDown = (e) => {
    if (e.key === "Escape" && isExpanded) closeExpandedCard();
  };

  let resizeTimer = null;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => syncMode(false), 160);
  };

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", onModalCloseClick);
  if (modalBackdrop) modalBackdrop.addEventListener("click", onBackdropClick);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", onResize);

  syncMode(true);

  return function cleanupGallery() {
    clearTimeout(resizeTimer);
    gsap.ticker.remove(tickerFn);
    window.removeEventListener("pointermove", onWindowPointerMove);
    window.removeEventListener("pointerup", endDrag);
    window.removeEventListener("pointercancel", endDrag);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("resize", onResize);
    if (modalCloseBtn) modalCloseBtn.removeEventListener("click", onModalCloseClick);
    if (modalBackdrop) modalBackdrop.removeEventListener("click", onBackdropClick);
    if (isExpanded) closeExpandedCard(true);
    document.body.style.backgroundColor = "";
    document.body.classList.remove("projects-page", "projects-stack-mode");
  };
}
