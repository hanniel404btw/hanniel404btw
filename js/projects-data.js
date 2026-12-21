// Project Data (TheChubbitz) — root-safe asset URLs for `/` and `/projects/`
import { assetPath } from "./paths.js";

export const PROJECTS_DATA = [
  {
    id: "chubbitz",
    title: "@TheChubbitz",
    titleFont: "var(--font-display)",
    hoverPageBg: "#E6F0FE",
    cursorBg: "#FFD24C",
    cursorFg: "#22242A",
    client: "@thechubbitz",
    clientUrl: "https://instagram.com/thechubbitz",
    liveUrl: "https://thechubbitz.netlify.app",
    date: "2026",
    tags: ["client work", "zero-build", "svg wobble", "line boil", "3d brand hub"],
    summary:
      "Client work for @TheChubbitz: a tactile sketchbook website for a 3D animated series where brands sponsor custom characters living in a virtual world. Original concept, characters & brand by the client; I designed and built the site.",
    howMade:
      "My role: design + build. Built as a zero-build static multi-page site using inline SVG feTurbulence displacement filters on ::before pseudo-elements so card borders wobble while text stays razor sharp, paired with 7 fps stepped CSS line boil.",
    tools: ["HTML5 & CSS3", "Vanilla JS", "SVG feTurbulence", "GSAP Springs", "Figma", "Canva"],
    notes: "Client work · Built for @TheChubbitz (original concept & brand by the client). Live at thechubbitz.netlify.app.",
    renderCard: () => `
      <div class="card-chubbitz">
        <div class="chub-head">
          <span class="chub-brand">@TheChubbitz</span>
          <span class="chub-note">
            <span>client work · brands &amp; fans</span>
            <svg class="chub-wiggle-arrow" width="22" height="14" viewBox="0 0 24 14" aria-hidden="true">
              <path d="M2 8 Q10 2 18 7 M14 3 L19 7 L14 11" fill="none" stroke="#22242a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
        </div>

        <div class="chub-visual" style="overflow:hidden;padding:0;">
          <video
            src="${assetPath("assets/projects/random_chub.mp4")}"
            poster="${assetPath("assets/projects/embed_banner.png")}"
            autoplay
            loop
            muted
            playsinline
            style="width:100%;height:100%;object-fit:cover;display:block;"
          ></video>
        </div>

        <div class="chub-footer">
          <span class="chub-note">3d character world</span>
          <span class="chub-pill-btn">View site</span>
        </div>
      </div>
    `,
  },
];
