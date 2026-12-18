# The Chubbitz Brand Design System & Implementation Guide

## 1. Project Brief: How This Client Website Was Built

**Client:** Josiah (`@TheChubbitz`), a 3D animator building a short-form animated series where brands sponsor custom characters living in a virtual world.

**Core Goal:** Translate the tactile, hand-crafted, 3D-toy-meets-sketchbook energy of *The Chubbitz* into a fast, zero-build static website that converts both **brand sponsors** and **fan supporters** without looking like a generic SaaS template.

### Architecture & Tech Stack
- **Zero-Build Static Multi-Page Site:** Pure HTML5, CSS3 (`assets/styles.css`), and vanilla ES5/ES6 JavaScript (`assets/site.js`) with no bundler, framework, or runtime dependencies required.
- **Optional Progressive Enhancement:** GSAP (`3.12.5` via CDN) is used only when available for elastic spring micro-interactions, with automatic fallback and `prefers-reduced-motion` support.
- **Data-Driven Content:** Homepage characters, brand sponsors, merch Polaroids, and supporter wall entries live in `assets/chubbitz-data.json`. Growth metrics live in `data/followers.json` (with automated updates via `scripts/update-growth.mjs` and `.github/workflows/update-growth.yml`).
- **Shared Global Chrome (`assets/site.js`):** Injects SVG wobble filters, standardizes the sticky navbar + sliding hover pill + mobile drawer + dropdown menus, standardizes the footer, injects the Back-to-Top button, handles external-link confirmation modals (`#leave-modal`), and powers character hover quips across all 15+ pages.

### Page Map
| Route | Purpose |
| --- | --- |
| `/` | Main hub: hero + B-roll reel, infinite 3D character carousel, brand sponsors spotlight, taped Polaroid shop, supporter wall, latest videos, closing CTA |
| `/support/` | Fan (`?is=fan`) & Brand (`?is=brand`) crowdfund page with scribble progress bar, annual toggle slider, and mystery Chubbitz video |
| `/growth/` | Multi-platform follower tracker (7d / 30d / All pill slider, interactive SVG curve, mouse-tracking eyeballs) |
| `/about/` | Creator origin story, timeline, and series breakdown |
| `/chubbitz/` | Full cast roster grid |
| `/bashtv/`, `/bashtv/chubbolator/`, `/bashtv/chubbitz-games/`, `/chubbash/` | Community game jams, no-code creator hub, and browser character maker |
| `/discord-guide/`, `/apply/freelancer/`, `/shop/wallpaper-01/`, `/privacy/`, `/terms/`, `404.html` | Community onboarding, redirect page, product showcase, legal pages, and custom 404 |

---

## 2. Brand Design System

### Color Palette (`:root` in `assets/styles.css`)
Warm cream sketchbook paper paired with deep charcoal ink (never pure `#000000` or `#ffffff`) and flat pastel-pop accents:

| Token | Hex / Value | Role |
| --- | --- | --- |
| `--paper` | `#f3efe4` | Primary page background (warm cream) |
| `--paper-2` | `#e7e1d2` | Secondary surface / subtle dividers |
| `--card` | `#fffdf8` | Card & modal surface (warm ivory) |
| `--ink` | `#22242a` | Primary text, borders, hard shadows |
| `--ink-soft` | `#4e5360` | Subtitles, secondary copy, muted links |
| `--ink-faint` | `#787d8a` | Captions, sponsor tags, metadata |
| `--blue` | `#5b96f7` | Primary brand blue |
| `--blue-deep` | `#2b67d8` | Highlight text & price accents |
| `--sky` | `#8ec9ff` | Soft sky tint |
| `--yellow` | `#ffd24c` | Primary CTA button fill (`Sponsor!`, `Make your Chubbitz`) |
| `--coral` | `#ff7c52` | Warm accent & Polaroid tape tint |
| `--mint` | `#42b883` | Positive deltas & mint buttons |
| `--pink` | `#ec4899` | Character/category accent |
| `--purple` | `#8b5cf6` | Character/category accent |
| `--line` | `rgba(34, 36, 42, 0.14)` | Hairline separators |

### Subtle Paper Grain Texture
Applied directly on `body` using an inline SVG `feTurbulence` data URI at `opacity="0.045"` so the cream background feels like physical cardstock:
```css
body {
  background-color: var(--paper);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23g)' opacity='0.045'/%3E%3C/svg%3E");
}
```

