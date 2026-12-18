// Module F: Scroll-Triggered Two-Stage Chat UI (Calibrated near viewport center) + Handwritten Accordion
gsap.registerPlugin(ScrollTrigger);

export function initProcessChat() {
  const scroller = document.getElementById("page-container") || window;
  const rows = document.querySelectorAll(".chat-row");

  rows.forEach((row) => {
    const bubble = row.querySelector(".chat-bubble");
    const dots = row.querySelector(".typing-dots");
    const content = row.querySelector(".chat-content");
    if (!bubble || !dots || !content) return;

    const isRight = row.classList.contains("is-right");

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: row,
        scroller,
        start: "top 64%",
        end: "top 36%",
        toggleActions: "play none none reverse",
      },
    });

    tl.to(dots, {
      opacity: 0,
      scale: 0.6,
      duration: 0.2,
      ease: "power2.in",
    })
      .to(
        bubble,
        {
          width: "min(560px, 92%)",
          height: "auto",
          borderRadius: isRight ? "26px 26px 6px 26px" : "26px 26px 26px 6px",
          duration: 0.55,
          ease: "back.out(1.4)",
        },
        "<0.05"
      )
      .to(
        content,
        {
          opacity: 1,
          pointerEvents: "auto",
          duration: 0.32,
          ease: "power2.out",
        },
        "-=0.22"
      );
  });

  // Handwritten Accordion
  document.querySelectorAll(".accordion-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".accordion-item");
      const isOpen = item.classList.contains("is-open");
      document.querySelectorAll(".accordion-item.is-open").forEach((openItem) => {
        openItem.classList.remove("is-open");
        const icon = openItem.querySelector(".acc-icon");
        if (icon) icon.textContent = "add";
      });
      if (!isOpen) {
        item.classList.add("is-open");
        const icon = item.querySelector(".acc-icon");
        if (icon) icon.textContent = "remove";
      }
    });
  });
}
