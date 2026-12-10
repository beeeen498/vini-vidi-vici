# 1. With "Reduce motion" on, keep the hero's scroll-driven video

- **Date:** 2026-12-10
- **Status:** Accepted
- **Issue:** #2

## Context

Some visitors turn on "Reduce motion" in their system settings because large
movement on screen can make them dizzy or sick. Browsers expose this as
`prefers-reduced-motion: reduce`.

The site's main feature is the hero: a pinned video that plays frame by frame
as the visitor scrolls (GSAP ScrollTrigger). The site also has smaller
animations: a letter-by-letter title, slide-in lists and photos, parallax
leaves, and smooth scrolling.

This is a portfolio piece for a fictional restaurant. Its visitors are mostly
developers, designers and hiring managers; some of them use "Reduce motion".

## Options

- **A. Still image:** with "Reduce motion" on, show the video's first frame
  and turn off pinning. Most cautious, but these visitors never see the
  site's main feature.
- **B. Keep the hero scroll:** turn off every other animation, keep the hero.

## Decision

**B.** With "Reduce motion" on, the site turns off the title split, the
slide-ins, the leaf parallax and smooth scrolling (`lib/motion.ts`), and keeps
the hero's scroll-driven video.

Update (code review, same day): the two looping background videos (contact
pizza, reservation) play on their own, so they are the opposite of the hero:
with "Reduce motion" on they don't start, and every visitor gets a pause/play
button (WCAG 2.2.2, level A). See `components/global/LazyVideo`.

## Why

- The hero only moves while the visitor scrolls and stops when they stop; it
  never plays on its own.
- The WCAG criterion that would require turning it off (2.3.3, Animation from
  Interactions) is level AAA; the site targets AA.
- The hero is the point of the portfolio piece; option A would hide it from
  exactly the visitors who care about this kind of detail.

## Consequences

- Visitors with strong motion sensitivity may still find the hero
  uncomfortable. Revisit if this becomes a real (non-portfolio) site: then
  option A is the safer default.
- `tests/reduced-motion.spec.ts` checks both halves: the small animations are
  off, and the hero scroll is still there.
