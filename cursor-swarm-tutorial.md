# How to Build the Figma Cursor Swarm Effect on Your Website

So you saw a bunch of little cursors fly onto a webpage, draw boxes, type text out live, drag stickers into place, and style everything in front of your eyes, and you want to build that yourself. Good news: there is zero magic or heavy WebGL required. It is just HTML, CSS, GSAP, and a bit of clever choreography.

Here is the whole breakdown, step by step, in plain English.

---

## The Big Idea (How the Illusion Works)

When people watch a "live Figma edit" on a website, they think the cursors are actually controlling a design engine. They are not. What you are really doing is:

1. **Start your real HTML elements in a "broken" raw state.** Empty text, plain Arial font, zero border-radius, or pushed off-screen to the left and right.
2. **Spawn fake cursor `<div>` elements** with `position: fixed; pointer-events: none;` on `document.body`.
3. **Spawn fake Figma selection boxes** (a `1.8px solid #0D99FF` rectangle with 4 little `7x7` white corner squares) that measure the target element's `getBoundingClientRect()` on every animation frame so they stick to it like glue.
4. **Drive both the fake cursors and the real HTML elements with one GSAP timeline.** Because both run on the same timeline, when a card slides from `x: -300` to `x: 0` while the cursor moves along with its center, your brain reads it as *"that cursor just dragged that card."*

That is literally the whole trick.

---

## Step 1: Build a Cloned Cursor Helper

Each swarm cursor is just a `div` with an SVG arrow and a little name pill underneath it.

```js
function makeClone(label, color) {
  const el = document.createElement("div");
  el.className = "clone-cursor";
  el.style.setProperty("--cc-bg", color);
  el.innerHTML = `
    <svg viewBox="-6 -6 42 46" aria-hidden="true">
      <path d="M 4 3.5 C 4 2 5.4 1.3 6.8 2.1 L 28.5 15.2 C 30 16.1 29.8 18.4 28 19 L 17.5 22.3 C 15.6 22.9 14.3 24.1 13.4 25.9 L 8.8 34.4 C 7.9 36.1 5.4 35.8 5 33.9 L 4 5 Z"
        fill="${color}" stroke="#FFFFFF" stroke-width="6"
        stroke-linejoin="round" stroke-linecap="round"
        style="paint-order: stroke fill;" />
    </svg>
    <span class="clone-cursor-pill">${label}</span>
  `;
  document.body.appendChild(el);
  return {
    el,
    p: { x: 0, y: 0 },
    press: 1,
    alpha: 0,
    sync() {
      this.el.style.transform = `translate3d(${this.p.x}px, ${this.p.y}px, 0) scale(${this.press})`;
      this.el.style.opacity = String(this.alpha);
    },
  };
}
```

**Pro tip:** Always animate `press` from `1` down to `0.78` and back to `1` right before an action starts. That tiny 80ms squish makes every click and grab feel physical.

---

## Step 2: Make Selection Boxes Track Elements Live

Do not hardcode the width or position of a selection box. Instead, give every box a `place()` function that reads `targetEl.getBoundingClientRect()` and call it inside `gsap.ticker.add(...)` while the swarm is running.

```js
function makeSelBox(targetEl, tagText) {
  const box = document.createElement("div");
  box.className = "live-sel-box";
  box.innerHTML = `
    <span class="live-sel-tag">${tagText}</span>
    <i class="ls-c tl"></i><i class="ls-c tr"></i>
    <i class="ls-c bl"></i><i class="ls-c br"></i>
  `;
  document.body.appendChild(box);

  const place = () => {
    const r = targetEl.getBoundingClientRect();
    box.style.transform = `translate3d(${Math.round(r.left - 5)}px, ${Math.round(r.top - 5)}px, 0)`;
    box.style.width = `${Math.round(r.width + 10)}px`;
    box.style.height = `${Math.round(r.height + 10)}px`;
  };
  place();
  return { el: box, place };
}
```

Now when text gets typed longer, or a sticker scales up, or a heading drags across the screen, the blue Figma box automatically stretches and moves with it on every single frame.

---

## Step 3: Choreograph the 4 Classic Figma Actions

Once you have `makeClone` and `makeSelBox`, you can chain any of these 4 beats onto a GSAP timeline:

### 1. Live Typing Inside a Box
Animate a plain number `{ n: 0 }` up to `fullText.length` with `ease: "none"`. Inside `onUpdate`, slice the string (`fullText.slice(0, Math.round(n))`) and move the cursor right next to `textEl.getBoundingClientRect().right + 8`. Add a CSS `::after` blinking caret while typing.

### 2. Live Styling (Font & Color Flip)
Start your text with a `.is-raw` class (`font-family: Arial; font-weight: 400;`). Let the cursor click the box, flash a tiny dark chip (`Font -> Display Bold`), and call `el.classList.remove("is-raw")`. Never use `!important` on `.is-raw` if you are toggling child classes, or the live swap will get blocked until the end!

### 3. Live Drag & Reposition
Start your stickers or buttons displaced (`gsap.set(el, { x: -120, y: -40 })`). Move the cursor to the element, squish `press: 0.78`, and tween `el` to `{ x: 0, y: 0 }`. Inside `onUpdate`, copy the element's live center back to `cursor.p.x` and `cursor.p.y`. Release `press: 1` when it lands.

### 4. Live Resize From the Bottom-Right Handle
Move the cursor to `(r.right, r.bottom)`, press down, and tween `scale` from `0.6` to `1` while updating a tiny `W 52px -> 86px` chip. Track `r.right` and `r.bottom` in `onUpdate` so the cursor stays pinned to the corner handle.

---

## Step 4: Keep It Fast and Clean

- **Trigger with `ScrollTrigger` (`once: true`)** so the swarm only starts when the section is actually in view, not while the user is still reading the section above.
- **Always clean up** when the timeline ends: remove `gsap.ticker` callbacks, `.remove()` every cloned cursor, selection box, and chip, and call `setFinalState()` so the real DOM is spotless.
- **Respect `prefers-reduced-motion`**: if the user has reduced motion turned on, skip the swarm completely and show the finished layout right away.
- **Check your z-index layers**: keep page-level swarm cursors below modals/popups, and only give a popup's own swarm cursors a higher z-index layer so background swarms never bleed over an open window.

Go break some layouts and let your cursors fix them live.
