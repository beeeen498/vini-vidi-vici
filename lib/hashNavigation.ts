// Going to a home section (/#about) from another page: the home page is hidden
// until the hero's scroll pin is built, then Hero jumps to the section and
// reveals the page. This module is the only place that hides or shows it.

// must match `html.preScroll body` in styles/main.scss
const HIDDEN_CLASS = "preScroll";

// never leave the page hidden longer than this, even if the hero video
// never loads (the visitor may then see a jump, but never a blank page)
const MAX_HIDDEN_MS = 3000;

export function revealPage() {
  document.documentElement.classList.remove(HIDDEN_CLASS);
}

export function hidePageUntilHashScroll() {
  document.documentElement.classList.add(HIDDEN_CLASS);
  setTimeout(revealPage, MAX_HIDDEN_MS);
}

// Cmd/Ctrl/Shift/middle-click: the browser opens a new tab or window,
// so this page must not scroll or hide
export function isNewTabClick(e: React.MouseEvent) {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
}

// Inline script for the root layout: on a full page load with a #hash, hide
// the page before the first paint (same class and time limit as above)
export const hideOnLoadWithHashScript = `if (window.location.hash) {
  document.documentElement.classList.add("${HIDDEN_CLASS}");
  setTimeout(function () {
    document.documentElement.classList.remove("${HIDDEN_CLASS}");
  }, ${MAX_HIDDEN_MS});
}`;
