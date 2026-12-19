// Module A: Pure GSAP Vertical Odometer (0 -> <50 -> 70..90 -> 90..100 -> 100 -> delay -> 404)
// ScrollTrigger pins the hero and fades out the loader without scrolling the hero body away.
gsap.registerPlugin(CustomEase, ScrollTrigger);
CustomEase.create("hop", "0.9, 0, 0.1, 1");

export function initOdometerLoader() {
  const loader = document.getElementById("loader-screen");
  const statusText = document.getElementById("loader-status");
  const creamStage = document.getElementById("cream-stage");
  const strips = document.querySelectorAll(".digit-strip");
  const revealRow = document.getElementById("brand-reveal-row");
  const hannielClip = document.getElementById("hanniel-clip");
  const brandHanniel = document.getElementById("brand-hanniel");
  const odometerWrap = document.getElementById("odometer-wrapper");
  const brandBtw = document.getElementById("brand-btw");
  const pageContainer = document.getElementById("page-container");

  if (!loader) return;

  let skipLoader = false;
  try {
    skipLoader = sessionStorage.getItem("hanniel404btw_skip_loader") === "1";
    sessionStorage.removeItem("hanniel404btw_skip_loader");
  } catch (_) {}

  if (!skipLoader && document.referrer) {
    try {
      const ref = new URL(document.referrer);
      if (ref.origin === window.location.origin && /projects\.html/i.test(ref.pathname)) {
        skipLoader = true;
      }
    } catch (_) {}
  }

  if (skipLoader) {
    loader.style.display = "none";
    window.__hannielSkipIntro = true;
    window.__hannielLoaderDone = true;
    window.dispatchEvent(new CustomEvent("hanniel:loader-done"));
    return;
  }

  // Lock scrolling while the odometer sequence plays
  document.body.classList.add("is-loading");
  if (pageContainer) pageContainer.scrollTop = 0;

  const slots = document.querySelectorAll(".odometer-wrapper .digit-slot");

  function updateLeadingZeros(num) {
    const n = Math.round(num);
    if (slots[0]) slots[0].classList.toggle("is-leading-zero", n < 100);
    if (slots[1]) slots[1].classList.toggle("is-leading-zero", n < 10);
  }

  function slideTo(tl, num, duration = 0.65, ease = "hop", stagger = 0.06, pos) {
    const digits = String(Math.round(num)).padStart(3, "0").split("");
    tl.call(() => updateLeadingZeros(num), null, pos || ">");
    digits.forEach((d, idx) => {
      tl.to(
        strips[idx],
        {
          yPercent: -parseInt(d, 10) * 10,
          duration,
          ease,
        },
        idx === 0 ? pos : `<+${stagger}`
      );
    });
  }

  updateLeadingZeros(0);

  const randUnder50 = Math.floor(Math.random() * 38) + 11;
  const rand70to90 = Math.floor(Math.random() * 19) + 71;
  const rand90to100 = Math.floor(Math.random() * 8) + 91;

  gsap.set(strips, { yPercent: 0 });

  const tl = gsap.timeline();

  // Click anywhere to skip the whole sequence
  const skip = () => {
    if (tl.progress() >= 1) return;
    try { sessionStorage.setItem("hanniel404btw_skip_loader", "1"); } catch (_) {}
    tl.progress(1);
  };
  loader.style.pointerEvents = "auto";
  loader.addEventListener("click", skip);
  loader.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") skip();
  });

  tl.fromTo(
    ".odometer-wrapper .digit-slot",
    { yPercent: 110, opacity: 0 },
    { yPercent: 0, opacity: 1, duration: 0.38, stagger: 0.045, ease: "hop" }
  );

  slideTo(tl, randUnder50, 0.32, "hop", 0.045, "+=0.06");
  slideTo(tl, rand70to90, 0.32, "hop", 0.045, "+=0.08");
  slideTo(tl, rand90to100, 0.32, "hop", 0.045, "+=0.08");
  tl.call(() => {
    if (statusText) statusText.textContent = "almost there...";
  });

  slideTo(tl, 100, 0.26, "hop", 0.045, "+=0.14");
  tl.call(() => {
    if (statusText) statusText.textContent = "well, this is awkward";
  });

  // Brand reveal starts as the 404 lands — cream stage + lockup overlap the final count
  slideTo(tl, 404, 0.38, "hop", 0.045, "+=0.32");
  tl.to(creamStage, { y: "0%", duration: 0.62, ease: "hop" }, "<0.05")
    .to(
      revealRow,
      {
        color: () => getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#111111",
        duration: 0.5,
        ease: "power2.out",
      },
      "<0.2"
    )
    .to(odometerWrap, { x: 10, color: "var(--mui-primary)", duration: 0.7, ease: "hop" }, "<0.12")
    .to(hannielClip, { width: "auto", opacity: 1, duration: 0.6, ease: "hop" }, "<")
    .to(brandHanniel, { y: "0%", duration: 0.65, ease: "hop" }, "<0.05")
    .to(brandBtw, { width: "auto", opacity: 1, x: 0, duration: 0.6, ease: "back.out(1.4)" }, "<0.1")
    .to(
      ".loader-sticker",
      { opacity: 1, scale: 1, duration: 0.5, stagger: 0.07, ease: "back.out(1.8)" },
      "<0.12"
    )
    .call(() => {
      if (statusText) statusText.textContent = "scroll to enter ↓ (or click to skip)";
      if (pageContainer) pageContainer.scrollTop = 0;
      document.body.classList.remove("is-loading");
      initLoaderScrollTransition();
    });

  let heroTriggered = false;

  function forceFadeOutLoader() {
    if (heroTriggered) return;
    heroTriggered = true;
    if (pageContainer) pageContainer.scrollTop = 0;
    loader.style.pointerEvents = "none";
    gsap.to([".loader-top", creamStage, revealRow], {
      opacity: 0,
      duration: 0.35,
      ease: "power2.out",
      overwrite: true,
    });
    gsap.to(loader, {
      opacity: 0,
      duration: 0.5,
      ease: "power2.out",
      overwrite: true,
      onComplete: () => {
        loader.style.display = "none";
      },
    });
    window.__hannielLoaderDone = true;
    window.dispatchEvent(new CustomEvent("hanniel:loader-done"));
  }

  function initLoaderScrollTransition() {
    if (!pageContainer) return;

    const onAnyScroll = () => {
      if (pageContainer.scrollTop > 36) {
        forceFadeOutLoader();
        pageContainer.removeEventListener("scroll", onAnyScroll);
      }
    };
    pageContainer.addEventListener("scroll", onAnyScroll, { passive: true });

    ScrollTrigger.create({
      trigger: "#hero-track",
      scroller: pageContainer,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        if (!heroTriggered && self.progress >= 0.15) {
          forceFadeOutLoader();
        }
      },
      onLeave: forceFadeOutLoader,
    });
  }
}
