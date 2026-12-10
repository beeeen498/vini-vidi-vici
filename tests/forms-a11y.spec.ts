import { test, expect, type Locator } from "@playwright/test";

// The hero sets up its scroll section a moment after load, which shifts the
// page; a click at that instant can miss the button. A missed click changes
// nothing, so click again until the Email field shows its error.
async function clickSend(form: Locator) {
  await expect(async () => {
    await form.getByRole("button", { name: "Send" }).click();
    await expect(form.getByLabel("Email")).toHaveAttribute("aria-invalid", "true", {
      timeout: 1000,
    });
  }).toPass({ timeout: 15000 });
}

test.describe("contact form", () => {
  test("every field has a label screen readers can read", async ({ page }) => {
    await page.goto("/");
    const form = page.locator("#contact form");

    await expect(form.getByLabel("Full name")).toBeAttached();
    await expect(form.getByLabel("Email")).toBeAttached();
    await expect(form.getByLabel("Message")).toBeAttached();
  });

  test("errors are linked to their fields", async ({ page }) => {
    await page.goto("/");
    const form = page.locator("#contact form");
    await form.scrollIntoViewIfNeeded();

    await clickSend(form);

    for (const [label, error] of [
      ["Full name", "Please enter your name"],
      ["Email", "Please enter your email"],
      ["Message", "Please enter a message"],
    ]) {
      const field = form.getByLabel(label);
      await expect(field).toHaveAttribute("aria-invalid", "true");
      await expect(field).toHaveAccessibleDescription(error);
    }
  });

  test("a field without an error is not marked invalid", async ({ page }) => {
    await page.goto("/");
    const form = page.locator("#contact form");
    await form.scrollIntoViewIfNeeded();

    await form.getByLabel("Full name").fill("Ada");
    await clickSend(form);

    await expect(form.getByLabel("Full name")).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(form.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  });
});

test.describe("reservation form", () => {
  test("the date picker is connected to its Date label", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#reserve").getByLabel("Date")).toBeAttached();
  });

  test("the confirmation is announced through a status area that exists beforehand", async ({
    page,
  }) => {
    await page.goto("/");
    const status = page.locator("#reserve").getByRole("status");

    // the live area must be on the page before the message appears
    await expect(status).toBeAttached();
    await expect(status).toHaveText("");

    await page.locator("#reserve").scrollIntoViewIfNeeded();
    await page.selectOption("#partySize", "2");
    await page.click(".react-datepicker__input-container input");
    await page.click(".react-datepicker__navigation--next");
    await page.click(".react-datepicker__day--015");
    await page.selectOption("#reservationTime", "20:00");
    await page.click('#reserve button[type="submit"]');

    await expect(status).toContainText("Reservation confirmed!");
  });
});
