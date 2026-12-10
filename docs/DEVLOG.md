# Devlog

Short dated notes: what changed, which files, why. Newest first.

## 2026-12-10 — Accessibility (issue #2, PR #8)

- **axe accessibility scan** (`tests/accessibility.spec.ts`, dev dependency `@axe-core/playwright`): scans `/` and `/menu` at desktop and phone size against WCAG 2.1 A/AA, after scrolling so lazy sections render. Baseline: menu passes; home has 4 problems (nested button/link, `<div>` inside `<ul>` in the featured lists, SplitText's `aria-label` on a `<p>`).
- **Fixed the 4 axe problems on the home page**: hero "our menu" is one link styled as a button (new shared `.buttonLink` in `main.scss`, also used by the 404 page instead of `.homeLink`); featured lists have `<li>` directly in `<ul>`; the hero paragraph's SplitText uses `aria: "none"` (lines keep whole words, so screen readers read the text normally). Layout checked: 0 differing pixels vs main at desktop, tablet and phone.
- **Reduced motion** (`lib/motion.ts`, `Hero.tsx`, `useScrollAnimation.ts`, `Contact.tsx`, `main.scss`, 5 components with scroll calls): with "Reduce motion" on, no title split, slide-ins, leaf parallax or smooth scrolling; the hero's scroll-driven video stays (decision: `docs/decisions/0001-reduced-motion-keeps-hero-scroll.md`). Tests: `tests/reduced-motion.spec.ts`.
- **Visible keyboard focus** (`styles/main.scss`, `ReserveTable.module.scss`): one site-wide `:focus-visible` ring (gold with a dark edge, readable on light and dark backgrounds; `!important` so `all: unset` component styles can't remove it); removed `outline: none` from the reservation fields. Mouse clicks show no ring. Tests: `tests/focus.spec.ts`.
- **Mobile menu keyboard support** (`hooks/useFocusTrap.ts`, `Nav.tsx`): shared hook for menus/pop-ups (focus moves in, Tab/Shift+Tab loop, Escape closes, focus returns). Hamburger has `aria-expanded`, `aria-controls` and an "Open menu"/"Close menu" label. Tests: `tests/mobile-menu.spec.ts`.
- **Accessible forms** (`Contact.tsx`, `ReserveTable.tsx`): contact fields have hidden labels (design unchanged), errors set `aria-invalid` and are linked with `aria-describedby`; the date picker is connected to its "Date" label; the booking confirmation sits in an always-present `role="status"` area so screen readers announce it. Layout unchanged (pixel check vs main; only video frames differ). Tests: `tests/forms-a11y.spec.ts`.
- **Back-to-top and image text** (`app/menu/page.tsx`, `menu.module.scss`, `About.tsx`, `Contact.tsx`, `Header.tsx`, `Footer.tsx`): back-to-top is a real `<button>` named "Back to top", hidden from Tab and screen readers until it fades in (`visibility`); decorative images (leaves, ornaments, About photos) have `alt=""`; logos are named "Veni Vidi Vici home" (header link) and "Veni Vidi Vici". Look unchanged (pixel check). Tests: `tests/images-and-back-to-top.spec.ts`.
- **Frosted header** (`Header.module.scss`): once scrolled, the header blurs the page behind it (`backdrop-filter: blur(12px)`, plus `-webkit-` for Safari), so text no longer shows through behind the logo and menu button. Approved from before/after screenshots. Test: `tests/header.spec.ts`.
- **Pausable background videos** (`LazyVideo.tsx` + new `LazyVideo.module.scss`, positions in `Contact.module.scss` / `ReserveTable.module.scss`): found in code review. The pizza and reservation videos looped with no way to stop them (WCAG 2.2.2, level A) and ignored Reduce motion. Now each has a small pause/play button for everyone; with Reduce motion on they don't start and show a still frame. If the browser refuses to play (e.g. low-power mode) the button shows "play" instead of failing silently. Approved from screenshots. Test: `tests/background-videos.spec.ts`.

## 2026-12-10 — First-impression fixes (issue #1, PR #7)

- **Portfolio review and plan.** Reviewed the whole project and opened issues #1–#6 on the "Veni Vidi Vici" board: first impressions, accessibility, performance, refactor/SEO, testing, README/GitHub polish.
- **CI fixed** (`.github/workflows/playwright.yml`): added `npm run build` before the Playwright tests. CI had failed on every commit since tests were added.
- **Home page no longer rebuilds on every render** (`app/page.tsx`): removed `key={pathname + Date.now()}`; the page is now a server component.
- **Internal links use `<Link>`** (`Nav.tsx`, `Header.tsx`, `app/not-found.tsx`, `not-found.module.scss`): no full reloads. Hash links from the menu page hide the page on click and let the hero jump to the section (`Hero.tsx`, `behavior: "instant"`). The 404 "Back to Home" is a styled link instead of a link inside a button.
- **Removed a phone-only animation setting that never ran** (`FeaturedItems.tsx`); phones keep their current look.
- **Updated `next` and `eslint-config-next` to 16.5.1** and ran `npm audit fix`: 0 vulnerabilities (was 1 critical, several high).
- **New tests**: `tests/navigation.spec.ts` (menu → home round trip, hash links from the menu land on their section, no visible scroll jump) and `tests/featured.spec.ts` (phone-size list animation).
- **Menu images**: `FoodItemCard` now requires an image; removed a fallback to a placeholder file that never existed (`/images/menu/placeholder.jpg`). TypeScript now blocks a dish without a photo.
- **README**: removed the leftover "Add screenshots here once you have them:" line.
- **Footer credit links to the portfolio** (`Footer.tsx`, `config/siteConfig.ts`): "Ben Kedem" opens https://www.benkedem.co/ in a new tab (was `href=""`). Address lives in `siteConfig.creator`. Test: `tests/footer.spec.ts`.
- **Social icons are decoration** (`SocialsIcons.tsx`, `config/siteConfig.ts`): the restaurant is fictional, so the icons are hidden from screen readers (`aria-hidden`) and no longer look clickable; removed the unused `siteConfig.socials` (`"#"` links). Test: `tests/socials.spec.ts`.
- **About text** (`About.tsx`): "stripped of the bullshit" → "stripped to the essentials", same confident tone.
- **Code review fixes** (`lib/hashNavigation.ts`, `Nav.tsx`, `Hero.tsx`, `app/layout.tsx`): Cmd/Ctrl-click on section links opens a new tab normally; the hidden page always shows again after 3 s. Tests for both in `tests/navigation.spec.ts`.
- **Tests for the 404 link and the logo** (`tests/home-links.spec.ts`): 404 "Back to Home", logo from /menu, logo scrolls to top on home.
- **Footer credit link for screen readers** (`Footer.tsx`, `styles/main.scss`): the period is no longer part of the link name, and a hidden "(opens in a new tab)" is read out. Added a global `.visuallyHidden` class. The footer test reads the URL from `siteConfig`.
- Lint: 9 errors → 0 (7 warnings left, tracked in #4).
