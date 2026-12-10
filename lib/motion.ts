// The visitor's "Reduce motion" setting (System Settings → Accessibility).
// With it on, the site skips its animations, except the hero's scroll-driven
// video (see docs/decisions/0001-reduced-motion-keeps-hero-scroll.md).

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// smooth scrolling normally; an instant jump when Reduce motion is on
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "instant" : "smooth";
}
