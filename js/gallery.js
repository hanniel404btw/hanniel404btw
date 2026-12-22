// Editorial Projects Showcase (clean single-project spotlight + detail modal + upcoming slots)
import { PROJECTS_DATA } from "./projects-data.js";
import { assetPath } from "./paths.js";

function ensureProjectsSupportDom() {
  let modal = document.getElementById("project-modal-backdrop");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "project-modal-backdrop";
    modal.className = "project-modal-backdrop";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <button type="button" class="modal-close-btn" id="modal-close-btn" aria-label="Close project details">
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
  const modalBackdrop = ensureProjectsSupportDom();
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const viewport = document.getElementById("projects-viewport");
  const hud = document.querySelector(".gallery-hud");
  if (hud) hud.style.display = "none";

  if (!viewport) {
    return () => {
      document.body.classList.remove("projects-page", "projects-stack-mode");
    };
  }

  const project = PROJECTS_DATA[0];
  let isExpanded = false;

  viewport.className = "projects-showcase";
  viewport.innerHTML = `
    <div class="ps-head">
      <div>
        <h1>Selected work.</h1>
      </div>
      <p>One live flagship build right now - crafted end-to-end with zero templates. More experiments on the way.</p>
    </div>

    <article class="ps-feature-card" id="ps-feature-card" role="button" tabindex="0" aria-label="Open ${project.title} project details">
      <div class="ps-media">
        <img src="${assetPath("assets/projects/embed_banner.png")}" alt="${project.title} preview banner" />
      </div>
      <div class="ps-body">
        <span class="ps-badge">Featured · ${project.date}</span>
        <h2>${project.title}</h2>
        <p>${project.summary}</p>
        <div class="ps-tags">
          ${project.tags.slice(0, 4).map((t) => `<span>${t}</span>`).join("")}
        </div>
        <div class="ps-actions">
          <a href="${project.liveUrl}" target="_blank" rel="noopener" class="qh-btn is-blue" onclick="event.stopPropagation();">Visit live site →</a>
          <span class="qh-btn is-light">Read breakdown</span>
        </div>
      </div>
    </article>

    <div class="ps-upcoming-row">
      <div class="ps-slot">
        <b>02 · Next experiment</b>
        <span>Currently cooking in Figma + GSAP. Check back soon.</span>
      </div>
      <div class="ps-slot">
        <b>03 · Your project?</b>
        <span>Open for fun, tactile web builds and brand experiences.</span>
      </div>
    </div>
  `;

  gsap.fromTo(
    viewport.querySelectorAll(".ps-head, .ps-feature-card, .ps-slot"),
    { opacity: 0, y: 22 },
    { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: "power3.out" }
  );

  function populateModal(p) {
    const titleEl = document.getElementById("split-project-title");
    const tagsEl = document.getElementById("split-project-tags");
    const clientEl = document.getElementById("split-client");
    const dateEl = document.getElementById("split-date");
    const descEl = document.getElementById("split-desc");
    const howEl = document.getElementById("split-how");
    const toolsEl = document.getElementById("split-tools");
    const notesEl = document.getElementById("split-notes");
    const linksEl = document.getElementById("split-links");
    const centerSlot = document.getElementById("split-center-slot");

    if (titleEl) {
      titleEl.textContent = p.title;
      titleEl.style.fontFamily = p.titleFont;
    }
    if (tagsEl) tagsEl.innerHTML = p.tags.map((t) => `<span class="split-tag">${t}</span>`).join("");
    if (clientEl) {
      clientEl.innerHTML = p.clientUrl
        ? `<a href="${p.clientUrl}" target="_blank" rel="noopener" style="color:var(--mui-primary);text-decoration:underline;">${p.client}</a>`
        : p.client;
    }
    if (dateEl) dateEl.textContent = p.date;
    if (descEl) descEl.textContent = p.summary;
    if (howEl) howEl.textContent = p.howMade;
    if (toolsEl) toolsEl.innerHTML = p.tools.map((t) => `<span class="split-tag">${t}</span>`).join("");
    if (notesEl) notesEl.textContent = p.notes;
    if (linksEl) {
      linksEl.innerHTML = p.liveUrl
        ? `<a href="${p.liveUrl}" target="_blank" rel="noopener" class="qh-btn is-blue" style="height:40px;font-size:0.86rem;">Visit website →</a>`
        : "";
    }
    if (centerSlot) {
      centerSlot.innerHTML = p.renderCard();
      centerSlot.classList.add("is-filled");
    }
  }

  function openModal() {
    if (isExpanded) return;
    isExpanded = true;
    document.body.style.backgroundColor = project.hoverPageBg;
    populateModal(project);
    modalBackdrop.classList.add("is-open");
    gsap.to(modalBackdrop, { opacity: 1, duration: 0.35, ease: "power2.out" });
    gsap.fromTo(
      ".split-col, .split-center-slot",
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.42, stagger: 0.06, ease: "power3.out" }
    );
  }

  function closeModal(instant = false) {
    if (!isExpanded) return;
    const finish = () => {
      modalBackdrop.classList.remove("is-open");
      const centerSlot = document.getElementById("split-center-slot");
      if (centerSlot) {
        centerSlot.innerHTML = "";
        centerSlot.classList.remove("is-filled");
      }
      document.body.style.backgroundColor = "";
      isExpanded = false;
    };
    if (instant) {
      gsap.set(modalBackdrop, { opacity: 0 });
      finish();
      return;
    }
    gsap.to(".split-col, .split-center-slot", { opacity: 0, y: 12, duration: 0.2, ease: "power2.in" });
    gsap.to(modalBackdrop, { opacity: 0, duration: 0.28, ease: "power2.out", onComplete: finish });
  }

  const card = document.getElementById("ps-feature-card");
  if (card) {
    card.addEventListener("click", openModal);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal();
      }
    });
  }

  const onCloseClick = () => closeModal();
  const onBackdropClick = (e) => {
    if (e.target === modalBackdrop) closeModal();
  };
  const onKey = (e) => {
    if (e.key === "Escape" && isExpanded) closeModal();
  };

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", onCloseClick);
  modalBackdrop.addEventListener("click", onBackdropClick);
  window.addEventListener("keydown", onKey);

  return function cleanupGallery() {
    if (modalCloseBtn) modalCloseBtn.removeEventListener("click", onCloseClick);
    modalBackdrop.removeEventListener("click", onBackdropClick);
    window.removeEventListener("keydown", onKey);
    if (isExpanded) closeModal(true);
    document.body.style.backgroundColor = "";
    document.body.classList.remove("projects-page", "projects-stack-mode");
  };
}
