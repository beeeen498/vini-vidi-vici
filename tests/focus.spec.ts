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

const targets: [string, (page: Page) => Locator][] = [
  ["a nav link", (p) => p.getByRole("link", { name: "Menu", exact: true })],
  ["the hero's 'our menu' link", (p) => p.getByRole("link", { name: "our menu" })],
  ["the About 'reserve table' button", (p) => p.locator("#about button")],
  ["the reservation submit button", (p) => p.locator("#reserve button[type=submit]")],
  ["the party size field", (p) => p.locator("#partySize")],
  ["a contact form field", (p) => p.locator("#contact input").first()],
];

for (const [name, find] of targets) {
  test(`keyboard focus on ${name} shows a visible outline`, async ({ page }) => {
    await page.goto("/");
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
