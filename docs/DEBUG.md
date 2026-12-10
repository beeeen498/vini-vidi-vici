# Debug log

Bugs we hit: symptom, error, cause, fix, lesson. Newest first.

## 2026-12-10 — Focus escaped the mobile menu in Safari only

- **Symptom:** Tab moved focus out of the open mobile menu in WebKit; Chrome and Firefox were fine.
- **Error:** `expect(focusIsInsideNav).toBe(true)`, received `false` (WebKit only).
- **Cause:** the focus trap only stepped in at the first and last item and let the browser handle the Tabs in between. Safari's Tab skips links by default, so from the first link it jumped past the others, out of the menu.
- **Fix:** `useFocusTrap` moves focus itself on every Tab while open, wrapping at both ends.
- **Lesson:** keyboard behaviour differs between browsers; run keyboard tests in WebKit too, and don't rely on the browser's own Tab order inside a trap.

## 2026-12-10 — Blank page after Cmd/Ctrl-click, or when the hero video fails

- **Symptom:** (1) Cmd/Ctrl-click on "About Us" on /menu opened a new tab but left the current page blank. (2) On the home page, Cmd/Ctrl-click opened no new tab at all. (3) If the hero video never loaded, going to a section from /menu left the page blank forever.
- **Error:** none; found in code review, reproduced with Playwright (`click({ modifiers: ["ControlOrMeta"] })`, `page.route(...).abort()` on the video).
- **Cause:** the nav click handler always hid the page (`preScroll`) or cancelled the click, even for new-tab clicks; only the hero removed the class, and only after the video's metadata loaded, with no time limit.
- **Fix:** `lib/hashNavigation.ts`: new-tab clicks are left to the browser (`isNewTabClick`), hiding always ends after 3 s (`hidePageUntilHashScroll`), and it is the one place that hides or reveals the page (also the inline script in `layout.tsx`).
- **Lesson:** a custom click handler on a link must respect modifier clicks. Anything that hides the UI needs a time limit. Keep state like a CSS class name in one module, not spread across files.

## 2026-12-10 — New navigation tests flaky on CI only

- **Symptom:** tests passed locally but failed or needed retries on GitHub Actions.
- **Error:** `page.goto: Test timeout of 30000ms exceeded` (jump test, every browser) and `Expected: > 0.1, Received: 0.000032` (video time, webkit).
- **Cause:** (1) `waitUntil: "networkidle"` waits for no network traffic for 0.5 s, which the site's media may never allow on a slow machine. (2) The test scrolled before GSAP had built the hero's scroll animation; GSAP waits for the video's metadata, which loads later on CI.
- **Fix:** removed `networkidle`; the frame recorder starts with `page.addInitScript`; the round-trip test waits for GSAP's `.pin-spacer` before scrolling.
- **Lesson:** wait for the thing the test depends on, not for "the page is quiet". Stress-test new e2e tests (`--repeat-each=20 --workers=8`) before pushing. A test that passes only on retry is not fixed.

## 2026-12-10 — Phone-only list animation setting never ran

- **Symptom:** none visible; lint error `react-hooks/set-state-in-effect` in `FeaturedItems.tsx`.
- **Cause:** `isMobile` was set in an effect *after* the first render, but `useScrollAnimation` builds its animation once, on the first render. Phones always got the desktop trigger.
- **Fix:** measured both triggers on a phone screen; the unused one would show the lists later, so it was removed. A phone-size test guards today's behavior.
- **Lesson:** a value that changes after the first render does nothing in code that runs only once. Lint "rules of hooks" errors often hide real bugs.

## 2026-12-10 — Visible scroll jump after switching nav links to `<Link>`

- **Symptom:** clicking "About Us" on the menu page showed the home page, then scrolled about 1400px on screen.
- **Error:** none; found by recording the section's position in every frame.
- **Cause:** `html { scroll-behavior: smooth }` made the hero's `window.scrollTo` animate, and the page was shown again right after the scroll *started*. With a full reload (the old `<a>`), this didn't happen.
- **Fix:** `window.scrollTo({ top: y, behavior: "instant" })` in `Hero.tsx`. A Playwright test now checks every frame shown is already at the final position.
- **Lesson:** CSS smooth scrolling also affects scroll calls in JavaScript. Tests that check only the final position miss jumps on the way. Compare old and new behavior before blaming new code.

## 2026-12-10 — CI failed on every commit

- **Symptom:** red ❌ on every commit on GitHub.
- **Error:** `Could not find a production build in the '.next' directory. Try building your app with 'next build' before starting the production server.`
- **Cause:** Playwright starts the site with `next start`, which needs a build; the workflow never ran `next build`. It worked locally because an old `.next` folder existed.
- **Fix:** added a "Build the site" step before the tests.
- **Lesson:** reproduce CI in a fresh clone; a local leftover (`.next`) can hide missing steps.

## 2026-12-10 — Home page rebuilt on every render

- **Symptom:** none visible; lint error "Cannot call impure function during render".
- **Cause:** `key={pathname + Date.now()}` in `app/page.tsx` gave the page a new key on every render, so React threw it away and rebuilt it (probably a workaround to restart GSAP animations).
- **Fix:** removed the key; `useGSAP` already cleans up and rebuilds animations. A round-trip test (home → menu → back) guards it.
- **Lesson:** render code must give the same result every time; let the animation library's cleanup do its job instead of forcing a remount.

## 2026-12-10 — Clicking Send while the page loads reloads it

