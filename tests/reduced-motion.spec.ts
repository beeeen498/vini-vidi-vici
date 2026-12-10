import { test, expect } from "@playwright/test";

// Decision (docs/decisions/0001-reduced-motion-keeps-hero-scroll.md):
// with "Reduce motion" on, every animation is off EXCEPT the hero's
// scroll-driven video, which only moves while the visitor scrolls.

test.describe("with Reduce motion on", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("hero title appears without animating; the video scroll stays", async ({
    page,
  }) => {
    await page.goto("/");
    const title = page.locator("#hero h1");

    await expect(title).toBeVisible();
    await expect(title).toHaveAccessibleName("Veni, Vidi, Vici");
    const animations = await page
      .locator("#hero [data-letter], #hero [data-line]")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
    expect(animations.length).toBeGreaterThan(0);
    expect(animations.every((n) => n === "none")).toBe(true);

    // the scroll-driven video is kept (GSAP's pin wraps it in a .pin-spacer)
    await expect(page.locator("#hero .pin-spacer")).toBeAttached({
      timeout: 15000,
    });
  });

  test("featured lists and About photos are visible without sliding in", async ({
    page,
  }) => {
    await page.goto("/");

    for (const heading of ["Most popular cocktails:", "Most loved mocktails:"]) {
      const list = page
        .getByRole("heading", { name: heading })
        .locator("xpath=following-sibling::ul");
      await expect(list).toHaveCSS("opacity", "1");
      await expect(list).toHaveCSS("transform", "none");
    }

    const photos = page.locator("#about img");
    for (const photo of await photos.all()) {
      const tile = photo.locator("xpath=..");
      await expect(tile).toHaveCSS("opacity", "1");
      await expect(tile).toHaveCSS("transform", "none");
    }
  });

  test("leaves stay still while scrolling past the contact section", async ({
    page,
  }) => {
    await page.goto("/");
    const leaves = page.locator("#contact img");
    await expect(leaves).toHaveCount(2);

    // the leaves are rotated by CSS; what must not change is their transform
    const transforms = () =>
      leaves.evaluateAll((els) => els.map((el) => getComputedStyle(el).transform));

    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const before = await transforms();
    await page.evaluate(() => window.scrollBy({ top: 300, behavior: "instant" }));
    await page.waitForTimeout(500);

    expect(await transforms()).toEqual(before);
  });

  test("the booking confirmation appears without sliding up", async ({ page }) => {
    await page.goto("/");
    await page.locator("#reserve").scrollIntoViewIfNeeded();
    await page.selectOption("#partySize", "2");
    await page.click(".react-datepicker__input-container input");
    await page.click(".react-datepicker__navigation--next");
    await page.click(".react-datepicker__day--015");
    await page.selectOption("#reservationTime", "20:00");
    await page.click('#reserve button[type="submit"]');

    const toast = page.locator("#reserve").getByRole("status");
    await expect(toast).toHaveText(/Reservation confirmed/);
    // checked once, while it shows: it hides itself after a few seconds,
    // and a hidden message has no animation either
    const animation = await toast.evaluate((el) => getComputedStyle(el).animationName);
    expect(animation).toBe("none");
  });

  test("nav links jump straight to their section, without smooth scrolling", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("#hero .pin-spacer")).toBeAttached({
      timeout: 15000,
    });

    // an instant jump is finished as soon as the click returns
    // (the section lands just under the 70px header)
    const topRightAfterClick = await page.evaluate(() => {
      const link = [...document.querySelectorAll("nav a")].find(
        (a) => a.textContent?.trim() === "About Us",
      ) as HTMLElement;
      link.click();
      return document.getElementById("about")!.getBoundingClientRect().top;
    });
    expect(topRightAfterClick).toBeGreaterThanOrEqual(0);
    expect(topRightAfterClick).toBeLessThan(120);
  });
});

test("with Reduce motion off, the hero title still animates letter by letter", async ({
  page,
}) => {
  await page.goto("/");
  const animation = await page
    .locator("#hero h1 [data-letter]")
    .first()
    .evaluate((el) => getComputedStyle(el).animationName);
  expect(animation).not.toBe("none");
});
