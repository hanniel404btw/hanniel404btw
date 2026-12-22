// Process Section: From Messy Brief to Living Website (No dashboards - playful creative brand & interactive web canvas)
import { assetPath } from "./paths.js";

export function initManyHats() {
  const track = document.getElementById("craftTrack");
  const pin = document.getElementById("craftPin");
  const fbody = document.getElementById("fbody");
  const scroller = document.getElementById("page-container");
  if (!track || !pin || !fbody) return () => {};

  const notesEl = document.getElementById("notes");
  const pinsEl = document.getElementById("pins");
  const badge = document.getElementById("fbadge");
  const wf = document.getElementById("scrWf");
  const fin = document.getElementById("fin");
  const scan = document.getElementById("scan");
  const cap = document.getElementById("cap");
  const hint = document.getElementById("fhint");
  const linksSvg = document.getElementById("linksSvg");
  const frameEl = document.getElementById("frame");
  const prEl = document.getElementById("pr");
  const mergedEl = document.getElementById("merged");

  if (!notesEl || !pinsEl || !wf || !fin) return () => {};

  // Clear previous children in case of SPA remount
  notesEl.innerHTML = "";
  pinsEl.innerHTML = "";
  if (linksSvg) linksSvg.innerHTML = "";

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  const NOTES = [
    ["Hook", "Grab people in 3 seconds, zero boring hero.", [5, 7], [26, 32], "3.2x", "longer time exploring"],
    ["Character", "Give the brand a world people remember.", [58, 6], [78, 34], "100%", "custom brand world"],
    ["Tactile UI", "Buttons and stickers you actually want to tap.", [66, 36], [24, 79], "+54%", "interactive clicks"],
    ["Motion", "60fps GSAP springs that feel physical.", [24, 38], [80, 76], "60fps", "smooth on phone & PC"],
    ["Craft", "SVG wobble + line boil with razor-sharp type.", [7, 68], [46, 58], "0", "generic templates used"],
    ["Mobile", "Thumb-friendly on Android, crisp on desktop.", [52, 70], [84, 7], "99", "Lighthouse score"],
  ];

  const NOISE = [
    ["TM", "#111111", "Template", "Just slap a generic SaaS template on it?", [36, -6]],
    ["LG", "#f76b15", "Feedback", "Can we make the logo 3x bigger?", [78, 16]],
    ["CP", "#e5484d", "Copycat", "Copy that boring corporate site word for word.", [-6, 28]],
    ["PP", "#30a46c", "Growth", "Put a newsletter popup before they even scroll.", [40, 22]],
    ["ST", "#8e4ec6", "Assets", "Fill every gap with generic stock photos.", [82, 54]],
    ["RU", "#0091ff", "Rush", "Skip sketching, go straight to random pixels.", [30, 57]],
    ["WALL", "#6e56cf", "Copy", "Put a 600-word essay above the fold.", [-4, 50]],
    ["BL", "#12a594", "Stack", "Install 14 heavy libraries for one fade?", [62, 88]],
    ["MO", "#5b5bd6", "Motion", "Do we really need personality or motion?", [14, 90]],
    ["MB", "#d6409f", "Mobile", "Nobody checks websites on phones anyway.", [86, 84]],
    ["GR", "#a0a09a", "Vibe", "Keep it lifeless corporate grey, play it safe.", [46, 43]],
  ];

  const paletteGif = assetPath("assets/Artist Palette.gif");
  const sparklesImg = assetPath("assets/Sparkles.png");

  // Generic Playful Interactive Brand Showcase (1200 x 675, zero dashboards, zero Chubbitz)
  const SCREEN = `
    <div class="f-grid">${"<i></i>".repeat(12)}</div>
    <span class="f-spec" style="left:48px;top:74px">Hero canvas · 656 × 544 · r24</span>
    <span class="f-spec" style="left:360px;top:172px">Display 50 / tight tracking</span>
    <span class="f-spec" style="left:380px;top:534px">Tactile pill · 4px lip</span>
    <span class="f-spec" style="left:724px;top:74px">Visual stage · 16:10</span>
    <span class="f-spec" style="left:724px;top:418px">Spring curve · back.out(1.7)</span>
    <i class="f-red" style="left:700px;top:248px;width:20px"><span>20</span></i>

    <header class="cw-topbar f-b">
      <div class="cw-brand">
        <span class="cw-dot f-b">✦</span>
        <span class="f-x">solaris.studio</span>
      </div>
      <nav class="cw-nav f-b">
        <span class="cw-on f-x">Work</span>
        <span class="f-x">Playground</span>
        <span class="f-x">About</span>
        <span class="f-x">Contact</span>
      </nav>
      <span class="cw-cta-mini f-b"><span class="f-x">Start a build ↗</span></span>
    </header>

    <section class="cw-hero-card f-b">
      <span class="cw-tape-tag f-b"><span class="f-x">launch 04 · interactive brand site</span></span>
      <h3 class="cw-headline">
        <span class="f-x">Websites with</span>
        <em class="cw-hl f-b"><span class="f-x">main-character</span></em>
        <span class="f-x">energy.</span>
      </h3>
      <p class="cw-sub">
        <span class="f-x">A playful, tactile brand experience built with expressive type, live micro-interactions, and 60fps GSAP spring physics.</span>
      </p>

      <div class="cw-badges">
        <span class="cw-chip cw-c1 f-b"><span class="f-x">✦ Custom Motion</span></span>
        <span class="cw-chip cw-c2 f-b"><span class="f-x">⚡ 60fps GSAP Springs</span></span>
        <span class="cw-chip cw-c3 f-b"><span class="f-x">🎨 Brand Visuals</span></span>
        <span class="cw-chip cw-c4 f-b"><span class="f-x">📱 Thumb-first UI</span></span>
      </div>

      <div class="cw-actions">
        <span class="cw-btn-pri f-b"><span class="f-x">Explore the work →</span></span>
        <span class="cw-btn-sec f-b"><span class="f-x">▶ Preview demo</span></span>
        <span class="cw-hand-note"><span class="f-x">crafted pixel by pixel!</span></span>
      </div>
    </section>

    <section class="cw-char-card f-b">
      <div class="cw-card-hd">
        <b class="f-x">Scene #04 · Visual Stage</b>
        <span class="cw-live-pill f-b"><span class="f-x">● Interactive</span></span>
      </div>
      <div class="cw-char-stage f-b">
        <svg class="cw-stage-img" viewBox="0 0 420 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="solSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#DBEAFE"/>
              <stop offset="55%" stop-color="#EDE9FE"/>
              <stop offset="100%" stop-color="#FEF3C7"/>
            </linearGradient>
            <linearGradient id="solOrb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#5C7CFA"/>
              <stop offset="100%" stop-color="#3B5BDB"/>
            </linearGradient>
          </defs>
          <rect width="420" height="220" fill="url(#solSky)"/>
          <g stroke="rgba(17,17,17,0.08)" stroke-width="1">
            <path d="M0 44H420M0 88H420M0 132H420M0 176H420M70 0V220M140 0V220M210 0V220M280 0V220M350 0V220"/>
          </g>
          <rect x="44" y="42" width="126" height="134" rx="22" fill="#FFD24C" stroke="#111111" stroke-width="4" transform="rotate(-7 107 109)"/>
          <circle cx="230" cy="112" r="56" fill="url(#solOrb)" stroke="#111111" stroke-width="4"/>
          <circle cx="212" cy="94" r="14" fill="rgba(255,255,255,0.35)"/>
          <rect x="262" y="54" width="112" height="112" rx="24" fill="#12B886" stroke="#111111" stroke-width="4" transform="rotate(8 318 110)"/>
          <path d="M318 82 L326 102 L346 110 L326 118 L318 138 L310 118 L290 110 L310 102 Z" fill="#FFFFFF" stroke="#111111" stroke-width="3" stroke-linejoin="round"/>
          <rect x="74" y="138" width="144" height="36" rx="18" fill="#FFFFFF" stroke="#111111" stroke-width="3.5"/>
          <text x="146" y="161" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="800" font-size="14" fill="#111111">LIVE CANVAS</text>
        </svg>
        <div class="cw-wf-placeholder"><span class="f-x">Interactive Visual Stage · 16:9</span></div>
        <img class="cw-float-em e1" src="${sparklesImg}" alt="" />
        <img class="cw-float-em e2" src="${paletteGif}" alt="" />
      </div>
      <div class="cw-char-meta">
        <span class="cw-mini-tag f-b"><span class="f-x">Tactile UI</span></span>
        <span class="cw-mini-tag f-b"><span class="f-x">Brand ready</span></span>
        <span class="cw-mini-tag cw-accent f-b"><span class="f-x">60fps motion</span></span>
      </div>
    </section>

    <section class="cw-craft-card f-b">
      <div class="cw-card-hd">
        <b class="f-x">Tactile System &amp; Motion</b>
        <span class="cw-score f-b"><span class="f-x">99 Perf</span></span>
      </div>
      <div class="cw-swatches">
        <span class="cw-sw s1 f-b"><i class="f-x">#FFD24C</i></span>
        <span class="cw-sw s2 f-b"><i class="f-x">#5B96F7</i></span>
        <span class="cw-sw s3 f-b"><i class="f-x">#42B883</i></span>
        <span class="cw-sw s4 f-b"><i class="f-x">#FF7C52</i></span>
      </div>
      <div class="cw-spring-row">
        <svg class="cw-curve" viewBox="0 0 180 42" aria-hidden="true">
          <path d="M4 36 C 42 36, 56 4, 96 8 S 142 16, 176 14" fill="none" stroke="#3b5bdb" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="96" cy="8" r="4" fill="#ef2583"/>
        </svg>
        <div class="cw-font-pair f-b">
          <b class="f-x">Fredoka + Patrick Hand</b>
          <small class="f-x">custom spring · 0 templates</small>
        </div>
      </div>
    </section>
  `;

  const CAPS = [
    (n) => `<b>Listen.</b> ${n} raw ideas, references, and requests hit the table at once.`,
    () => "<b>Filter.</b> Strike out generic template noise. Keep the 6 hooks that give it soul.",
    () => "<b>Design &amp; code.</b> Sketch the layout, tune the typography, and wire 60fps interactions by hand.",
    () => "<b>Ship.</b> Tested across Android and desktop, polished, and pushed live.",
    () => "<b>Vibe check.</b> A site people actually explore, remember, and share.",
  ];

  const sig = NOTES.map(([who, txt, lp, pp, num, what], i) => {
    const n = document.createElement("div");
    n.className = "mh-paper note";
    n.style.setProperty("--rot", (i % 2 ? 2.5 : -3) + "deg");
    n.innerHTML = `<small>${who}</small><span class="ntx"><span>${txt}</span></span><span class="nres"><span><b>${num}</b>${what}</span></span>`;
    notesEl.appendChild(n);

    const p = document.createElement("span");
    p.className = "cpin" + (pp[0] > 70 ? " l" : "");
    p.innerHTML = `✓<em>${txt}</em>`;
    p.style.left = pp[0] + "%";
    p.style.top = pp[1] + "%";
    pinsEl.appendChild(p);
    return { n, p, lp, pp, side: i % 2, link: null };
  });

  const noise = NOISE.map(([ini, c, who, txt, lp], j) => {
    const n = document.createElement("div");
    n.className = "bub" + (j >= 5 ? " mx" : "");
    n.style.setProperty("--c", c);
    n.innerHTML = `<i>${ini}</i><span><b>${who}</b>${txt}</span>`;
    notesEl.appendChild(n);
    return { n, lp, rot: ((j % 3) - 1) * 4 + (j % 2 ? 2 : -2), fall: (j % 2 ? 1 : -1) * (18 + j * 3) };
  });

  const order = [];
  for (let k = 0; k < Math.max(sig.length, noise.length); k++) {
    if (noise[k]) order.push(noise[k]);
    if (sig[k]) order.push(sig[k]);
  }
  order.forEach((o, k) => {
    o.k = k;
  });

  wf.innerHTML = fin.innerHTML = SCREEN;
  const fit = () => {
    const k = fbody.clientWidth / 1200;
    wf.style.setProperty("--k", k);
    fin.style.setProperty("--k", k);
  };
  fit();
  window.addEventListener("resize", fit, { passive: true });

  const wires = [...wf.querySelectorAll(".f-b, .f-x, svg.cw-curve, .f-spec, .f-red, .f-grid")];
  const si = [...document.querySelectorAll("#steps .si")];
  const bars = [...document.querySelectorAll("#steps .bar b")];
  const CUT = [0, 0.15, 0.32, 0.66, 0.82, 1];
  const STOP = [0.115, 0.3, 0.64, 0.79, 0.975];
  const MOBP = [[3, 4], [51, 11], [3, 36], [51, 43], [10, 69]];

  si.forEach((b, i) => {
    b.addEventListener("click", () => {
      if (!scroller) return;
      const r = track.getBoundingClientRect();
      const topInScroller = r.top + scroller.scrollTop;
      const targetY = topInScroller + (track.offsetHeight - window.innerHeight) * STOP[i];
      if (window.hannielLenis) {
        window.hannielLenis.scrollTo(targetY);
      } else {
        scroller.scrollTo({ top: targetY, behavior: "smooth" });
      }
    });
  });

  let capKey = "";

  function renderProgress(P, rawTop, span) {
    const VH = window.innerHeight;
    const A = seg((-rawTop + VH * 0.55) / span, 0, 0.2);
    const TH = seg(P, CUT[1], CUT[2]);
    const T = TH * 0.82;
    const D = seg(P, 0.32, 0.49);
    const S = seg(P, 0.49, 0.66);
    const SH = seg(P, CUT[3], CUT[4]);
    const R2 = seg(P, CUT[4], 0.97);

    let phase = 0;
    while (phase < 4 && P >= CUT[phase + 1]) phase++;
    si.forEach((e, i) => {
      const on = i === phase;
      e.classList.toggle("on", on);
      if (on) e.setAttribute("aria-current", "step");
      else e.removeAttribute("aria-current");
    });
    bars.forEach((b, i) => b.style.setProperty("--f", seg(P, i ? CUT[i] : 0.02, CUT[i + 1])));

    const pr = pin.getBoundingClientRect();
    const br = fbody.getBoundingClientRect();
    const fx = br.left - pr.left;
    const fy = br.top - pr.top;
    const fw = br.width;
    const fh = br.height;
    const gut = br.left - pr.left;
    const N = order.length;
    let arrived = 0;
    let dropped = 0;
    const mob = window.innerWidth < 701;
    const capR = cap.getBoundingClientRect();
    const zt = fy + fh + 12;
    const zb = capR.top - pr.top - 10;
    const gw = (pr.width - 32 - 8) / 2;
    const rh = Math.max(54, (zb - zt) / 3);

    noise.forEach((o, j) => {
      const a = easeIO(seg(A, (o.k / N) * 0.78, (o.k / N) * 0.78 + 0.2));
      if (a > 0.5) arrived++;
      const x = seg(T, 0.02 + j * 0.035, 0.12 + j * 0.035);
      const f = seg(T, 0.1 + j * 0.035, 0.42 + j * 0.035);
      const fe = f * f;
      if (f > 0.5) dropped++;
      const mp = (mob && MOBP[j]) || o.lp;
      const lx = fx + (fw * mp[0]) / 100;
      const ly = fy + (fh * mp[1]) / 100;
      o.n.style.setProperty("--x", x.toFixed(3));
      o.n.style.opacity = a * (1 - fe);
      o.n.style.transform = `translate3d(${(lx + o.fall * fe * 3).toFixed(1)}px,${(
        ly +
        (1 - a) * -26 +
        fe * fh * 1.1
      ).toFixed(1)}px,0) rotate(${(o.rot + o.fall * fe).toFixed(1)}deg) scale(${(0.9 + 0.1 * a).toFixed(3)})`;
    });

    sig.forEach((o, i) => {
      const a = easeIO(seg(A, (o.k / N) * 0.78, (o.k / N) * 0.78 + 0.2));
      if (a > 0.5) arrived++;
      const t = easeIO(seg(TH, 0.3, 0.78));
      const lx = fx + (fw * o.lp[0]) / 100;
      const ly = fy + (fh * o.lp[1]) / 100;
      const nw = o.n.offsetWidth || 170;
      const out = gut > nw + 36;
      const ax = out ? (o.side ? fx + fw + 24 : fx - nw - 24) : o.side ? fx + fw - nw - 12 : fx + 12;
      const ay = fy + 16 + i * Math.min(72, fh / 6.3);
      const px = fx + (fw * o.pp[0]) / 100;
      const py = fy + (fh * o.pp[1]) / 100;
      const x = lx + (ax - lx) * t;
      const y = ly + (ay - ly) * t;
      const g = easeIO(seg(R2, 0.15 + i * 0.08, 0.5 + i * 0.08));
      const tx = o.n.querySelector(".ntx");

      if (mob) {
        const gx2 = 16 + (i % 2) * (gw + 8);
        const gy2 = zt + Math.floor(i / 2) * rh;
        tx.style.gridTemplateRows = 1 - g + "fr";
        tx.style.opacity = 1 - g;
        o.n.style.width = gw + "px";
        o.n.style.height = rh - 8 + "px";
        o.n.style.opacity = a;
        o.n.style.transform = `translate3d(${gx2.toFixed(1)}px,${(gy2 + (1 - a) * 24).toFixed(1)}px,0) rotate(${
          i % 2 ? 1.2 : -1.4
        }deg) scale(${(0.9 + 0.1 * a).toFixed(3)})`;
      } else {
        o.n.style.width = o.n.style.height = "";
        tx.style.gridTemplateRows = tx.style.opacity = "";
        o.n.style.opacity = a * (out ? 1 : 1 - 0.65 * t);
        o.n.style.transform = `translate3d(${x.toFixed(1)}px,${(y + (1 - a) * 30).toFixed(1)}px,0) rotate(${
          o.side ? 2.5 : -3
        }deg) scale(${((1 - 0.12 * t) * (0.85 + 0.15 * a)).toFixed(3)})`;
      }
      o.p.style.display = "none";
      const nr = o.n.querySelector(".nres");
      nr.style.gridTemplateRows = g + "fr";
      nr.style.opacity = g;
      o.link = [out, o.side, x, y, nw, px, py, easeIO(seg(S, 0.5 + i * 0.04, 0.78 + i * 0.04))];
    });

    const open = arrived - dropped;
    const shipped = SH > 0.65;
    if (badge) {
      badge.textContent = shipped
        ? "live · shipped ✓"
        : phase >= 2
          ? "6 hooks locked"
          : phase === 0
            ? `${arrived} incoming ideas`
            : `${open} hooks kept`;
      badge.className = "fbadge" + (shipped ? " f-ok" : phase ? " f-mid" : "");
      badge.style.visibility = arrived ? "visible" : "hidden";
    }

    const key = phase + ":" + (phase === 0 ? arrived : "");
    if (key !== capKey && cap) {
      const first = capKey.split(":")[0] !== String(phase);
      capKey = key;
      if (first) {
        cap.style.opacity = 0;
        setTimeout(() => {
          cap.innerHTML = CAPS[phase](arrived || NOISE.length + NOTES.length);
          cap.style.opacity = 1;
        }, 150);
      } else {
        cap.innerHTML = CAPS[phase](arrived);
      }
    }

    if (hint) {
      const hv = easeIO(seg(TH, 0.62, 0.9)) * (1 - seg(D, 0, 0.14));
      hint.style.opacity = hv;
      hint.style.transform = `scale(${(0.94 + 0.06 * hv).toFixed(3)})`;
    }

    const wn = wires.length || 1;
    wires.forEach((w, i) => {
      const v = seg(D, 0.04 + (i / wn) * 0.72, 0.04 + (i / wn) * 0.72 + 0.2);
      w.style.opacity = v;
      w.style.transform = v < 1 ? `translateY(${((1 - v) * 6).toFixed(1)}px)` : "";
    });

    if (linksSvg) {
      linksSvg.innerHTML = sig
        .map((o) => {
          if (!o.link) return "";
          const [out, side, x, y, nw, px, py, v] = o.link;
          if (!out || v <= 0) return "";
          const sx = side ? x : x + nw;
          const sy = y + 30;
          const ex = sx + (px - sx) * v;
          const ey = sy + (py - sy) * v;
          return (
            `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}"/>` +
            (v > 0.98 ? `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4"/>` : "")
          );
        })
        .join("");
    }

    if (frameEl && prEl) {
      const fr = frameEl.getBoundingClientRect();
      const prIn = easeIO(seg(SH, 0.02, 0.2));
      const prOut = seg(R2, 0, 0.14);
      const prX = fr.left - pr.left + fr.width * 0.5 - prEl.offsetWidth * 0.5;
      const prY = fr.top - pr.top + fr.height * 0.22;
      prEl.style.opacity = prIn * (1 - prOut);
      prEl.style.transform = `translate3d(${prX.toFixed(1)}px,${(prY + (1 - prIn) * 24).toFixed(1)}px,0) rotate(${(
        -2 *
        (1 - prIn)
      ).toFixed(2)}deg)`;
      [...prEl.querySelectorAll("li")].forEach((li, k) => li.classList.toggle("ok", SH > 0.22 + k * 0.1));
    }

    if (mergedEl) {
      mergedEl.classList.toggle("on", shipped);
      mergedEl.textContent = shipped ? "Live on the web ✓" : "Deploy -> production";
    }

    const wipe = easeIO(seg(S, 0.04, 0.6));
    fin.style.clipPath = `inset(0 ${((1 - wipe) * 100).toFixed(2)}% 0 0)`;
    if (scan) {
      scan.style.left = (wipe * 100).toFixed(2) + "%";
      scan.style.opacity = wipe > 0 && wipe < 1 ? 1 : 0;
    }
  }

  const st = ScrollTrigger.create({
    trigger: track,
    scroller: scroller || window,
    start: "top bottom",
    end: "bottom top",
    onUpdate: () => {
      const r = track.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const P = clamp(-r.top / span, 0, 1);
      renderProgress(P, r.top, span);
    },
  });

  return function cleanupManyHats() {
    if (st) st.kill();
    window.removeEventListener("resize", fit);
  };
}
