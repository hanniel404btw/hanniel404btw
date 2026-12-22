// Interactive Footer: deckerj-styled Gmail + Copy Pill + Exact quentinbrivet.fr .now__card + Draggable Stickers
import { renderNowCardMarkup, attachNowCard } from "./now-card.js";

export function initFooter() {
  const mailPill = document.getElementById("footer-mail-pill");
  const copyBtn = document.getElementById("footer-copy-email");
  const stickers = document.querySelectorAll(".footer-sticker");
  const GMAIL_COMPOSE_URL = "https://mail.google.com/mail/?view=cm&fs=1&to=hanniel404btw@gmail.com";

  let resetTimer = null;

  // Tapping anywhere on the deckerj-styled email pill (except the Copy button) opens Gmail with recipient pre-filled
  if (mailPill) {
    mailPill.addEventListener("click", (e) => {
      if (e.target.closest("#footer-copy-email") || e.target.closest("a")) return;
      window.open(GMAIL_COMPOSE_URL, "_blank", "noopener");
    });
  }

  // Copy button inside the pill: no confetti, black "Copied!" text, 5s reset
  if (copyBtn) {
    copyBtn.textContent = "Copy";

    copyBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText("hanniel404btw@gmail.com");
      } catch (_) {}

      copyBtn.classList.add("is-copied");
      copyBtn.textContent = "Copied!";

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.classList.remove("is-copied");
        copyBtn.textContent = "Copy";
      }, 5000);
    });
  }

  // Draggable GIF stickers around the oversized wordmark
  stickers.forEach((sticker) => {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let curX = 0;
    let curY = 0;

    const moveX = typeof gsap !== "undefined" ? gsap.quickTo(sticker, "x", { duration: 0.28, ease: "power3.out" }) : null;
    const moveY = typeof gsap !== "undefined" ? gsap.quickTo(sticker, "y", { duration: 0.28, ease: "power3.out" }) : null;

    sticker.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      dragging = true;
      startX = e.clientX - curX;
      startY = e.clientY - curY;
      sticker.classList.add("is-dragging");
      try {
        sticker.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      curX = e.clientX - startX;
      curY = e.clientY - startY;
      if (moveX && moveY) {
        moveX(curX);
        moveY(curY);
      } else {
        sticker.style.transform = `translate(${curX}px, ${curY}px)`;
      }
    });

    window.addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      sticker.classList.remove("is-dragging");
    });
  });

  const backTopBtn = document.getElementById("footer-back-top");
  const scroller = document.getElementById("page-container");

  const updateBackTopVisibility = () => {
    if (!backTopBtn) return;
    const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
    const threshold = window.innerHeight * 0.35;
    backTopBtn.classList.toggle("is-visible", scrollTop > threshold);
  };

  const onBackTopClick = () => {
    if (window.hannielLenis) {
      window.hannielLenis.scrollTo(0);
    } else {
      (scroller || window).scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (backTopBtn) {
    if (scroller) scroller.addEventListener("scroll", updateBackTopVisibility, { passive: true });
    window.addEventListener("scroll", updateBackTopVisibility, { passive: true });
    window.addEventListener("resize", updateBackTopVisibility, { passive: true });
    backTopBtn.addEventListener("click", onBackTopClick);

    const attachLenis = () => {
      if (window.hannielLenis && typeof window.hannielLenis.on === "function") {
        window.hannielLenis.on("scroll", updateBackTopVisibility);
      }
    };
    attachLenis();
    setTimeout(attachLenis, 120);
    updateBackTopVisibility();
  }

  // Mount exact quentinbrivet.fr .now__card in footer
  const footerNowWrap = document.getElementById("footer-now-wrap");
  let cleanupNow = null;
  if (footerNowWrap) {
    footerNowWrap.innerHTML = renderNowCardMarkup("footer");
    cleanupNow = attachNowCard(footerNowWrap.querySelector(".now__card"));
  }

  return function cleanupFooter() {
    clearTimeout(resetTimer);
    if (cleanupNow) cleanupNow();
    if (scroller) scroller.removeEventListener("scroll", updateBackTopVisibility);
    window.removeEventListener("scroll", updateBackTopVisibility);
    window.removeEventListener("resize", updateBackTopVisibility);
    if (backTopBtn) {
      backTopBtn.removeEventListener("click", onBackTopClick);
      backTopBtn.classList.remove("is-visible");
    }
  };
}
