import { test, expect } from "@playwright/test";

// Record every scroll listener added to the window, with its options.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const seen: { passive: boolean; code: string }[] = [];
    (window as unknown as { scrollListeners: typeof seen }).scrollListeners = seen;
    const add = window.addEventListener.bind(window);
    window.addEventListener = ((type: string, fn: EventListener, options?: boolean | AddEventListenerOptions) => {
      if (type === "scroll") {
        const passive = typeof options === "object" && options.passive === true;
        seen.push({ passive, code: String(fn).slice(0, 120) });
      }
      return add(type, fn, options);
    }) as typeof window.addEventListener;
  });
});

const listeners = (page: import("@playwright/test").Page) =>
  page.evaluate(
    () => (window as unknown as { scrollListeners: { passive: boolean; code: string }[] }).scrollListeners,
  );

for (const path of ["/", "/menu"]) {
  test(`scroll listeners on ${path} never block scrolling (passive)`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(1500); // let every component and animation set up
    const found = await listeners(page);
    expect(found.length).toBeGreaterThan(0);
    // react-datepicker adds its own (non-passive) listener; not our code to change
    const ours = found.filter((l) => !l.code.includes("closeOnScroll"));
    expect(ours.filter((l) => !l.passive).map((l) => l.code)).toEqual([]);
  });
}

test("the menu page's back-to-top button listens to scrolling once", async ({ page }) => {
  await page.goto("/menu");
  await page.waitForTimeout(1500);
  const backToTop = (await listeners(page)).filter((l) => l.code.includes("200"));
  expect(backToTop).toHaveLength(1);
});