### Typography & Language / Tone Rules
- **Display (`--font-display`):** `"Fredoka", system-ui, sans-serif` — rounded, friendly, chunky headings, buttons, and character names.
- **Bubble (`--font-bubble`):** `"Sniglet", "Fredoka", system-ui, sans-serif` — playful display accents.
- **Handwritten (`--font-hand`):** `"Patrick Hand", cursive, sans-serif` — annotations, sponsor tags (`"Sponsored by @Porkbun"`), and wiggle-arrow callouts (`"brands & fans, start here!"`).
- **Body (`--font-body`):** `"Nunito", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` — clean, highly readable body copy, metrics, and UI controls.
- **Voice & Copy Rules:**
  - Conversational, self-aware creator voice (short punchy sentences, lowercase handwritten notes under section headers).
  - **Zero emojis** anywhere in the UI (replaced with crisp custom inline SVGs).
  - **Zero em dashes** in copy.

---

## 3. Card Styling & Component Specifics

### Tactile Wobbly Cards (`.wob` and `.wob-sm`)
Never apply `filter: url(#wobble)` directly to a card containing text, or the text itself will warp and blur. Instead, render the background, border, shadow, and SVG filter on a `::before` pseudo-element behind the content:

- **Asymmetric `border-radius`:** Use four slightly different corner radii (`--r: 28px 24px 32px 26px`) so cards never look like sterile rectangles.
- **Hard Offset Shadow:** `box-shadow: 3px 4px 0 rgba(34, 36, 42, 0.12)` for crisp paper-cutout depth.
- **Flat Solid Buttons (`.pill-btn`):** Zero gradients. Uses `--r: 999px` with `.wob-sm`, color modifiers (`.is-blue`, `.is-mint`, `.is-coral`, `.is-white`, `.is-ink`), and a springy hover tilt (`transform: translateY(-2px) rotate(-1deg)`).
- **3D Pop-Out Character Cards:** `.chub-card` uses `overflow: visible` with a tinted inner visual stage (`.chub-visual`), and the character PNG (`.chub-photo`) uses `margin-top: -34px` + `drop-shadow` so characters physically pop out above the card frame.
- **Taped Polaroid Cards (`.polaroid`):** White card border with `.polaroid::before` styled as a semi-transparent tilted masking tape strip (`rotate(-3deg)`).
- **Hand-Drawn Scribble Progress Bar (`.scribble-progress`):** Pill track with `#415cf5` border, `#7c97ff` fill, and `filter: url(#wobble-sm)`.

---

## 4. How to Code the Jagged / Hand-Drawn Edges & Line Boil

### A. Static Jagged / Hand-Drawn Edges (`#wobble` and `#wobble-sm`)

#### Step 1: Inject the SVG Displacement Filters (`assets/site.js`)
`ensureWobbleSvg()` prepends a hidden, zero-size `<svg>` to `<body>` containing two `<filter>` definitions powered by `feTurbulence` + `feDisplacementMap`:

```js
function ensureWobbleSvg() {
  if (document.getElementById("chubbitz-wobble-defs")) return;
  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("id", "chubbitz-wobble-defs");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
  svg.innerHTML =
    "<defs>" +
      '<filter id="wobble" x="-6%" y="-6%" width="112%" height="112%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" result="noise"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G"/>' +
      "</filter>" +
      '<filter id="wobble-sm" x="-6%" y="-6%" width="112%" height="112%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="3" result="noise"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" xChannelSelector="R" yChannelSelector="G"/>' +
      "</filter>" +
    "</defs>";
  document.body.prepend(svg);
}
```

#### Step 2: Apply the Filter to `::before` Only (`assets/styles.css`)
```css
.wob, .wob-sm {
  position: relative;
  isolation: isolate; /* Keeps z-index: -1 scoped inside the card */
}

.wob::before, .wob-sm::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--fill, var(--card));
  border: var(--bw, 3px) solid var(--bc, var(--ink));
  border-radius: var(--r, 28px 24px 32px 26px);
  filter: url(#wobble);
  box-shadow: var(--shadow, 3px 4px 0 rgba(34, 36, 42, 0.12));
  pointer-events: none;
  transition: transform 0.18s ease, background-color 0.18s ease;
}

.wob-sm::before {
  --bw: 2.5px;
  --r: 20px 18px 22px 18px;
  --shadow: 2px 3px 0 rgba(34, 36, 42, 0.12);
  filter: url(#wobble-sm);
}
```

**Why `x="-6%" y="-6%" width="112%" height="112%"` matters:** SVG filter regions clip at `0%..100%` by default. Expanding the filter region by `6%` on all sides prevents displaced borders/shadows from getting sliced off.

---

### B. Stop-Motion "Line Boil" (~7 fps Hand-Inked Wiggle)

