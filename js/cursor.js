// Accessible Multiplayer Cursor Tag:
// Preserves the native OS cursor (0ms lag, full OS accessibility support, native right-click & pointer affordances).
// Renders ONLY an optional, toggleable "you" Figma tag offset comfortably away from the pointer tip.

const TAG_PREF_KEY = "hanniel404btw_you_tag";

export function isYouTagEnabled() {
  try {
    return localStorage.getItem(TAG_PREF_KEY) !== "off";
  } catch (_) {
    return true;
  }
}

export function setYouTagEnabled(enabled) {
  try {
    localStorage.setItem(TAG_PREF_KEY, enabled ? "on" : "off");
  } catch (_) {}
  window.dispatchEvent(new CustomEvent("hanniel:you-tag-toggle", { detail: { enabled } }));
}

export function initCustomCursor() {
  const hasFinePointer =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
    window.matchMedia("(any-pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!hasFinePointer || reducedMotion) return;

  // Ensure native OS cursor is never hidden
  document.body.classList.remove("has-custom-cursor");
  const oldArrow = document.getElementById("user-cursor-arrow");
  if (oldArrow) oldArrow.remove();

  let pill = document.getElementById("user-cursor-pill");
  if (!pill) {
    pill = document.createElement("div");
    pill.id = "user-cursor-pill";
    pill.className = "user-cursor-pill";
    pill.setAttribute("aria-hidden", "true");
    pill.textContent = "you";
    document.body.appendChild(pill);
  }

  let enabled = isYouTagEnabled();

  function isDesktop() {
    return (
      enabled &&
      window.innerWidth > 820 &&
      (window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
        window.matchMedia("(any-pointer: fine)").matches)
    );
  }

  function setVisible(show) {
    pill.style.opacity = show && isDesktop() ? "1" : "0";
  }

  gsap.set(pill, { x: -120, y: -120 });
  setVisible(false);

  const xPill = gsap.quickTo(pill, "x", { duration: 0.22, ease: "power3.out" });
  const yPill = gsap.quickTo(pill, "y", { duration: 0.22, ease: "power3.out" });

  function handlePointerMove(e) {
    if (e.pointerType && e.pointerType !== "mouse") {
      setVisible(false);
      return;
    }
    if (!isDesktop()) {
      setVisible(false);
      return;
    }
    setVisible(true);
    // Offset comfortably down-right so the tag never obstructs clickable elements or text under the native cursor
    xPill(e.clientX + 20);
    yPill(e.clientY + 22);
  }

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.addEventListener("mouseleave", () => setVisible(false));
  window.addEventListener("blur", () => setVisible(false));
  window.addEventListener("resize", () => {
    if (!isDesktop()) setVisible(false);
  });

  window.addEventListener("hanniel:you-tag-toggle", (e) => {
    enabled = Boolean(e.detail && e.detail.enabled);
    if (!enabled) setVisible(false);
  });

  window.hannielCursor = {
    setForced(mode) {
      if (!enabled) return;
      pill.textContent = mode === "grabbing" ? "grab" : "you";
    },
  };
}
