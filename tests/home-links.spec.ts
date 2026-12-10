import { test, expect, type Page } from "@playwright/test";

// the logo is the first link in the header (its accessible name is improved in #2)
const logo = (page: Page) =>
  page.getByRole("banner").getByRole("link").first();

test("404 page: Back to Home goes to the home page", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);

  await page.getByRole("link", { name: "Back to Home" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("#hero h1")).toBeVisible();
});

test("404 page: Back to Home turns gold on keyboard focus, like on hover", async ({
  page,
}) => {
  await page.goto("/this-page-does-not-exist");
  const link = page.getByRole("link", { name: "Back to Home" });
  const background = () =>
    link.evaluate((el) => getComputedStyle(el).backgroundColor);

  const resting = await background();
  await link.hover();
  await expect.poll(background).not.toBe(resting);
  await page.waitForTimeout(400); // let the 0.2s colour change finish
  const hovered = await background();
  await page.mouse.move(0, 0);
  await expect.poll(background).toBe(resting);

  await page.keyboard.press("Tab"); // keyboard focus, so :focus-visible applies
  await link.focus();
  await expect.poll(background).toBe(hovered);
});

test("logo on the menu page goes to the home page", async ({ page }) => {
  await page.goto("/menu");

  await logo(page).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("#hero h1")).toBeVisible();
});

test("logo on the home page scrolls back to the top", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    window.scrollTo({ top: 1500, behavior: "instant" }),
  );
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  await logo(page).click();

  await expect(page).toHaveURL(/\/$/);
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { timeout: 10000 })
    .toBe(0);
});
