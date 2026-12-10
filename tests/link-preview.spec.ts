import { test, expect } from "@playwright/test";
import siteConfig from "@/config/siteConfig";

// Pasting the site's link into LinkedIn, WhatsApp or X shows a preview
// image: every page must name it with a full address on the real site.
for (const path of ["/", "/menu", "/credits"]) {
  test(`${path} has a link preview image`, async ({ page, request }) => {
    await page.goto(path);
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(image).toMatch(new RegExp(`^${siteConfig.url}/opengraph-image\\.jpg`));
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute("content", "630");
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /Veni, Vidi, Vici/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");

    // the same file, served by this build
    const response = await request.get(new URL(image!).pathname + new URL(image!).search);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/jpeg");
  });
}
