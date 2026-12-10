import { test, expect } from "@playwright/test";
import siteConfig from "@/config/siteConfig";

// Search engines must be sent to the real site, never to a single
// deployment's temporary address or to localhost.
test("sitemap and robots use the real site address", async ({ request }) => {
  expect(siteConfig.url).toMatch(/^https:\/\/[^/]+$/);

  const robotsResponse = await request.get("/robots.txt");
  expect(robotsResponse.status()).toBe(200);
  const robots = await robotsResponse.text();
  expect(robots).toContain(`Sitemap: ${siteConfig.url}/sitemap.xml`);

  const sitemapResponse = await request.get("/sitemap.xml");
  expect(sitemapResponse.status()).toBe(200);
  const sitemap = await sitemapResponse.text();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  expect(urls).toEqual([siteConfig.url, `${siteConfig.url}/menu`, `${siteConfig.url}/credits`]);
});
