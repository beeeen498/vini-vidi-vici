import { test, expect } from "@playwright/test";

// once scrolled, the header blurs what's behind it so page text can't
// compete with the logo and menu button (frosted glass)
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`scrolled header blurs the page behind it (${viewport.width}px)`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/menu");
    const header = page.getByRole("banner");

    await expect(async () => {
      await page.evaluate(() => window.scrollTo({ top: 800, behavior: "instant" }));
      await expect(header).toHaveCSS("backdrop-filter", "blur(12px)", {
        timeout: 1000,
      });
    }).toPass({ timeout: 15000 });
  });
}
