# Software Requirements & Implementation Document (SRD)
## Project: `hanniel404btw` — Personal Portfolio Website

---

## 1. Executive Summary & Core Product Vision

`hanniel404btw` is a multi-page, Awwwards-level interactive portfolio website built with **HTML5, CSS3, Vanilla JavaScript, GSAP (CustomEase, ScrollTrigger), Lenis, and Matter.js**.

The visual direction fuses **Warm Cream Minimalism (`#F5F3EE`)**, **Material UI Minimalist elevation & tactile feedback**, **early-2000s Liquid Glass specular highlights** (adapted to neutral cream/quartz tones), and **playful Figma/Canva craft elements** (hand-drawn jagged card borders, loop-de-loop SVG arrows, and editorial handwriting annotations).

### Strictly Enforced Global Constraints
* **Brand Name & Page Title:** Strictly `hanniel404btw` (`hanniel404` paired with `btw` in a complementary handwriting/editorial accent font). Never use "creative dev" or generic job titles.
* **Color Palette:** Warm Cream Minimalist (`#F5F3EE`), tonal off-whites (`#ECE9E1`, `#FFFFFF`), and deep ink (`#111111`). **Zero orange (`#FF4D2D` or similar) anywhere on the site.**
* **Typography & Font Pairings:** Clean **Helvetica** (`"Helvetica Neue", Helvetica, Arial, sans-serif`) as the primary UI foundation, paired with curated font combinations for `hanniel404` + `btw` and multi-font hover personalities. **Zero monospace fonts anywhere.**
* **Iconography:** Google **Material Symbols Outlined** (`material-symbols-outlined`) and custom inline SVG line art. **Zero emojis anywhere.**
* **No System/OS Gimmicks:** No macOS traffic lights, terminal bezels, gravestones, or manila folders.
* **Multi-Page Architecture:** Separate physical `.html` files (`index.html`, `projects.html`, `process.html`, `about.html`) sharing modular `.css` and `.js` files—never a JS-rendered single-page app.

---

## 2. Reference Links Directory

All technical architectures, motion choreography, and aesthetic details in this document are derived from the following references:

