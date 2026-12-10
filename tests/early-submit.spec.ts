import { test, expect, type Page } from "@playwright/test";

// Before React has started ("hydrated"), a submit button is plain HTML: the
// browser submits the form natively and reloads the page, wiping what the
// visitor typed. Hold the page's JavaScript back so the click always lands in
// that gap, then check the page didn't reload.
async function openWithScriptsHeldBack(page: Page) {
  let release!: () => void;
  const released = new Promise<void>((r) => (release = r));
  // only scripts: the stylesheets live here too, and holding them blocks the page
  await page.route("**/_next/static/chunks/**/*.js", async (route) => {
    await released;
    await route.continue();
  });

  await page.goto("/", { waitUntil: "domcontentloaded" });
  // a marker on the page: a reload would wipe it
  await page.evaluate(() => ((window as unknown as { marker: boolean }).marker = true));
  return release;
}

const forms = [
  { name: "contact", form: "#contact form", field: "#contact-name" },
  { name: "reservation", form: "#reserve form", field: "#reservationDate" },
];

for (const { name, form, field } of forms) {
  test(`${name}: clicking submit before the page is ready doesn't reload it`, async ({
    page,
  }) => {
    const release = await openWithScriptsHeldBack(page);
    // force: click even if the button is disabled, like an impatient visitor
    await page.locator(`${form} button[type=submit]`).click({ force: true });
    await page.locator(field).press("Enter");

    release();
    await expect(page.locator(`${form} button[type=submit]`)).toBeEnabled();
    await page.waitForTimeout(500);
    const marker = await page.evaluate(
      () => (window as unknown as { marker?: boolean }).marker,
    );
    expect(marker, "the page reloaded").toBe(true);
  });
}
