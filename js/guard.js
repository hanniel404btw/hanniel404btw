// Global Guard — Disables text selection, asset dragging, context menus, and inspect shortcuts.
export function initGlobalGuard() {
  document.addEventListener("selectstart", (e) => {
    e.preventDefault();
  });

  document.addEventListener("dragstart", (e) => {
    e.preventDefault();
  });

  document.addEventListener("contextmenu", (e) => {
    e.preventDefault();
  });

  document.addEventListener("keydown", (e) => {
    const key = e.key ? e.key.toLowerCase() : "";
    const mod = e.ctrlKey || e.metaKey;

    if (
      e.key === "F12" ||
      (mod && e.shiftKey && (key === "i" || key === "j" || key === "c")) ||
      (mod && (key === "u" || key === "s"))
    ) {
      e.preventDefault();
      e.stopPropagation();
    }
  });
}
