import { test, expect } from "@playwright/test";

// the restaurant is fictional, so the social icons are decoration:
// hidden from screen readers and not styled as clickable
for (const area of ["#hero", "footer"]) {
  test(`social icons in ${area} are decoration, not fake links`, async ({
    page,
  }) => {
    await page.goto("/");

    // the only icons in the hero and the footer are the three social icons
    const icons = page.locator(`${area} svg`);
    await expect(icons).toHaveCount(3);

    for (const icon of await icons.all()) {
      await expect(icon).toHaveAttribute("aria-hidden", "true");
      await expect(icon).toHaveCSS("cursor", "auto");
    }
  });
}
