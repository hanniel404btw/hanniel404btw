// Infinite gallery (desktop) + staggered sticker stack (mobile/tablet)
import { PROJECTS_DATA } from "./projects-data.js";

gsap.registerPlugin(CustomEase);
CustomEase.create("hop", "0.9, 0, 0.1, 1");

export function initInfiniteGallery() {
  const viewport = document.getElementById("projects-viewport");
  const zoomStage = document.getElementById("gallery-zoom-stage");
  const canvas = document.getElementById("gallery-canvas");
  const coordsEl = document.getElementById("gallery-coords");
  const modalBackdrop = document.getElementById("project-modal-backdrop");
  const modalCloseBtn = document.getElementById("modal-close-btn");

  if (!viewport || !zoomStage || !canvas) return;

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
  let tickerAttached = false;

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
      hud.style.pointerEvents = "auto";
      const badge = document.createElement("a");
      badge.href = "projects.html";
      badge.style.cssText = "display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:999px;background:var(--mui-primary);color:#fff;font-weight:700;text-decoration:none;";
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

  function closeStackModal() {
    if (!isExpanded) return;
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
        document.body.style.backgroundColor = "var(--cream)";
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

    PROJECTS_DATA.forEach((project, i) => {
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

    if (coordsEl) coordsEl.textContent = `${PROJECTS_DATA.length} project${PROJECTS_DATA.length === 1 ? "" : "s"}`;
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
      document.body.style.backgroundColor = "var(--cream)";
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
      if (stackMode) closeStackModal();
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

  window.addEventListener("pointermove", (e) => {
    if (!isDragging || stackMode) return;
    const dx = e.clientX - startPointerX;
    const dy = e.clientY - startPointerY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragMoved = true;

    targetX = dragStartTargetX - dx * 1.15;
    targetY = dragStartTargetY - dy * 1.15;
  });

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

  if (!tickerAttached) {
    tickerAttached = true;
    gsap.ticker.add(() => {
      if (stackMode || isExpanded) return;
      targetX += edgeVelX;
      targetY += edgeVelY;
      offsetX += (targetX - offsetX) * 0.12;
      offsetY += (targetY - offsetY) * 0.12;
      updateVirtualGrid();

      if (coordsEl) {
        coordsEl.textContent = `x: ${Math.round(offsetX)} · y: ${Math.round(offsetY)}`;
      }
    });
  }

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
      closeStackModal();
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
      document.body.style.backgroundColor = "var(--cream)";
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

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", () => closeExpandedCard());
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeExpandedCard();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isExpanded) closeExpandedCard();
  });

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => syncMode(false), 160);
  });

  syncMode(true);
}