1. **Infinite Draggable Image Gallery (Canvas Virtualization & Expand/Collapse):**
   * [Codegrid — *This Infinite Image Gallery Goes Wherever You Drag It (Then Transforms on Click)*](https://www.youtube.com/watch?v=Xhb5vRydSj4)
2. **Hoverable Physics Pills (Matter.js + GSAP Elastic Row Expansion):**
   * [Codegrid — *This Overengineered GSAP Hover Animation Got Out Of Hand*](https://www.youtube.com/watch?v=-gcOrS8CnF0)
3. **Masked Character & Vertical Odometer Digit Reveal:**
   * [Codegrid — *Masked Character & Digit Reveal Animation*](https://youtu.be/jhYFlWeyUvA)
4. **Scroll-Triggered Two-Stage Chat UI (Repurposed for Creative Process):**
   * [Codegrid — *Scroll-Triggered Chat FAQ Animation*](https://youtu.be/zs0OH5Nz_jY)
5. **Trapdoor / Off-Canvas Split Menu Architecture:**
   * [Codegrid — *Trapdoor Off-Canvas Navigation Menu*](https://youtu.be/JsXqmhGMJcM)
6. **Multi-Personality Font Hover & Proximity Neighbor Parting:**
   * [Codegrid — *The GSAP Hover Animation Where Every Text Has a Second Personality*](https://youtu.be/6oEo68ZsLaQ)
7. **ScrollTrigger SVG Stroke Transition & Secret Content Swap:**
   * [Codegrid — *GSAP ScrollTrigger SVG Stroke Transition*](https://youtu.be/2iFqs0MmSs4)
8. **Visual & Editorial Inspiration:**
   * *Off Menu Studio* — Draggable complex refractive glassmorphism logo + hamburger pill.
   * *Windows XP / Aqua Liquid Glass Era* — Specular top-gloss bevels, milky translucent quartz surfaces, and tactile magnifier dock bounce (re-colored strictly to Cream `#F5F3EE` & Deep Ink `#111111`).
   * *huyml.co/about* — Open-head vector doodle collage & oversized faded background numerals.
   * *webdesign.kernjosh.com* — Warm paper-cream process sheet, handwritten annotations, and tiny animated margin stick-figure doodles.

---

## 3. Curated Font Pairings for `hanniel404` + `btw`

To give `hanniel404btw` a playful, expressive, and typographically rich identity (both in the main brand lockup and across interactive hover states), the system supports pairing and cycling distinct font personalities for `hanniel404` and `btw`:

| Pair ID | `hanniel404` Font | `btw` Font | Aesthetic Personality |
| :--- | :--- | :--- | :--- |
| **Pair 01 (Default Editorial)** | **Helvetica Neue** (`700`, tight `-0.04em` tracking) | **Instrument Serif** or **Playfair Display** (`Italic`, `400`) | Crisp Swiss minimalism contrasted with high-fashion italicized serif elegance. |
| **Pair 02 (Playful Craft)** | **Fredoka** (`600` / `700`, bubbly rounded) | **Patrick Hand** (`400`, neat marker handwriting) | Friendly, tactile sketchbook & Canva/Figma craft energy. |
| **Pair 03 (Raw Sketchbook)** | **Helvetica Neue** (`700`) | **Reenie Beanie** or **Shadows Into Light** (`400`) | Clean structural ink paired with loose, personal margin-note handwriting. |
| **Pair 04 (Gothic Contrast)** | **UnifrakturMaguntia** or **Pirata One** (Serious Gothic) | **Syne** (`700`, wide grotesque) | Dramatic blackletter weight paired with contemporary architectural grotesque. |

---

## 4. System Architecture & Directory Structure

```text
hanniel404btw/
├── index.html          # Home page (Odometer 404 loader, mood-swing / editorial hero, SVG stroke wipe)
├── projects.html       # Infinite draggable & 80% dead-zone pannable gallery (per-project fonts/cards/BG)
├── process.html        # Creative Process page (Scroll-triggered two-stage Chat UI + handwritten accordion)
├── about.html          # Separate About & Interests page (Open-brainstorm vector doodles & annotations)
├── css/
│   ├── global.css      # Cream palette, Material elevation, jagged borders, draggable glass pill, liquid dock, cursor
│   ├── home.css        # Odometer preloader, editorial home layout, SVG stroke transition layers
│   ├── projects.css    # Infinite canvas, 80% dead-zone viewport, dynamic BG, 3-column split expansion
│   ├── process.css     # Two-stage scroll-triggered chat bubbles & process steps
│   └── about.css       # About editorial layout, open-brainstorm vector doodles & annotations
├── js/
│   ├── guard.js        # Global highlight/selection disable + inspect/source/download protection
│   ├── cursor.js       # Context-aware GSAP quickTo custom cursor (font labels, project inspect, 404 jitter)
│   ├── transitions.js  # Custom GSAP page transition curtain / SVG stroke wipe between .html pages
│   ├── pill-nav.js     # Off Menu Studio draggable complex-glassmorphism pill + spinning hamburger -> X
│   ├── taskbar.js      # Floating XP-liquid-glass dock taskbar for instant page switching & 404 mood cycling
│   ├── menu.js         # Half-page trapdoor menu, multi-font hover personalities, Matter.js interest pills
│   ├── loader.js       # 000 -> 099 -> 100 -> 404 odometer cylinder animation & pill docking
│   ├── process-chat.js # Scroll-triggered two-stage Chat UI for Creative Process (typing dots -> expanded card)
│   ├── projects-data.js# Project objects with custom fonts, card aesthetics, dynamic BG colors, & 3-col data
│   └── gallery.js      # Infinite virtualized grid, 80% dead-zone panning, grab-to-shrink, wheel/touch, 3-col expand
└── assets/             # Project visuals & SVG doodles
```

---

## 5. Feature Specifications & Reference Code Extractions

---

### Module A: Rolling Odometer Preloader & Top-Center Pill Docking
**Reference:** [Codegrid — Masked Character & Digit Reveal (`youtu.be/jhYFlWeyUvA`)](https://youtu.be/jhYFlWeyUvA)

#### A1. Behavioral Requirements
1. **True Vertical Digit Cylinders:** Each digit position (`0`, `0`, `0`) renders as a vertical strip (`0` through `9`) inside an `overflow: hidden` mask. When transitioning from `01` to `02`, the `1` slides upward out of view while the `2` slides upward into place.
2. **Pacing & Copy:**
   * Loader sits on a deep blue-black screen (`#060913`).
   * Rolls smoothly from `000` to `099`, decelerating near `099`.
   * Holds on `099` with status text: `"almost there..."`
   * Switches to `100` with status text: `"well, this is awkward"`
   * Speedruns the digit rolls from `100` up to **`404`**.
3. **Cream Stage & Top-Center Pill Docking:**
   * A large **Cream (`#F5F3EE`)** main content square slides up from the bottom against the blue-black background.
   * Simultaneously, `404` slides right while `hanniel` slides up from underneath on top of the cream surface to form `hanniel404`.
   * `btw` (in its paired italicized serif / handwriting font) zips in from the right and bumps the entire `hanniel404btw` lockup to center.
   * The complete `hanniel404btw` lockup docks smoothly into the **exact top-center** draggable glassmorphism pill (`#nav-pill-container`).

#### A2. Implementation Code (`js/loader.js`)
```javascript
gsap.registerPlugin(CustomEase);
CustomEase.create("hop", "0.9, 0, 0.1, 1");

export function initOdometerLoader() {
  const loader = document.getElementById("loader-screen");
  const statusText = document.getElementById("loader-status");
  const creamStage = document.getElementById("cream-stage");
  const strips = document.querySelectorAll(".digit-strip");
  const brandStage = document.getElementById("brand-stage");
  const brandHanniel = document.getElementById("brand-hanniel");
  const brand404 = document.getElementById("brand-404");
  const brandBtw = document.getElementById("brand-btw");
  const navPillSlot = document.getElementById("nav-pill-brand-slot");

  function setOdometerValue(num, duration = 0.4, ease = "power2.out") {
    const str = String(Math.round(num)).padStart(3, "0");
    str.split("").forEach((digit, idx) => {
      gsap.to(strips[idx], {
        yPercent: -parseInt(digit, 10) * 10,
        duration,
        ease,
      });
    });
  }

  const counterProxy = { val: 0 };
  const tl = gsap.timeline();

  tl.to(counterProxy, {
    val: 99,
    duration: 1.8,
    ease: "power3.out",
    onUpdate: () => {
      const c = Math.floor(counterProxy.val);
      gsap.set(strips[0], { yPercent: -Math.floor(c / 100) * 10 });
      gsap.set(strips[1], { yPercent: -Math.floor((c % 100) / 10) * 10 });
      gsap.set(strips[2], { yPercent: -(c % 10) * 10 });
    },
  })
    .call(() => (statusText.textContent = "almost there..."))
    .to({}, { duration: 0.9 })
    .call(() => {
      setOdometerValue(100, 0.35, "hop");
      statusText.textContent = "well, this is awkward";
    })
    .to({}, { duration: 0.75 })
    .to(counterProxy, {
      val: 404,
      duration: 0.55,
      ease: "power2.in",
      onStart: () => (counterProxy.val = 100),
      onUpdate: () => {
        const c = Math.round(counterProxy.val);
        gsap.set(strips[0], { yPercent: -Math.floor(c / 100) * 10 });
        gsap.set(strips[1], { yPercent: -Math.floor((c % 100) / 10) * 10 });
        gsap.set(strips[2], { yPercent: -(c % 10) * 10 });
      },
    })
    .to(creamStage, { y: "0%", duration: 0.95, ease: "hop" }, "+=0.15")
    .to(".odometer-wrapper", { x: 80, opacity: 0, duration: 0.55, ease: "hop" }, "<0.1")
    .to(brandHanniel, { y: "0%", duration: 0.75, ease: "hop" }, "<0.15")
    .to(brand404, { opacity: 1, x: 0, duration: 0.65, ease: "hop" }, "<0.05")
    .to(brandBtw, { opacity: 1, x: 0, duration: 0.5, ease: "back.out(1.7)" }, "+=0.1")
    .fromTo("#brand-lockup", { x: 28 }, { x: 0, duration: 0.45, ease: "elastic.out(1, 0.6)" }, "<0.05")
    .add(() => {
      const navRect = navPillSlot.getBoundingClientRect();
      const stageRect = brandStage.getBoundingClientRect();
      const dx = navRect.left + navRect.width / 2 - (stageRect.left + stageRect.width / 2);
      const dy = navRect.top + navRect.height / 2 - (stageRect.top + stageRect.height / 2);

      gsap.to(brandStage, {
        x: dx,
        y: dy,
        scale: 0.36,
        duration: 0.85,
        ease: "hop",
      });
    }, "+=0.25")
    .to(
      loader,
      {
        opacity: 0,
        duration: 0.45,
        onComplete: () => (loader.style.display = "none"),
      },
      "+=0.35"
    );
}
```

---

### Module B: Off Menu Studio Draggable Glassmorphism Pill + Spinning Hamburger (`X`)
**References:** Off Menu Studio draggable glassmorphism pill + [Codegrid — Trapdoor Menu (`youtu.be/JsXqmhGMJcM`)](https://youtu.be/JsXqmhGMJcM)

#### B1. Behavioral Requirements
1. **Complex Multi-Layered Glassmorphism Pill (Top-Center):**
   * Centered at the top of the viewport (`top: 24px; left: 50%; transform: translateX(-50%)`).
   * Houses the **spinning hamburger-to-`X` icon on the left** and the **`hanniel404btw` brand lockup** beside it inside a tactile, multi-layered refractive glass capsule (layered `backdrop-filter: blur(20px) saturate(180%)`, inner specular top/bottom rim highlights, subtle chromatic border refraction, and soft ambient elevation shadow).
2. **Draggable Floating Pill Physics:**
   * Visitors can grab and drag the entire navigation pill anywhere around the viewport with smooth pointer inertia and viewport edge clamping, plus double-click to snap back to top-center.
3. **Spinning & Morphing Hamburger (`→ X`):**
   * Clicking the left hamburger trigger spins the icon 180° and morphs its hairline bars cleanly into an `X` while opening the half-page (`50vw`) editorial drawer.

#### B2. Glassmorphism Pill CSS (`css/global.css`)
```css
.floating-nav-pill {
  position: fixed;
  top: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 400;
  display: inline-flex;
  align-items: center;
  gap: 1rem;
  padding: 0.55rem 1.25rem 0.55rem 0.75rem;
  border-radius: 999px;
  cursor: grab;
  user-select: none;
  touch-action: none;

  /* Complex multi-layered refractive glassmorphism */
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.74) 0%,
    rgba(245, 243, 238, 0.44) 50%,
    rgba(255, 255, 255, 0.68) 100%
  );
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow:
    0 12px 32px rgba(17, 17, 17, 0.08),
    0 2px 6px rgba(17, 17, 17, 0.04),
    inset 0 1.5px 1px rgba(255, 255, 255, 0.95),
    inset 0 -1.5px 2px rgba(17, 17, 17, 0.08);
}

.floating-nav-pill:active {
  cursor: grabbing;
}
```

---

### Module C: Floating Liquid-Glass Taskbar / Dock (XP Liquid Era x Cream Minimalist)
**Inspiration:** Early-2000s Windows XP / Aqua liquid specular bevels re-interpreted in neutral Cream (`#F5F3EE`) & Deep Ink (`#111111`)

#### C1. Architectural Role (Complements Top Draggable Pill)
* **Why Both Exist:** The top draggable glass pill owns the **brand identity (`hanniel404btw`) + multi-font personality menu drawer (`6oEo68ZsLaQ`)**, while the bottom floating **Liquid-Glass Taskbar Dock** provides instant one-tap switching between separate `.html` pages and playful status/font-pair toggles without opening the full drawer.
* **Visual Styling:**
  * Pinned at `bottom: 1.25rem; left: 50%; transform: translateX(-50%)` (and auto-compacting in `projects.html` so it never blocks canvas panning).
  * Features an **XP/Aqua liquid-glass top specular gloss band** (`::before` linear gradient sheen across the upper 48% of the capsule), recessed tactile icon buttons (`Material Symbols Outlined`, zero emojis), an active indicator dot under the current `.html` page, and a vertical hairline separator before the interactive **Font-Pair / 404-Mood Switcher** button.
  * Hovering dock buttons applies a smooth macOS/XP liquid magnifier lift (`scale: 1.18`, `y: -6px` with GSAP `back.out(2)`), paired with a cute tiny handwritten/SVG peek-out tooltip above the hovered icon.

#### C2. Liquid-Glass Taskbar CSS & JS (`css/global.css` & `js/taskbar.js`)
```css
.liquid-taskbar {
  position: fixed;
  bottom: 1.25rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 380;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.65rem;
  border-radius: 22px;
  overflow: visible;

  /* Neutral Cream + XP/Aqua Liquid Specular Glass */
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.85) 0%,
    rgba(245, 243, 238, 0.55) 48%,
    rgba(232, 228, 219, 0.65) 52%,
    rgba(255, 255, 255, 0.78) 100%
  );
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow:
    0 14px 34px rgba(17, 17, 17, 0.1),
    0 2px 6px rgba(17, 17, 17, 0.05),
    inset 0 2px 1px rgba(255, 255, 255, 1),
    inset 0 -2px 3px rgba(17, 17, 17, 0.09);
}

/* Liquid top gloss reflection */
.liquid-taskbar::before {
  content: "";
  position: absolute;
  top: 2px;
  left: 8px;
  right: 8px;
  height: 44%;
  border-radius: 18px 18px 40% 40%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.05) 100%);
  pointer-events: none;
}

.dock-item {
  position: relative;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  border: 1px solid rgba(17, 17, 17, 0.08);
  background: rgba(255, 255, 255, 0.55);
  color: #111111;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 2px 5px rgba(17, 17, 17, 0.06);
}

.dock-item.active::after {
  content: "";
  position: absolute;
  bottom: -6px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background-color: #111111;
}

.dock-divider {
  width: 1px;
  height: 26px;
  background: rgba(17, 17, 17, 0.14);
  margin: 0 0.2rem;
}
```

---

### Module D: Context-Aware Custom GSAP Cursor (`js/cursor.js`)
#### D1. Behavioral Requirements
1. **Smooth Spring Reticle (`gsap.quickTo`):**
   * Replaces the default pointer on hover-capable devices (`@media (hover: hover)`) with a crisp `8px` deep-ink dot (`#111111`) and a `34px` trailing ring (`1px solid rgba(17,17,17,0.35)`) driven by `gsap.quickTo` at 60fps.
2. **Context Morphs & Micro-Labels:**
   * **Multi-Font Menu Links:** Expands into a frosted glass pill showing the active font personality name (e.g., *handwriting*, *gothic*, *italic serif*, *bubbly*).
   * **Project Cards (`projects.html`):** Morphs into an **"inspect"** badge styled with that project's ink/surface contrast; switches to **"grabbing"** while dragging the infinite map.
   * **Liquid Taskbar & Buttons:** Snaps softly around the button with a subtle scale pulse.
   * **Touch Device Auto-Disable:** Completely hidden on touchscreens (`@media (hover: none)`) so Android/iOS touch interactions remain completely native.

#### D2. Implementation Code (`js/cursor.js`)
```javascript
export function initCustomCursor() {
  if (!window.matchMedia("(hover: hover)").matches) return;

  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  const label = document.getElementById("cursor-label");

  const xDot = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
  const yDot = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
  const xRing = gsap.quickTo(ring, "x", { duration: 0.35, ease: "power3" });
  const yRing = gsap.quickTo(ring, "y", { duration: 0.35, ease: "power3" });

  window.addEventListener("mousemove", (e) => {
    xDot(e.clientX);
    yDot(e.clientY);
    xRing(e.clientX);
    yRing(e.clientY);
  });

  document.addEventListener("mouseover", (e) => {
    const target = e.target.closest("[data-cursor]");
    if (target) {
      label.textContent = target.dataset.cursor;
      gsap.to(ring, { width: 84, height: 32, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.85)", duration: 0.25 });
      gsap.to(label, { opacity: 1, duration: 0.2 });
    } else {
      gsap.to(ring, { width: 34, height: 34, borderRadius: "50%", backgroundColor: "transparent", duration: 0.25 });
      gsap.to(label, { opacity: 0, duration: 0.15 });
    }
  });
}
```

---

### Module E: Multi-Font Personality Menu + Proximity Parting + Matter.js Pills
**References:**
* [Codegrid — Multi-Personality Font Hover & Proximity Parting (`youtu.be/6oEo68ZsLaQ`)](https://youtu.be/6oEo68ZsLaQ)
* [Codegrid — Matter.js Falling Physics Pills (`youtube.com/watch?v=-gcOrS8CnF0`)](https://www.youtube.com/watch?v=-gcOrS8CnF0)

#### E1. Behavioral Requirements
1. **Distinct Second-Personality Fonts per Link:** Each link in the half-page (`50vw`) menu drawer stacks two typefaces in a CSS grid cell and squishes/blurs/morphs on hover into a completely different personality:
   * `Home` → **Handwriting** (*Patrick Hand* / *Reenie Beanie*)
   * `Projects` → **Serious Gothic / Blackletter** (*UnifrakturMaguntia* / *Pirata One*)
   * `Process` → **Beautiful Grotesque / Italic Serif** (*Instrument Serif* Italic / *Syne*)
   * `About` → **Bubbly Playful** (*Fredoka* / *Rubik Bubbles*)
2. **Inverse-Distance Proximity Parting & Floating Preview Cards:**
   * Hovering any link expands its row height while compressing neighboring rows proportionally using inverse distance (`1 / Math.abs(index - hoveredIndex)`).
   * Four small rotated preview cards pop in (`scale: 0 → 1` with `elastic.out`) and follow the cursor smoothly (`followY` + subtle horizontal/rotational jitter).
3. **Matter.js Falling Interest Pills:**
   * Hovering/tapping the **Interests** zone inside the menu drops chamfered capsule pills (`Matter.js` rigid bodies) that bounce and stack at the bottom of the drawer; clicking any pill navigates directly to the linked `.html` page/section.

---

### Module F: Creative Process Page — Scroll-Triggered Two-Stage Chat UI (`process.html`)
**Reference:** [Codegrid — Scroll-Triggered Chat FAQ (`youtu.be/zs0OH5Nz_jY`)](https://youtu.be/zs0OH5Nz_jY)

#### F1. Behavioral Requirements
* Repurposed from an FAQ into **`process.html`** (Creative Process walkthrough) paired with a clean handwritten accordion inspired by `webdesign.kernjosh.com`.
* **Two-Stage Scroll Reveal:**
  1. Each message bubble enters as a compact `60px` circle containing **3 pulsing typing dots**.
  2. Scrolling further expands the bubble outward/downward into the full Material message card while fading out the dots and revealing the step details—reversing cleanly when scrolling back up.

---

### Module G: SVG Stroke Scroll Wipe & Custom Page Transitions
**Reference:** [Codegrid — ScrollTrigger SVG Stroke Transition (`youtu.be/2iFqs0MmSs4`)](https://youtu.be/2iFqs0MmSs4)

#### G1. Behavioral Requirements
1. **Scroll-Driven Secret Content Swap (`index.html`):** Pinned `ScrollTrigger` animates horizontal rows of thick rounded SVG strokes (`strokeDasharray` / `strokeDashoffset`) with darker offset outlines across the viewport. At `progress > 0.5`—while the strokes blanket the screen—the underlying section content swaps seamlessly before the strokes sweep off-screen.
2. **Multi-Page Link Transition (`js/transitions.js`):** Clicking any link between `index.html`, `projects.html`, `process.html`, and `about.html` intercepts navigation, sweeps a layered cream/ink SVG stroke curtain across the screen (`0.55s`, `hop` ease), navigates to the target `.html` page, and parts the curtain on arrival.

---

### Module H: Infinite Draggable Gallery (`projects.html`) — Per-Project Fonts, Card Aesthetics, Dynamic Hover BG, 80% Dead-Zone & 3-Column Split Expansion
**Reference:** [Codegrid — Infinite Draggable Image Gallery (`youtube.com/watch?v=Xhb5vRydSj4`)](https://www.youtube.com/watch?v=Xhb5vRydSj4)

#### H1. Behavioral Requirements
1. **Per-Project Unique Font, Card Design & Dynamic Hover Background:**
   * Every project card in `projects.html` is individually designed around **that specific project's visual aesthetic and typography**:
     * Its title, tag, and card layout render in that project's signature font pairing (e.g., *Helvetica + Italic Serif*, *Fredoka + Patrick Hand*, *Gothic Display*, or *Wide Grotesque*) and custom card surface/border style (jagged hand-drawn ink border, crisp Material tonal card, Swiss editorial specimen, or soft pastel block).
   * **Hover Background Color Shift:** Hovering over any project card smoothly transitions the entire `projects.html` viewport background (`backgroundColor`) to that project's signature background tint (`hoverBg`), returning to Warm Cream (`#F5F3EE`) when the pointer leaves.
2. **Invisible 80% Center Safe-Zone Panning:**
   * Moving the cursor inside the centered `80vw × 80vh` invisible rectangle keeps the canvas calm; moving outside that boundary smoothly pans the map proportionally.
3. **Grab-to-Shrink Whole Map, Mouse Scroll & Android Touch:**
   * Pressing/dragging smoothly scales the entire canvas wrapper down (`scale: 0.86`) via GSAP so you feel the whole map being grabbed, then restores smoothly (`scale: 1`, `elastic.out`) on release.
   * Supports multi-directional mouse wheel / trackpad scrolling and Android touch dragging (`touch-action: none`).
4. **Crisp Tap Pulse & 3-Column Split Expansion:**
   * Tapping a card triggers a rapid shrink-and-restore pulse (`scale: 0.92 → 1.0`), then expands it to center screen with:
     * **Left Column (Left of Image Card):** Project Title (in its unique project font), Tags, Client, Date Made, and Short Description.
     * **Center Column:** The expanded project visual card.
     * **Right Column (Right of Image Card):** How I Made It (process breakdown), Tools/Stack Used, and behind-the-scenes notes.

---

### Module I: Cute Button Peek-Out Micro-Interactions & Global Guard
1. **Cute Peek-Out Hover Interactions:** Primary buttons and taskbar icons feature hidden inline SVG doodles/mascots/annotations tucked behind them (`translateY(100%)` / `rotate(-12deg)`) that peek out playfully (`back.out(2)`) on hover—such as a tiny sketchy character waving, a pair of peeking eyes, or a handwritten *"click me pls"* tag.
2. **Global Guard (`js/guard.js`):** Disables text selection (`selectstart`, `user-select: none`), asset dragging (`dragstart`), right-click context menus (`contextmenu`), and inspect/view-source/save keyboard shortcuts (`F12`, `Ctrl/Cmd+Shift+I/J/C`, `Ctrl/Cmd+U`, `Ctrl/Cmd+S`).

---

## 6. AI Implementation Prompts (Modular Handoff)

### Prompt 1 — Global Shell, Draggable Glass Pill, Liquid-Glass Taskbar, Custom Cursor & Multi-Font Menu
> "Build `css/global.css`, `js/pill-nav.js`, `js/taskbar.js`, `js/cursor.js`, `js/menu.js`, `js/transitions.js`, and `js/guard.js` for `hanniel404btw`. Use a warm cream (`#F5F3EE`) Material-minimalist palette with deep ink (`#111111`), zero orange, zero monospace fonts, and Google Material Symbols Outlined (no emojis). Implement a top-center draggable refractive glassmorphism pill containing a spinning hamburger-to-X button on the left and the `hanniel404btw` brand lockup (using curated pairings like Helvetica + Italic Serif and Fredoka + Patrick Hand). Add a bottom floating XP/Aqua liquid-glass taskbar dock for instant page switching and font-pair cycling, plus a context-aware GSAP `quickTo` custom cursor. Clicking the top hamburger opens a 50vw half-page drawer where hovering links squishes/blurs/morphs them into distinct fonts (Handwriting, Serious Gothic, Italic Serif/Grotesque, Bubbly Fredoka) with inverse-distance neighbor parting and Matter.js falling interest pills."

### Prompt 2 — Odometer `000 → 099 → 100 → 404` Loader & Dock Reveal
> "Build `js/loader.js` and `css/home.css` for `index.html` using GSAP CustomEase. Render three vertical odometer digit cylinders (`0`–`9` inside masked overflow containers) so digits slide vertically out/in on every increment. Roll from `000` to `099`, hold on `099` with 'almost there...', switch to `100` with 'well, this is awkward', then speedrun to `404`. Slide a large `#F5F3EE` cream main content square upward against the `#060913` blue-black loader background while `404` slides right, `hanniel` slides up underneath, `btw` (in Patrick Hand / italicized serif) zips in from the right bumping `hanniel404btw` to center, and the lockup docks cleanly into the top-center glass pill."

### Prompt 3 — Infinite Project Gallery (`projects.html`) & Creative Process Chat (`process.html`)
> "Build `projects.html`, `css/projects.css`, `js/projects-data.js`, and `js/gallery.js`, plus `process.html` and `js/process-chat.js`. In `projects.html`, create a virtualized infinite pannable grid where each card uses the unique font pairing and card aesthetic of its project, and hovering any card smoothly transitions the entire page background color (`hoverPageBg`). Keep movement calm inside an invisible centered `80vw x 80vh` dead-zone and pan smoothly when the cursor moves outside it. Support mouse drag (scaling the entire canvas wrapper down to `0.86` on grab and restoring on release), mouse wheel scroll, and Android touch drag. Clicking a card triggers a crisp shrink-and-restore pulse, then expands it to center screen with Title, Tags, Client, Date Made, and Short Description on the left, and How I Made It + Tools Used on the right. In `process.html`, implement a scroll-triggered two-stage Chat UI where bubbles appear as small circles with 3 pulsing typing dots before expanding into full process step cards."