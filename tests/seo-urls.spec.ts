import { test, expect } from "@playwright/test";
import siteConfig from "@/config/siteConfig";

// Search engines must be sent to the real site, never to a single
// deployment's temporary address or to localhost.
test("sitemap and robots use the real site address", async ({ request }) => {
  expect(siteConfig.url).toMatch(/^https:\/\/[^/]+$/);

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain(`Sitemap: ${siteConfig.url}/sitemap.xml`);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  expect(urls).toEqual([siteConfig.url, `${siteConfig.url}/menu`, `${siteConfig.url}/credits`]);
});
