import { test, expect } from "@playwright/test";

// On stacked (phone/tablet) layouts the photos sit below the text: they must
// fade in as soon as they come on screen, not leave an empty white area.
for (const viewport of [
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
]) {
  test(`About photos appear as soon as they are on screen (${viewport.width}px)`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.locator("#hero .pin-spacer").waitFor({ state: "attached", timeout: 15000 });

    const grid = page.locator("#about img").first().locator("xpath=../..");
    // put the grid's top at 70% of the screen height: clearly on screen
    await expect(async () => {
      await grid.evaluate((el) => {
        const top = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top - window.innerHeight * 0.7, behavior: "instant" });
      });
      await page.waitForTimeout(300);
      const top = await grid.evaluate((el) => el.getBoundingClientRect().top / window.innerHeight);
      expect(top).toBeGreaterThan(0.6);
      expect(top).toBeLessThan(0.8);
    }).toPass({ timeout: 10000 });

    // every photo fades in
    await expect
      .poll(
        () =>
          grid.evaluate((el) =>
            Math.min(...[...el.children].map((c) => Number(getComputedStyle(c).opacity))),
          ),
        { timeout: 4000 },
      )
      .toBeGreaterThan(0.9);
  });
}

test("About photos use the phone timing after the window shrinks to phone size", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator("#hero .pin-spacer").waitFor({ state: "attached", timeout: 15000 });
  await page.setViewportSize({ width: 390, height: 844 });

  const grid = page.locator("#about img").first().locator("xpath=../..");
  await expect(async () => {
    await grid.evaluate((el) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top - window.innerHeight * 0.7, behavior: "instant" });
    });
    await page.waitForTimeout(300);
    const top = await grid.evaluate((el) => el.getBoundingClientRect().top / window.innerHeight);
    expect(top).toBeGreaterThan(0.6);
    expect(top).toBeLessThan(0.8);
  }).toPass({ timeout: 10000 });

  await expect
    .poll(
      () =>
        grid.evaluate((el) =>
          Math.min(...[...el.children].map((c) => Number(getComputedStyle(c).opacity))),
        ),
      { timeout: 4000 },
    )
    .toBeGreaterThan(0.9);
});
