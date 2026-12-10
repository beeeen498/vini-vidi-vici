import { test, expect } from "@playwright/test";

// The crash page (app/error.tsx) shows when a component throws. The test
// makes window.scrollTo throw, which the menu page calls when it starts.
test("a crash shows the error page, and Try Again recovers", async ({ page }) => {
  await page.addInitScript(() => {
    (window as { realScrollTo?: typeof window.scrollTo }).realScrollTo = window.scrollTo;
    window.scrollTo = () => {
      throw new Error("test: broken scrollTo");
    };
  });
  await page.goto("/menu");

  await expect(page.getByRole("heading", { level: 1, name: "Oops!" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Oops!" })).toHaveCSS(
    "color",
    "rgb(230, 211, 147)", // the site's gold
  );
  // once the cause is gone, Try Again renders the page again
  await page.evaluate(() => {
    window.scrollTo = (window as { realScrollTo?: typeof window.scrollTo }).realScrollTo!;
  });
  await page.getByRole("button", { name: "Try Again" }).click();
  await expect(page.getByRole("heading", { name: "Oops!" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Appetizers" })).toBeVisible();
});
