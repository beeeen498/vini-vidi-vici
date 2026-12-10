import { test, expect, type Locator, type Page } from "@playwright/test";

// what the visitor sees around the focused element
const outlineOf = (el: Locator) =>
  el.evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      focusVisible: node.matches(":focus-visible"),
      style: style.outlineStyle,
      width: parseFloat(style.outlineWidth),
    };
  });

// focus an element the way a keyboard user would (last input was a key press)
async function keyboardFocus(page: Page, el: Locator) {
  await page.keyboard.press("Shift");
  await el.focus();
}

type Target = {
  name: string;
  path?: string; // default: the home page
  phone?: boolean;
  find: (page: Page) => Locator;
  // e.g. scroll so a control that appears on scroll shows up
  prepare?: (page: Page) => Promise<void>;
};

const targets: Target[] = [
  { name: "a nav link", find: (p) => p.getByRole("link", { name: "Menu", exact: true }) },
  { name: "the hero's 'our menu' link", find: (p) => p.getByRole("link", { name: "our menu" }) },
  { name: "the About 'reserve table' button", find: (p) => p.locator("#about button") },
  { name: "the reservation submit button", find: (p) => p.locator("#reserve button[type=submit]") },
  { name: "the party size field", find: (p) => p.locator("#partySize") },
  { name: "the date picker", find: (p) => p.locator("#reservationDate") },
  { name: "a contact form field", find: (p) => p.locator("#contact input").first() },
  {
    name: "a background video's pause button",
    find: (p) => p.locator("#reserve").getByRole("button", { name: /background video/ }),
  },
  {
    name: "the phone menu button",
    phone: true,
    find: (p) => p.getByRole("button", { name: "Open menu" }),
  },
  {
    name: "a menu category button",
    path: "/menu",
    find: (p) => p.getByRole("button", { name: "Pasta", exact: true }),
  },
  {
    name: "the back-to-top button",
    path: "/menu",
    find: (p) => p.getByRole("button", { name: "Back to top" }),
    prepare: async (p) => {
      // the page scrolls itself to the top once right after loading, so
      // scroll down until the position holds for a second (the button shows
      // past 200px; the page may not be full height yet, so don't expect 1500)
      await expect(async () => {
        await p.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
        await p.waitForTimeout(1000);
        expect(await p.evaluate(() => window.scrollY)).toBeGreaterThan(300);
      }).toPass({ timeout: 15000 });
    },
  },
  {
    name: "the 404 page's home link",
    path: "/this-page-does-not-exist",
    find: (p) => p.getByRole("link", { name: "Back to Home" }),
  },
];

for (const { name, path = "/", phone, find, prepare } of targets) {
  test(`keyboard focus on ${name} shows a visible outline`, async ({ page }) => {
    if (phone) await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await prepare?.(page);
    const el = find(page);
    await el.scrollIntoViewIfNeeded();

    await keyboardFocus(page, el);
    const outline = await outlineOf(el);

    expect(outline.focusVisible).toBe(true);
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThanOrEqual(2);
  });
}

test("a mouse click on a button shows no focus outline", async ({ page }) => {
  await page.goto("/");
  const button = page.locator("#reserve button[type=submit]");
  await button.scrollIntoViewIfNeeded();
  await button.click();

  expect((await outlineOf(button)).focusVisible).toBe(false);
});
