import { test, expect } from "@playwright/test";

// The leaves once doubled in size when their files were resized, because they
// showed at the file's own size. They must stay at their design size.
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`Contact leaves keep their design size (${viewport.width}px)`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const size = (name: string) =>
      page
        .locator(`#contact img[src*="${name}"]`)
        .evaluate((img: HTMLImageElement) => `${img.offsetWidth}x${img.offsetHeight}`);
    await expect.poll(() => size("right-leaf")).toBe("128x140");
    await expect.poll(() => size("left-leaf")).toBe("128x117");
  });
}
