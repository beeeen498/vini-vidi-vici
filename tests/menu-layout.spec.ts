import { test, expect } from "@playwright/test";
import menuData from "@/components/menu/data/menuData";

test("every dish is in the menu page's HTML (search engines, link previews)", async ({
  request,
}) => {
  const html = await (await request.get("/menu")).text();
  for (const category of menuData.food) {
    for (const item of category.items) {
      // HTML writes "&" as "&amp;"
      expect(html, item.name).toContain(`>${item.name.replaceAll("&", "&amp;")}<`);
    }
  }
});

test("the menu page doesn't jump while it loads and scrolls (layout shift)", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "layout-shift data is Chromium only");

  await page.addInitScript(() => {
    (window as unknown as { shift: number }).shift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[]) {
        if (!entry.hadRecentInput) (window as unknown as { shift: number }).shift += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });

  await page.goto("/menu");
  await page.waitForTimeout(1000);
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= height; y += 600) {
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(100);
  }
  const shift = await page.evaluate(() => (window as unknown as { shift: number }).shift);
  expect(shift).toBeLessThan(0.1);
});