#### Step 1: Four Seeded SVG Filters in HTML (right after `<body>`)
```html
<svg aria-hidden="true" width="0" height="0" style="position:absolute;pointer-events:none;">
  <defs>
    <filter id="boil-0"><feTurbulence type="turbulence" baseFrequency="0.015" numOctaves="2" seed="1" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="boil-1"><feTurbulence type="turbulence" baseFrequency="0.015" numOctaves="2" seed="2" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="boil-2"><feTurbulence type="turbulence" baseFrequency="0.015" numOctaves="2" seed="3" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="boil-3"><feTurbulence type="turbulence" baseFrequency="0.015" numOctaves="2" seed="4" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
</svg>
```

#### Step 2: Stepped CSS Keyframes (`assets/styles.css`)
Using `steps(1)` snaps between the 4 seeds with zero smooth interpolation, mimicking 7 fps traced cel animation:
```css
@keyframes lineBoil {
  0% { filter: url(#boil-0); }
  25% { filter: url(#boil-1); }
  50% { filter: url(#boil-2); }
  75% { filter: url(#boil-3); }
}

.boil,
.nav-brand,
.footer-wiggle-arrow,
.hero-sponsor-note svg,
.mystery-callout svg {
  animation: lineBoil 0.56s steps(1) infinite;
  will-change: filter;
}

.boil-hover:hover,
.boil-hover:active {
  animation: lineBoil 0.56s steps(1) infinite;
  will-change: filter;
}

@media (prefers-reduced-motion: reduce) {
  .boil,
  .nav-brand,
  .footer-wiggle-arrow,
  .hero-sponsor-note svg,
  .mystery-callout svg,
  .boil-hover,
  .boil-hover:hover,
  .boil-hover:active {
    animation: none !important;
    filter: none !important;
  }
}
```
**Restraint Rule:** Keep line boil strictly on the `@TheChubbitz` hero/navbar wordmark and hand-drawn wiggle arrows. Keep body copy, pricing, follower metrics, video frames, and navigation links crisp.

---

## 5. How to Tweak This System for a Different Client

1. **Swap Brand Palette (`assets/styles.css` `:root`)**
   - Keep the 3-layer neutral structure (`--paper`, `--card`, `--ink`) and swap `--paper` for the client's canvas (e.g., `#f8f7f4` cool studio white, `#16181d` dark zine mode with `#f3efe4` ink, or `#fdf2f8` pastel blush).
   - Replace `--blue` / `--yellow` / `--coral` with the client's 1 primary + 2 accent colors.
   - Update `<meta name="theme-color">` in each HTML `<head>` to match `--paper`.

2. **Swap Typography (`<link>` + `:root`)**
   - Keep the **3-font hierarchy** (Chunky Display + Handwritten Annotation + Clean Geometric/Humanist Body):
     - *Playful / Indie Brand:* `Fredoka` + `Patrick Hand` + `Nunito`
     - *Editorial / Zine Brand:* `Fraunces` + `Caveat` + `Plus Jakarta Sans`
     - *Tech / Dev Brand:* `Space Grotesk` + `JetBrains Mono` + `Inter`

3. **Dial the Jagged Edge Intensity (`#wobble` / `#wobble-sm`)**
   Adjust `baseFrequency` (how tight the waves are) and `scale` (how far the pixels displace):

   | Vibe | `baseFrequency` | `scale` | Use Case |
   | --- | --- | --- | --- |
   | Subtle architectural sketch | `0.012` | `1.1` | Clean studios, portfolios, agencies |
   | Hand-inked paper craft *(current)* | `0.018` | `2.2` | Animation, games, creator brands |
   | Chaotic comic / punk zine | `0.030` | `3.8` | Streetwear, music, indie comics |

4. **Control Border Thickness & Shadow Style**
   - Change `--bw` (`3px` -> `2px` for lighter editorial feel, or `4px` for bold sticker look).
   - Change `--shadow` (`3px 4px 0` hard offset -> `0 10px 24px rgba(...)` soft elevation).
   - Customize per-card color/shape inline with CSS custom properties:
     ```html
     <div class="wob" style="--fill:#fff0ea; --bc:#ff6b3d; --r:36px 24px 30px 28px;">...</div>
     ```

5. **Adjust Line Boil Speed & Targets**
   - Speed: `0.56s` (`~7 fps` for 4 frames) can be slowed to `0.8s` (`5 fps`, calmer) or sped up to `0.4s` (`10 fps`, frantic).
   - Targets: Add `.boil` to logo/arrows only for restraint, or `.boil-hover` to interactive cards/stickers when a client wants extra tactile feedback.

6. **Swap Client Content (`assets/chubbitz-data.json` & `assets/site.js`)**
   - Update `assets/chubbitz-data.json` (or rename it to `assets/site-data.json`) with the new client's showcase items, sponsors/partners, shop products, and testimonials.
   - Update `navHtml` and `footerIcons` in `assets/site.js` once to propagate navigation and social links across every HTML page automatically.
