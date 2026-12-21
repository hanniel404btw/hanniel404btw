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
      if (ref.origin === window.location.origin && /\/projects(\/|$|\.html)/i.test(ref.pathname)) {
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

  // Lock scrolling (including Lenis + wheel/touch) while the odometer sequence plays
  document.body.classList.add("is-loading");
  if (window.hannielLenis) window.hannielLenis.stop();
  if (pageContainer) pageContainer.scrollTop = 0;

  let isLoadingLocked = true;
  const blockDuringLoad = (e) => {
    if (!isLoadingLocked) return;
    e.preventDefault();
    e.stopPropagation();
  };
  window.addEventListener("wheel", blockDuringLoad, { passive: false, capture: true });
  window.addEventListener("touchmove", blockDuringLoad, { passive: false, capture: true });
  if (pageContainer) {
    pageContainer.addEventListener("wheel", blockDuringLoad, { passive: false, capture: true });
    pageContainer.addEventListener("touchmove", blockDuringLoad, { passive: false, capture: true });
  }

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
  const isMobileLoader = window.innerWidth <= 720;
  if (isMobileLoader) {
    gsap.set(revealRow, { scale: 1.85, transformOrigin: "center center" });
  }

  const tl = gsap.timeline();

  // Click anywhere to skip the odometer or enter the hero once ready
  const skip = () => {
    if (tl.progress() < 1) {
      tl.progress(1);
      return;
    }
    forceFadeOutLoader();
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

  // Brand reveal starts as the 404 lands; cream stage + lockup overlap the final count
  slideTo(tl, 404, 0.38, "hop", 0.045, "+=0.32");
  tl.to(creamStage, { y: "0%", duration: 0.62, ease: "hop" }, "<0.05")
    .to(
      revealRow,
      {
        scale: 1,
        color: () => getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#111111",
        duration: 0.58,
        ease: "hop",
      },
      "<0.16"
    )
    .to(odometerWrap, { x: 2, color: "var(--mui-primary)", duration: 0.7, ease: "hop" }, "<0.12")
    .to(hannielClip, { width: "auto", opacity: 1, duration: 0.6, ease: "hop" }, "<")
    .to(brandHanniel, { y: "0%", duration: 0.65, ease: "hop" }, "<0.05")
    .to(brandBtw, { width: "auto", opacity: 1, x: 0, duration: 0.6, ease: "back.out(1.4)" }, "<0.1")
    .to(
      ".loader-sticker",
      { opacity: 1, scale: 1, duration: 0.5, stagger: 0.07, ease: "back.out(1.8)" },
      "<0.12"
    )
    .call(() => {
      const isPc = window.innerWidth > 820 && window.matchMedia("(any-pointer: fine)").matches;
      if (statusText) statusText.textContent = isPc ? "scroll to continue" : "tap to continue";
      isLoadingLocked = false;
      window.removeEventListener("wheel", blockDuringLoad, { capture: true });
      window.removeEventListener("touchmove", blockDuringLoad, { capture: true });
      if (pageContainer) {
        pageContainer.removeEventListener("wheel", blockDuringLoad, { capture: true });
        pageContainer.removeEventListener("touchmove", blockDuringLoad, { capture: true });
        pageContainer.scrollTop = 0;
      }
      document.body.classList.remove("is-loading");
      initLoaderScrollTransition();
    });

  let heroTriggered = false;

  function forceFadeOutLoader() {
    if (heroTriggered) return;
    heroTriggered = true;
    isLoadingLocked = false;
    window.removeEventListener("wheel", blockDuringLoad, { capture: true });
    window.removeEventListener("touchmove", blockDuringLoad, { capture: true });
    if (pageContainer) {
      pageContainer.removeEventListener("wheel", blockDuringLoad, { capture: true });
      pageContainer.removeEventListener("touchmove", blockDuringLoad, { capture: true });
    }
    document.body.classList.remove("is-loading");
    if (window.hannielLenis) {
      window.hannielLenis.scrollTo(0, { immediate: true });
      window.hannielLenis.start();
    } else if (pageContainer) {
      pageContainer.scrollTop = 0;
    }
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

    let touchStartY = 0;

    const cleanup = () => {
      pageContainer.removeEventListener("scroll", onAnyScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyScroll);
    };

    const triggerEnter = () => {
      cleanup();
      forceFadeOutLoader();
    };

    const onAnyScroll = () => {
      if (pageContainer.scrollTop > 18) triggerEnter();
    };

    const onWheel = (e) => {
      if (e.deltaY > 4) triggerEnter();
    };

    const onTouchStart = (e) => {
      if (e.touches && e.touches[0]) touchStartY = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (!e.touches || !e.touches[0]) return;
      if (touchStartY - e.touches[0].clientY > 14) triggerEnter();
    };

    const onKeyScroll = (e) => {
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        triggerEnter();
      }
    };

    pageContainer.addEventListener("scroll", onAnyScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKeyScroll);

    ScrollTrigger.create({
      trigger: "#hero-track",
      scroller: pageContainer,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        if (!heroTriggered && self.progress >= 0.08) {
          triggerEnter();
        }
      },
      onLeave: triggerEnter,
    });
  }
}
