import { test, expect } from "@playwright/test";

// The hero title's letter-by-letter rise is a CSS animation, so it starts at
// first paint instead of waiting for the page's JavaScript to load.

test("the hero title animates in and is fully shown, even before JavaScript runs", async ({
  page,
}) => {
  // hold back all scripts until the end of the test
  let release!: () => void;
  const released = new Promise<void>((r) => (release = r));
  await page.route("**/_next/static/chunks/**/*.js", async (route) => {
    await released;
    await route.continue();
  });

  await page.goto("/", { waitUntil: "domcontentloaded" });
  const letters = page.locator("#hero h1 [data-letter]");
  await expect(letters).toHaveCount("VeniVidiVici,,".length);

  // the slogan's two lines too (on phones they are the largest text)
  const sloganLines = page.locator("#hero h2 [data-line]");
  await expect(sloganLines).toHaveCount(2);
  await expect
    .poll(() => sloganLines.last().evaluate((el) => getComputedStyle(el).opacity), {
      timeout: 5000,
    })
    .toBe("1");

  // every letter is animated, and ends fully visible in its place
  const names = await letters.evaluateAll((els) =>
    els.map((el) => getComputedStyle(el).animationName),
  );
  expect(names.every((n) => n !== "none")).toBe(true);
  await expect
    .poll(() => letters.last().evaluate((el) => getComputedStyle(el).opacity), {
      timeout: 5000,
    })
    .toBe("1");

  release();
});

test("screen readers read the title as one phrase", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Veni, Vidi, Vici",
  );
});

test("screen readers read the slogan as one sentence", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 2 }).first()).toHaveAccessibleName(
    "Lose Yourself to Italian Flavor",
  );
});
