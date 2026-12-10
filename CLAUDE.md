# Veni, Vidi, Vici: project notes for Claude

Frontend-only portfolio site for a fictional Italian restaurant. No backend, no env vars, no secrets: the forms only show a confirmation.

## Stack
Next.js 16 (App Router, static pages), React 19, TypeScript, SCSS Modules, GSAP (+ `@gsap/react`), Vitest, Playwright + axe. npm only (`package-lock.json`). Node 22. Hosted on Vercel.

## Where things are
- `app/`: routes (`/`, `/menu`, `/credits`, 404, crash page), metadata, `sitemap.ts`, `robots.ts`, link preview image.
- `components/{global,home,menu}/<Name>/<Name>.tsx` + `.module.scss`.
- `config/siteConfig.ts`: the restaurant's public facts and the site's address (`url`). Change them only here ([ADR 0003](docs/decisions/0003-site-address-in-siteconfig.md)).
- `lib/`: plain logic (booking rule, contact form checks, hash navigation, reduced motion); unit tests sit next to it (`*.test.ts`).
- `hooks/`: `useScrollAnimation` (GSAP via `useGSAP`), `useFocusTrap`, `useHydrated`.
- `tests/`: Playwright e2e. `PHONE_FLOWS` in `playwright.config.ts` lists the files that also run on phones.
- `scripts/`: helpers, each exits non-zero on failure: `resize-images.mjs` (images from `source-images/`), `lighthouse.mjs`, `compare-image-sizes.mjs`, `make-preview-image.mjs`.
- `docs/`: `DEVLOG.md`, `DEBUG.md`, `decisions/` (ADRs).

## Commands
```bash
npm run dev          # dev server
npm run lint         # 0 errors and 0 warnings expected
npm run typecheck
npm test             # Vitest unit tests
npm run build && npx playwright test   # e2e on the production build
```

## Rules for this repo
- Images: never put camera originals in `public/`; add them to `source-images/` and run `node scripts/resize-images.mjs` ([ADR 0002](docs/decisions/0002-pre-resized-images.md)). Next.js image optimization is off on purpose.
- Animations: respect "Reduce motion" (`lib/motion.ts`); the hero video scrub is the one exception ([ADR 0001](docs/decisions/0001-reduced-motion-keeps-hero-scroll.md)).
- Hero text rhythm lives in `TEXT_RISE` (`Hero.tsx`); don't copy its numbers into CSS.
- `main` is protected: the `test` check (CI: lint, type check, unit tests, build, then e2e on 5 browsers) must pass. Merge with `gh pr merge --auto --merge` after the user approves.
- Before a PR: lint, type check, unit tests, related e2e tests; a code review; screenshots or a preview link for anything visitors can see.
