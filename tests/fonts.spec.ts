import { test, expect } from "@playwright/test";

// Both fonts are variable (one file holds every weight) and nothing on the
// site is italic, so each page needs exactly one file per font.
test("pages load one font file per font, no unused italics", async ({ page }) => {
  const fonts: string[] = [];
  page.on("request", (r) => {
    if (r.resourceType() === "font") fonts.push(r.url());
  });
  for (const path of ["/", "/menu"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
  }
  expect(new Set(fonts).size).toBe(2);
});
