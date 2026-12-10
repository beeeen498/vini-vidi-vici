# 2. Pre-resize images instead of resizing them on every request

- **Date:** 2026-12-10
- **Status:** Accepted
- **Issue:** #3

## Context
The photos in `public/images` were the camera originals: 69 MB in total, up to
13 MB and 5600 px wide for a photo shown at most 724 px wide. Next.js resized
them on request (`next/image` optimization), which on Vercel is a metered
service, and each image's first request was slow while it was resized.

## Options
- **A. Keep on-the-fly resizing:** visitors get a size made for their screen,
  in AVIF or WebP. Costs host resizing work, and the originals still have to
  be deployed.
- **B. Pre-resize once, serve the files as they are:** a script makes each
  image 2x the largest size it is shown at; Next.js resizing is off
  (`images.unoptimized`).

## Decision
**B.** `scripts/resize-images.mjs` turns the originals in `source-images/`
into the files in `public/images` (68.6 MB → 2.3 MB, none over 400 KB).
`source-images/` stays in git but isn't deployed (`.vercelignore`).

## Why
- The site is small and static; resizing the same images over and over is
  wasted work on a metered service.
- 2x the display size keeps photos sharp on high-density screens.

## Consequences
- Phones download the same file as desktops (at most ~200 KB per photo).
- Images are JPEG/PNG, not AVIF/WebP.
- A new or replaced photo goes into `source-images/`, then
  `node scripts/resize-images.mjs`. An image shown in a new, larger spot
  needs its size rule updated in the script.
- With resizing on, an image without a fixed CSS size showed at the size of
  the file the resizer happened to send (the Contact leaves did). Give
  images an explicit size.
