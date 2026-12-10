import { test, expect } from "@playwright/test";

// The Contact video loads only when scrolled near. Its box must have the
// video's shape from the start, so the form beside it doesn't jump when the
// video arrives (it moved ~100 px in Firefox and WebKit). Measuring starts
// once the fonts are in: Firefox swaps in the real font ~0.3 s after load,
// which resizes the form once, before anyone can reach it.
test("the contact form stays put while the video beside it loads", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    const tops: number[] = [];
    (window as unknown as { formTops: number[] }).formTops = tops;
    let fontsReady = false;
    document.fonts.ready.then(() => (fontsReady = true));
    const tick = () => {
      const form = document.querySelector("#contact form");
      if (form && fontsReady) tops.push(Math.round(form.getBoundingClientRect().top + window.scrollY));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#contact form").scrollIntoViewIfNeeded();

  // wait until the video has loaded its size
  await expect
    .poll(() => page.locator("#contact video").evaluate((v: HTMLVideoElement) => v.readyState), {
      timeout: 15000,
    })
    .toBeGreaterThanOrEqual(1);
  await page.waitForTimeout(300);

  const tops = await page.evaluate(() => (window as unknown as { formTops: number[] }).formTops);
  expect(new Set(tops).size, `form positions seen: ${[...new Set(tops)].join(", ")}`).toBe(1);
});
