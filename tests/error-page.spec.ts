import { test, expect } from "@playwright/test";

// The crash page (app/error.tsx) shows when a component throws. The test
// makes window.scrollTo throw, which the menu page calls when it starts.
test("a crash shows the error page with a working Try Again button", async ({ page }) => {
  await page.addInitScript(() => {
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
  await expect(page.getByRole("button", { name: "Try Again" })).toBeEnabled();
});
