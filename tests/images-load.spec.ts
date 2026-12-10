import { test, expect } from "@playwright/test";

// Images are pre-resized (scripts/resize-images.mjs) and served as they are,
// without the host resizing them on each request.
for (const path of ["/", "/menu"]) {
  test(`every image on ${path} is a pre-resized file that exists`, async ({
    page,
  }) => {
    await page.goto(path);
    const sources = await page
      .locator("img")
      .evaluateAll((imgs) => imgs.map((img) => img.getAttribute("src") ?? ""));
    expect(sources.length).toBeGreaterThan(0);

    for (const src of new Set(sources)) {
      expect(src, "served through the host's image resizer").not.toContain("/_next/image");
      // requested directly: lazy images only download when scrolled near
      const response = await page.request.get(src);
      expect(response.status(), `${src} is missing`).toBe(200);
      expect(response.headers()["content-type"], src).toMatch(/^image\//);
    }
  });
}

test("About photos (far down the page) wait until they're scrolled near", async ({
  page,
}) => {
  await page.goto("/");
  const photos = page.locator("#about img");
  expect(await photos.count()).toBeGreaterThan(0);
  for (const img of await photos.all()) {
    await expect(img).toHaveAttribute("loading", "lazy");
    await expect(img).not.toHaveAttribute("fetchpriority", "high");
  }
});
