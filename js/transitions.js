// Direct Page Navigation (Ink slide transition removed)
export function navigateWithTransition(url) {
  if (!url) return;
  try {
    sessionStorage.setItem("hanniel404btw_skip_loader", "1");
  } catch (_) {}
  window.location.href = url;
}

export function initPageTransitions() {
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("http") ||
      href.startsWith("mailto:") ||
      link.target === "_blank"
    ) {
      return;
    }
    e.preventDefault();
    navigateWithTransition(href);
  });
}
