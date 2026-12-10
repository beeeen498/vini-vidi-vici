import { test, expect, type Page } from "@playwright/test";

// the hamburger menu only exists on small screens
test.use({ viewport: { width: 390, height: 844 } });

// the only button in the nav is the menu (hamburger) button
const menuButton = (page: Page) => page.locator("nav button");
const focusedText = (page: Page) =>
  page.evaluate(() => document.activeElement?.textContent?.trim() ?? "");
const focusIsInsideNav = (page: Page) =>
  page.evaluate(() => !!document.activeElement?.closest("nav"));

async function openWithKeyboard(page: Page) {
  await page.goto("/menu");
  await menuButton(page).focus();
  await page.keyboard.press("Enter");
}

test("the menu button says whether the menu is open", async ({ page }) => {
  await page.goto("/menu");
  const button = menuButton(page);

  await expect(button).toHaveAccessibleName("Open menu");
  await expect(button).toHaveAttribute("aria-expanded", "false");

  await button.click();

  await expect(button).toHaveAccessibleName("Close menu");
  await expect(button).toHaveAttribute("aria-expanded", "true");
});

test("opening the menu moves focus to its first link", async ({ page }) => {
  await openWithKeyboard(page);

  await expect.poll(() => focusedText(page)).toBe("Menu");
});

test("Tab and Shift+Tab stay inside the open menu", async ({ page }) => {
  await openWithKeyboard(page);
  await expect.poll(() => focusedText(page)).toBe("Menu");

  // more presses than there are items: focus must loop, never leave the menu
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press("Tab");
    expect(await focusIsInsideNav(page)).toBe(true);
  }
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press("Shift+Tab");
    expect(await focusIsInsideNav(page)).toBe(true);
  }
});

test("Escape closes the menu and returns focus to the menu button", async ({
  page,
}) => {
  await openWithKeyboard(page);
  await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true");

  await page.keyboard.press("Escape");

  const button = menuButton(page);
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("link", { name: "About Us" })).toBeHidden();
  await expect(button).toBeFocused();
});
