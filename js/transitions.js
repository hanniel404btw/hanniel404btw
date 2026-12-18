// Multi-Page SVG Stroke Curtain Transitions (Module G2)
gsap.registerPlugin(CustomEase);
CustomEase.create("hop", "0.9, 0, 0.1, 1");

const CURTAIN_STORAGE_KEY = "hanniel404btw_transitioning";

function buildCurtainElement() {
  let curtain = document.getElementById("page-transition-curtain");
  if (curtain) return curtain;

  curtain = document.createElement("div");
  curtain.id = "page-transition-curtain";
  curtain.className = "page-transition-curtain";
  curtain.innerHTML = `
    <svg viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke-linecap="round">
        <path class="curtain-stroke-ink" d="M-120 90 L1320 90" stroke="#111111" stroke-width="240" />
        <path class="curtain-stroke-ink" d="M1320 290 L-120 290" stroke="#111111" stroke-width="240" />
        <path class="curtain-stroke-ink" d="M-120 490 L1320 490" stroke="#111111" stroke-width="240" />
        <path class="curtain-stroke-ink" d="M1320 690 L-120 690" stroke="#111111" stroke-width="240" />

        <path class="curtain-stroke-cream" d="M-120 90 L1320 90" stroke="#F5F3EE" stroke-width="228" />
        <path class="curtain-stroke-cream" d="M1320 290 L-120 290" stroke="#F5F3EE" stroke-width="228" />
        <path class="curtain-stroke-cream" d="M-120 490 L1320 490" stroke="#F5F3EE" stroke-width="228" />
        <path class="curtain-stroke-cream" d="M1320 690 L-120 690" stroke="#F5F3EE" stroke-width="228" />
      </g>
    </svg>
  `;
  document.body.appendChild(curtain);
  return curtain;
}

export function navigateWithTransition(url) {
  if (!url) return;
  const curtain = buildCurtainElement();
  const strokes = curtain.querySelectorAll("path");

  curtain.style.pointerEvents = "all";
  strokes.forEach((p) => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = `${len}`;
  });

  try {
    sessionStorage.setItem(CURTAIN_STORAGE_KEY, "1");
    sessionStorage.setItem("hanniel404btw_skip_loader", "1");
  } catch (_) {}

  gsap.to(strokes, {
    strokeDashoffset: 0,
    duration: 0.55,
    stagger: 0.035,
    ease: "hop",
    onComplete: () => {
      window.location.href = url;
    },
  });
}

export function initPageTransitions() {
  const curtain = buildCurtainElement();
  const strokes = curtain.querySelectorAll("path");

  let wasTransitioning = false;
  try {
    wasTransitioning = sessionStorage.getItem(CURTAIN_STORAGE_KEY) === "1";
    sessionStorage.removeItem(CURTAIN_STORAGE_KEY);
  } catch (_) {}

  if (wasTransitioning) {
    strokes.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = "0";
    });
    gsap.to(strokes, {
      strokeDashoffset: (i, el) => -el.getTotalLength(),
      duration: 0.6,
      stagger: 0.035,
      ease: "hop",
      onComplete: () => {
        curtain.style.pointerEvents = "none";
      },
    });
  } else {
    strokes.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
    });
    curtain.style.pointerEvents = "none";
  }

  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("http") ||
      href.startsWith("mailto:") ||
      link.target === "_blank"
    ) {
      return;
    }
    e.preventDefault();
    navigateWithTransition(href);
  });
}
