import { test, expect } from "@playwright/test";

const row = "#drinks-categories";

test("the drinks toggle says whether its row is open", async ({ page }) => {
  await page.goto("/menu");
  const toggle = page.getByRole("button", { name: "Drinks", exact: true });

  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("button", { name: "Cocktails" })).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: "Cocktails" })).toBeVisible();
});

test("Tab skips the closed drinks row and reaches it when open", async ({
  page,
  browserName,
}) => {
  // Safari's default Tab only moves between text fields, never to buttons
  test.skip(browserName === "webkit", "Safari's Tab skips buttons by default");

  await page.goto("/menu");
  const toggle = page.getByRole("button", { name: "Drinks", exact: true });
  const focusInRow = page.locator(`${row} :focus`);

  // closed: Tab jumps past the row
  await toggle.focus();
  await page.keyboard.press("Tab");
  await expect(focusInRow).toHaveCount(0);

  // opened: once the row has started to grow (as a person sees it), Tab goes in
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Cocktails" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Cocktails" })).toBeFocused();

  // closed again (focus was inside): once it has faded out, Tab skips it
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(row)).toHaveCSS("visibility", "hidden");
  await toggle.focus();
  await page.keyboard.press("Tab");
  await expect(focusInRow).toHaveCount(0);
});
