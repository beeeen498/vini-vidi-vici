import { test, expect, type Page } from "@playwright/test";

// the contact video is hidden on small screens, so test at desktop size
test.use({ viewport: { width: 1440, height: 900 } });

const videos = [
  { section: "#contact", video: "#contact video" },
  { section: "#reserve", video: "#reserve video" },
];

const isPaused = (page: Page, selector: string) =>
  page.locator(selector).evaluate((v: HTMLVideoElement) => v.paused);

for (const { section, video } of videos) {
  test(`${section} background video can be paused and played again`, async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator(section).scrollIntoViewIfNeeded();

    // plays on its own for most visitors
    await expect.poll(() => isPaused(page, video), { timeout: 10000 }).toBe(false);

    const pause = page
      .locator(section)
      .getByRole("button", { name: "Pause background video" });
    await pause.click();
    await expect.poll(() => isPaused(page, video)).toBe(true);

    const play = page
      .locator(section)
      .getByRole("button", { name: "Play background video" });
    await play.click();
    await expect.poll(() => isPaused(page, video)).toBe(false);
  });
}

test.describe("with Reduce motion on", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  for (const { section, video } of videos) {
    test(`${section} background video does not play on its own`, async ({
      page,
    }) => {
      await page.goto("/");
      await page.locator(section).scrollIntoViewIfNeeded();

      await expect(
        page.locator(section).getByRole("button", { name: "Play background video" }),
      ).toBeVisible();
      await page.waitForTimeout(1000); // give autoplay a chance to (wrongly) start
      expect(await isPaused(page, video)).toBe(true);
    });
  }
});
