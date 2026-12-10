# Veni, Vidi, Vici 🍷

A modern Italian restaurant website showcasing scroll-driven animations, responsive design, and production-grade frontend engineering.

**Live demo:** [vini-vidi-vici.vercel.app](https://vini-vidi-vici.vercel.app)

![Hero](./screenshots/hero.png)
![Menu](./screenshots/menu.png)

## About

Veni Vidi Vici is a fictional Italian restaurant concept built as a frontend portfolio piece. The focus is on polished motion design, performance, and clean, maintainable code — a scroll-scrubbing video hero, animated sections, and a fully responsive layout.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** SCSS Modules
- **Animation:** GSAP (ScrollTrigger, SplitText) via `@gsap/react`
- **Testing:** Playwright (E2E)
- **Deployment:** Vercel

## Features

- **Scroll-scrubbing video hero** — the hero video plays frame-by-frame as you scroll, powered by GSAP ScrollTrigger with pinning
- **Animated sections** — text and galleries reveal on scroll with staggered GSAP animations
- **Interactive menu** — sticky category selector with active states and smooth scroll-to-section navigation
- **Reservation form** — with date picker, past-time disabling, inline validation, and a confirmation toast
- **Responsive mobile nav** — fullscreen hamburger menu overlay
- **Contact form** — with inline validation
- **Performance-optimized** — compressed and lazy-loaded videos, Next.js image optimization (AVIF/WebP), and intersection-observer lazy loading
- **SEO-ready** — per-page metadata, `robots.ts`, `sitemap.ts`, and JSON-LD Restaurant structured data
- **Accessible** — semantic markup, ARIA labels, and keyboard-navigable links
- **Custom error handling** — 404 page and error boundary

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

Image and video credits are listed on the [credits page](https://vini-vidi-vici.vercel.app/credits).

Created by **Ben Kedem**.