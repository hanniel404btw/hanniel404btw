// Interactive Footer: Copy Email .pla Pill + Mini Confetti + Draggable/Wiggling Wordmark Stickers
export function initFooter() {
  const copyBtn = document.getElementById("footer-copy-email");
  const stickers = document.querySelectorAll(".footer-sticker");

  if (copyBtn) {
    const labelEl = copyBtn.querySelector(".fc-status");
    let resetTimer = null;

    if (labelEl) labelEl.textContent = "Tap to copy email";

    copyBtn.addEventListener("click", async () => {
      const email = "hanniel404btw@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
      } catch (_) {}

      copyBtn.classList.add("is-copied", "gr");
      if (labelEl) {
        labelEl.innerHTML = `<svg class="fc-check-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>Copied!`;
      }

      // Mini confetti pop around the pill
      if (typeof gsap !== "undefined") {
        const rect = copyBtn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const colors = ["#3b5bdb", "#12b886", "#fcc419", "#ef2583", "#7950f2"];
        for (let i = 0; i < 16; i++) {
          const dot = document.createElement("span");
          dot.className = "footer-confetti-dot";
          dot.style.background = colors[i % colors.length];
          dot.style.left = `${cx}px`;
          dot.style.top = `${cy}px`;
          document.body.appendChild(dot);
          const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
          const dist = 42 + Math.random() * 58;
          gsap.to(dot, {
            x: Math.cos(ang) * dist,
            y: Math.sin(ang) * dist - 14,
            scale: 0,
            opacity: 0,
            duration: 0.7 + Math.random() * 0.25,
            ease: "power2.out",
            onComplete: () => dot.remove(),
          });
        }
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.classList.remove("is-copied", "gr");
        if (labelEl) labelEl.textContent = "Tap to copy email";
      }, 5000);
    });
  }

  // Draggable + hover-wiggling GIF stickers around the oversized wordmark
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
  if (backTopBtn) {
    const scroller = document.getElementById("page-container");

    const updateBackTopVisibility = () => {
      const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
      const threshold = window.innerHeight * 0.35;
      backTopBtn.classList.toggle("is-visible", scrollTop > threshold);
    };

    if (scroller) scroller.addEventListener("scroll", updateBackTopVisibility, { passive: true });
    window.addEventListener("scroll", updateBackTopVisibility, { passive: true });
    window.addEventListener("resize", updateBackTopVisibility, { passive: true });

    // Hook into Lenis even if Lenis initializes right after initFooter()
    const attachLenis = () => {
      if (window.hannielLenis && typeof window.hannielLenis.on === "function") {
        window.hannielLenis.on("scroll", updateBackTopVisibility);
      }
    };
    attachLenis();
    setTimeout(attachLenis, 120);
    updateBackTopVisibility();

    backTopBtn.addEventListener("click", () => {
      if (window.hannielLenis) {
        window.hannielLenis.scrollTo(0);
      } else {
        (scroller || window).scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }
}
