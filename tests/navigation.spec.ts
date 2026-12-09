import { test, expect } from "@playwright/test";

test("user can navigate to the menu page", async ({ page }) => {
  await page.goto("/");

  // click the Menu link in the nav (exact, so it doesn't match "our menu")
  await page.getByRole("link", { name: "Menu", exact: true }).click();

  await expect(page).toHaveURL(/\/menu/);
  await expect(page.getByRole("heading", { name: "OUR MENU" })).toBeVisible();
});

test("home page still works after going to the menu and back", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Menu", exact: true }).click();
  await expect(page).toHaveURL(/\/menu/);

  // browser Back = client-side navigation, the home page mounts again
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("#hero h1")).toBeVisible();

  // scrolling should scrub the hero video forward (GSAP ScrollTrigger rebuilt)
  const videoTime = () =>
    page.evaluate(
      () => document.querySelector<HTMLVideoElement>("#hero video")!.currentTime,
    );
  const before = await videoTime();
  await page.mouse.wheel(0, 400);
  await expect
    .poll(videoTime, { timeout: 10000 })
    .toBeGreaterThan(before + 0.1);

  // nav links still scroll to the right section
  await page.getByRole("link", { name: "About Us" }).click();
  await expect
    .poll(
      () =>
        page.evaluate(() =>
          Math.abs(document.getElementById("about")!.getBoundingClientRect().top),
        ),
      { timeout: 10000 },
    )
    .toBeLessThan(100);
});

test("menu category selector scrolls to a section", async ({ page }) => {
  await page.goto("/menu");

  const before = await page.evaluate(() => window.scrollY);

  await page.getByRole("button", { name: "Pasta" }).click();

  // wait for the page to have scrolled down from where it started
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { timeout: 10000 })
    .toBeGreaterThan(before);
});
