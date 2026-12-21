// Lightweight Creamy Pastel Spring-Trail Canvas Background for Hero
// Renders at 0.45x scale (blurred via GPU CSS filter) and pauses automatically when offscreen.
export function initHeroFluidGradient() {
  const container = document.getElementById("dj-hero");
  const canvasHost = document.getElementById("hero-fluid-canvas");
  if (!container || !canvasHost) return () => {};

  canvasHost.innerHTML = "";
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return () => {};
  canvasHost.appendChild(canvas);

  const SCALE = 0.45;
  let mouseMoved = false;
  let isVisible = true;
  let rafId = 0;

  const pointer = {
    x: 0.5 * (container.clientWidth || window.innerWidth) * SCALE,
    y: 0.5 * (container.clientHeight || window.innerHeight) * SCALE,
  };

  const params = {
    pointsNumber: 24,
    widthFactor: 7.5,
    spring: 0.24,
    friction: 0.52,
  };

  const trail = Array.from({ length: params.pointsNumber }, () => ({
    x: pointer.x,
    y: pointer.y,
    dx: 0,
    dy: 0,
  }));

  function updateMousePosition(clientX, clientY) {
    const rect = container.getBoundingClientRect();
    pointer.x = (clientX - rect.left) * SCALE;
    pointer.y = (clientY - rect.top) * SCALE;
  }

  container.addEventListener("click", (e) => updateMousePosition(e.clientX, e.clientY));
  container.addEventListener(
    "mousemove",
    (e) => {
      mouseMoved = true;
      updateMousePosition(e.clientX, e.clientY);
    },
    { passive: true }
  );
  container.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches && e.touches[0]) {
        mouseMoved = true;
        updateMousePosition(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  let gradient = null;
  function setupCanvas() {
    const w = Math.max(160, Math.round((container.clientWidth || window.innerWidth) * SCALE));
    const h = Math.max(160, Math.round((container.clientHeight || window.innerHeight) * SCALE));
    canvas.width = w;
    canvas.height = h;
    gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, "rgba(186, 214, 255, 0.9)");
    gradient.addColorStop(0.5, "rgba(253, 214, 232, 0.85)");
    gradient.addColorStop(1, "rgba(254, 235, 184, 0.9)");
  }

  setupCanvas();
  window.addEventListener("resize", setupCanvas, { passive: true });

  function update(t) {
    if (!isVisible) {
      rafId = 0;
      return;
    }
    const w = canvas.width;
    const h = canvas.height;

    if (!mouseMoved) {
      pointer.x = (0.5 + 0.28 * Math.cos(0.0018 * t) * Math.sin(0.0042 * t)) * w;
      pointer.y = (0.48 + 0.18 * Math.cos(0.004 * t) + 0.08 * Math.cos(0.009 * t)) * h;
    }

    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < trail.length; i++) {
      const p = trail[i];
      const prev = i === 0 ? pointer : trail[i - 1];
      const sp = i === 0 ? 0.4 * params.spring : params.spring;
      p.dx = (p.dx + (prev.x - p.x) * sp) * params.friction;
      p.dy = (p.dy + (prev.y - p.y) * sp) * params.friction;
      p.x += p.dx;
      p.y += p.dy;
    }

    ctx.strokeStyle = gradient;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const bands = 4;
    const segLen = Math.floor((trail.length - 1) / bands);
    for (let b = 0; b < bands; b++) {
      const start = Math.max(0, b * segLen - 1);
      const end = b === bands - 1 ? trail.length - 1 : (b + 1) * segLen;
      ctx.beginPath();
      ctx.moveTo(trail[start].x, trail[start].y);
      for (let i = start + 1; i < end; i++) {
        const xc = 0.5 * (trail[i].x + trail[i + 1].x);
        const yc = 0.5 * (trail[i].y + trail[i + 1].y);
        ctx.quadraticCurveTo(trail[i].x, trail[i].y, xc, yc);
      }
      ctx.lineWidth = params.widthFactor * (params.pointsNumber - b * segLen);
      ctx.stroke();
    }

    rafId = window.requestAnimationFrame(update);
  }

  let io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
        if (isVisible && !rafId) {
          rafId = window.requestAnimationFrame(update);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(container);
  }

  rafId = window.requestAnimationFrame(update);

  return function cleanupHeroFluid() {
    isVisible = false;
    if (rafId) cancelAnimationFrame(rafId);
    if (io) io.disconnect();
    window.removeEventListener("resize", setupCanvas);
  };
}
