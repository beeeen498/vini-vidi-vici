import { test, expect } from "@playwright/test";

test.describe("back to top (menu page)", () => {
  test("is hidden from keyboard and screen readers at the top of the page", async ({
    page,
  }) => {
    await page.goto("/menu");
    await expect(page.getByRole("button", { name: "Back to top" })).toBeHidden();
  });

  test("is a real button a keyboard can use once you scroll down", async ({
    page,
  }) => {
    await page.goto("/menu");
    const button = page.getByRole("button", { name: "Back to top" });

    // retried as a whole: right after loading, the page scrolls itself back
    // to the top once, which can undo an early scroll and hide the button
    await expect(async () => {
      await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
      await expect(button).toBeVisible({ timeout: 2000 });

      await button.focus({ timeout: 2000 });
      await page.keyboard.press("Enter");

      await expect
        .poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 })
        .toBe(0);
    }).toPass({ timeout: 30000 });
  });
});

test.describe("image text alternatives", () => {
  test("decorative images are skipped by screen readers", async ({ page }) => {
    await page.goto("/");
    // leaves and About photos are decoration
    for (const img of await page.locator("#contact img, #about img").all()) {
      await expect(img).toHaveAttribute("alt", "");
    }

    await page.goto("/menu");
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
    );
    const ornaments = page.locator('img[src*="royal-decoration"]');
    await expect(ornaments.first()).toBeAttached();
    for (const img of await ornaments.all()) {
      await expect(img).toHaveAttribute("alt", "");
    }
  });

  test("the logos are named after the restaurant", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("banner").getByRole("link", { name: "Veni Vidi Vici home" }),
    ).toBeVisible();
    await expect(
      page.getByRole("contentinfo").getByRole("img", { name: "Veni Vidi Vici" }),
    ).toBeAttached();
  });
});
