# 3. The site's public address lives in `siteConfig`, not an environment variable

- **Date:** 2026-12-10
- **Status:** Accepted
- **Issue:** #4

## Context
The sitemap and robots files built their links from `VERCEL_URL`. Vercel sets
that to the unique address of each deployment, so the live sitemap pointed
search engines at a temporary address (see DEBUG.md). The link preview image
(`metadataBase`) needs the same public address.

## Options
- **A. An environment variable** (e.g. `NEXT_PUBLIC_SITE_URL`) set per
  environment on Vercel: previews could advertise their own address. Must be
  set on every environment; a missing value silently falls back to something
  wrong, and a change needs a rebuild anyway.
- **B. A constant in `config/siteConfig.ts`:** one address in the code,
  next to the restaurant's other public facts.

## Decision
**B.** `siteConfig.url` is the only place the public address is written;
sitemap, robots and `metadataBase` read it.

## Why
- There is one public site; previews are only for checking, not for search
  engines or sharing.
- Nothing to configure on the host, so nothing to forget.

## Consequences
- Preview deployments also list the production address in their sitemap and
  link preview. That's intended: previews shouldn't be indexed.
- Changing the domain (planned in #6: "vini" → "veni") is a one-line change
  in `siteConfig.ts`, then a deploy.
