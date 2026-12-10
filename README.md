# Veni, Vidi, Vici 🍷

A website for a fictional Italian restaurant, built as a frontend portfolio piece: a scroll-driven video hero, animated sections and a responsive layout, with a focus on performance, accessibility and tests.

**Live site:** [veni-vidi-vici-restaurant.vercel.app](https://veni-vidi-vici-restaurant.vercel.app)

![Scrolling the hero: the title rises in, then scrolling pours the wine and reveals the drinks](./screenshots/hero-scroll.gif)

![The menu page: category buttons and the first dishes](./screenshots/menu.png)

## Highlights

- **Scroll-driven video hero:** the video moves frame by frame with the scroll (GSAP ScrollTrigger, pinned). Re-encoded so it stays smooth when jumping around: 4.5 MB → 1.3 MB.
- **Fast:** Lighthouse performance 96–100 (see below). Images are resized ahead of time (68.6 MB of originals → 2.3 MB served); the hero text animates in CSS, so it shows at the first paint.
- **Accessible:** checked with axe on every page at desktop and phone size; works with the keyboard alone (focus stays inside the open phone menu); with "Reduce motion" on, the animations are off (the hero video still follows the scroll, since it only moves when you do: [ADR 0001](docs/decisions/0001-reduced-motion-keeps-hero-scroll.md)); background videos have a pause button.
- **Tested:** unit tests (Vitest) for the booking and form rules; end-to-end tests (Playwright) on 3 desktop browsers and 2 phones; CI runs all of it on every pull request.
- **Menu page:** sticky category buttons, smooth jumps to each section, a back-to-top ring that shows scroll progress.
- **Forms:** reservation (party size, date, time; today's past times can't be picked) and contact (with the site's own error messages, linked to each field for screen readers).
- **Search and sharing:** page titles and descriptions, sitemap, robots file, restaurant data for search engines, and a link preview image.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19
- **Language:** TypeScript
- **Styling:** SCSS Modules
- **Animation:** GSAP (ScrollTrigger, SplitText) with `@gsap/react`
- **Testing:** Vitest (unit), Playwright + axe (end-to-end, accessibility)
- **CI / hosting:** GitHub Actions, Vercel

## Lighthouse

Performance score, median of 3 runs on a production build ([how it was measured](#performance)):

| Page | Phone | Desktop |
|---|---|---|
| Home | 99 (was 79) | 100 (was 98) |
| Menu | 96 (was 78) | 100 (was 81) |

The "was" numbers are from before the performance work ([#3](https://github.com/beeeen498/vini-vidi-vici/issues/3)).

## Challenges & what I learned

- **Jumping to a section after the hero is pinned.** Arriving at `/#about` from the menu page, the browser jumped to the section *before* GSAP added the hero's scroll space, so it landed in the wrong place. The fix hides the page for a moment, builds the pin, waits briefly for the layout to settle, then scrolls; and it never hides for more than 3 seconds, so a failed video can't leave the page blank. A test records the section's position in every frame to prove there is no visible jump.
- **Smooth scrolling that wasn't wanted.** `scroll-behavior: smooth` in CSS also animates scrolls made from JavaScript, so the page was shown mid-scroll. Lesson: tests that check only the final position miss jumps along the way.
- **A flaky test that found a real bug.** A test failed only sometimes in Firefox. One cause was the test; the other was real: clicking "Send" before the page's JavaScript loaded reloaded the page. The buttons now wait until the page is ready.
- **"Lazy" wrappers with no height.** The menu page rendered each category only when scrolled near, so the page grew while loading and pushed content down (Lighthouse 78 → 96 on phones once fixed). Lesson: let the browser lazy-load images instead of hiding whole sections.
- **`VERCEL_URL` is not the site's address.** It is the address of one deployment, so the live sitemap pointed search engines at a temporary address. The public address now lives in one place.

The bugs found while upgrading the site, each with symptom, cause, fix and lesson, are in [docs/DEBUG.md](docs/DEBUG.md); decisions are in [docs/decisions](docs/decisions); a dated log of the work is in [docs/DEVLOG.md](docs/DEVLOG.md).

## Running Locally

```bash
# clone the repo
git clone https://github.com/beeeen498/vini-vidi-vici.git
cd vini-vidi-vici

# install dependencies
npm install

# run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view it.

## Images

Full-size original photos live in `source-images/` (kept in git, not deployed). The site serves resized copies from `public/images`, made by a script, so the host doesn't resize images on every request ([decision](docs/decisions/0002-pre-resized-images.md)). After adding or replacing a photo:

```bash
node scripts/resize-images.mjs
```

It fails if an image is over 400 KB or `public/images` has an image with no original. To check that no image changed its on-screen size, run the old and new production builds side by side and compare them:

```bash
node scripts/compare-image-sizes.mjs http://localhost:3001 http://localhost:3000
```

## Performance

With a production build running (`npm run build && npm start`), measure Lighthouse scores for the main pages (median of 3 runs, phone and desktop):

```bash
node scripts/lighthouse.mjs
```

## Link preview image

`app/opengraph-image.jpg` is the image shown when the site's link is shared. After changing the hero, remake it from a running production build:

```bash
node scripts/make-preview-image.mjs
```

## Testing

Two kinds of tests:

- **Unit tests** ([Vitest](https://vitest.dev)): the plain logic in `lib/` (booking times, contact form checks), in `lib/*.test.ts`. They run in under a second.
- **End-to-end tests** ([Playwright](https://playwright.dev)): a real browser clicks through a production build, in `tests/`. They run on desktop Chromium, Firefox and WebKit, and the visitor flows also on two phones (`phone-chrome`, `phone-safari`; the list is `PHONE_FLOWS` in `playwright.config.ts`). They include accessibility checks with axe (desktop and phone).

```bash
npm test                  # unit tests
npm run lint              # lint
npm run typecheck         # TypeScript

npm run build             # end-to-end tests use the production build
npx playwright test                          # all browsers (about 10 min)
npx playwright test --project=chromium       # one browser
npx playwright test tests/contact-form.spec.ts   # one file
npx playwright test --ui                     # interactive
```

Before a pull request: lint, type check, unit tests and build must pass. CI (`.github/workflows/ci.yml`) runs them on every pull request and push to `main`, then the end-to-end tests with one job per browser; the `test` check passes only if everything did.

## Credits

Image and video credits are listed on the [credits page](https://veni-vidi-vici-restaurant.vercel.app/credits).

## License

The code is [MIT](LICENSE). Photos and videos belong to their creators and keep their own licenses (see the credits page).

Created by **Ben Kedem**.