- **Symptom:** a contact form test sometimes failed in Firefox (4 of 25 runs): after clicking Send, no error messages appeared.
- **Error:** `expect(locator).toHaveAttribute(expected) failed — Expected: "true", Received: ""` (`aria-invalid` missing).
- **Cause (two):**
  1. Real bug: before React has started (hydrated), the submit button is plain HTML, so a click or Enter submits the form natively and reloads the page, wiping what the visitor typed. Same for the reservation form. Proven by holding the page's scripts back in a test: the page reloaded every time.
  2. Test timing: the hero sets up its scroll section a moment after load, shifting the page; logging click targets showed the click sometimes landed on the form area instead of the moved button.
- **Fix:** submit buttons stay `disabled` until React runs (`hooks/useHydrated.ts`, `useSyncExternalStore`); a disabled default button also blocks Enter. Test: `tests/early-submit.spec.ts`. The form test now clicks again if a click misses (`clickSend` in `tests/forms-a11y.spec.ts`).
- **Lesson:** a flaky test can hide both a real bug and a test problem: find out where each failure comes from (here, a reload marker and a click-target log) before changing the test.

## 2026-12-10 — Leaves doubled in size after pre-resizing images

- **Symptom:** on the before/after screenshots, the Contact section's leaves were about twice as big.
- **Error:** none; caught on screenshots before committing.
- **Cause:** the leaves had `width: auto; height: auto`, so they showed at the pixel size of the file received. Next.js's resizer happened to send a 128 px file; the pre-resized file was 380 px. Their CSS heights (150/100/80 px) were never used, because the inline `height: auto` overrode them.
- **Fix:** an explicit `width={128}` (the size measured on `main`) plus `height: auto`, and 256 px files (2x). A script compared all 216 images' on-screen sizes against `main` at 4 widths: 0 differences.
- **Lesson:** a size that comes "from the file" is a hidden dependency. When the files change, compare rendered sizes, not just "does it load".

## 2026-12-10 — Menu page jumped while loading

- **Symptom:** Lighthouse scored the menu page 79/81 although it showed in under 1 s.
- **Error:** none; Lighthouse "Cumulative Layout Shift" 0.34 (phone) / 0.42 (desktop), all from the drinks section.
- **Cause:** `LazySection` rendered nothing for each food category until it came near the screen. The page started short and grew as categories filled in, pushing the drinks down. It also kept every dish out of the HTML.
- **Fix:** removed `LazySection`; categories render directly. Photos still load lazily (`next/image` uses `loading="lazy"`). A test measures layout shift while scrolling (< 0.1) and checks every dish is in the HTML.
- **Lesson:** "lazy" wrappers that render nothing have no height; reserve the space or let the browser lazy-load just the images.

## 2026-12-10 — Sitemap pointed search engines at a temporary address

- **Symptom:** the live `robots.txt` and `sitemap.xml` listed `https://veni-vidi-vici-bib723u2e-ben-kedems-projects.vercel.app`, not the site's address.
- **Error:** none; found in a code review and confirmed with `curl` on the live site.
- **Cause:** both files used `process.env.VERCEL_URL`, which Vercel sets to the unique address of each deployment (it changes on every push and can be password-protected), not the production domain.
- **Fix:** `siteConfig.url` holds the real address; sitemap and robots read it. `tests/seo-urls.spec.ts` checks both files list only that address.
- **Lesson:** `VERCEL_URL` means "this deployment", not "the site". Anything public (sitemap, canonical links, link previews) needs the fixed production address.

## 2026-12-11 — Contact form jumped when the video beside it loaded

- **Symptom:** tests clicking "Send" sometimes missed in Firefox and WebKit; the form tests retried their clicks. Issue #12 blamed the hero's scroll setup.
- **Error:** none; found by logging the form's position and the video's box every frame in 3 browsers.
- **Cause:** not the hero (measured: page height and positions don't change when the pin is built). The Contact video loads only when scrolled near; until then the browser doesn't know its shape and draws a placeholder box (1344x672 in Firefox/WebKit, 300 wide in Chromium). When the video arrived, the box shrank to 378x672 and the form beside it moved ~100 px, right after the visitor scrolled there.
- **Fix:** `aspect-ratio: 1280 / 2276` on the video (`Contact.module.scss`), so its box is right from the first paint. `tests/contact-layout.spec.ts` checks the form never moves while the video loads (fails without the fix in Firefox and WebKit). The click retries in the form tests are gone (280/280 runs pass on 5 browsers).
- **Lesson:** measure before fixing what an old comment says. A video (or image) without a known shape resizes when it loads; give it width/height or an aspect ratio. Remaining, by design: Firefox swaps in the real font ~0.3 s after load, which resizes the form once before anyone can reach it.

## 2026-12-11 — CI job stuck downloading the Safari test browser

- **Symptom:** on PR #16 every check passed except `e2e (webkit)`, which stayed "pending" and blocked the merge.
- **Error:** none; the job log showed "Install the browser" running for 9+ minutes with no output (usually ~1 min).
- **Cause:** a stuck download on GitHub's runner, not our code. The step had no limit of its own, so only the 30-minute job limit would have stopped it.
- **Fix:** cancelled the run and re-ran the failed job (passed in 3.7 min). Then `timeout-minutes: 5` on the install step, so a hang fails fast and can be re-run.
- **Lesson:** "pending" can mean stuck; open the job and look at which step is running and for how long. Give network steps in CI their own short time limit.
