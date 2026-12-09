import { test, expect } from "@playwright/test";

// phone-size screen
test.use({ viewport: { width: 390, height: 664 } });

for (const heading of ["Most popular cocktails:", "Most loved mocktails:"]) {
  test(`on a phone, "${heading}" slides in once the list is fully on screen`, async ({
    page,
  }) => {
    await page.goto("/");

    const list = page
      .getByRole("heading", { name: heading })
      .locator("xpath=following-sibling::ul");

    // before scrolling, the list is waiting to animate in
    await expect(list).toHaveCSS("opacity", "0");

    // scroll until the list's top is 300px from the top of the screen:
    // fully on screen, but not yet in the upper part
    await expect
      .poll(
        async () => {
          await list.evaluate((el) =>
            window.scrollBy({
              top: el.getBoundingClientRect().top - 300,
              behavior: "instant",
            }),
          );
          return list.evaluate((el) => Math.round(el.getBoundingClientRect().top));
        },
        { timeout: 10000 },
      )
      .toBe(300);

    await expect(list).toHaveCSS("opacity", "1");
  });
}
