import { test, expect, type Locator } from "@playwright/test";

// The form only shows a "SENT!" state; it sends nothing to a server, so
// there is nothing outside to mock.

const clickSend = (form: Locator) => form.getByRole("button", { name: "SEND" }).click();

test.describe("contact form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.locator("#hero .pin-spacer").waitFor({ state: "attached", timeout: 15000 });
    await page.locator("#contact form").scrollIntoViewIfNeeded();
  });

  test("a badly formed email shows the site's own message", async ({ page }) => {
    const form = page.locator("#contact form");
    await form.getByLabel("Full name").fill("Dana");
    await form.getByLabel("Email").fill("dana@example");
    await form.getByLabel("Message").fill("Table for two?");

    const email = form.getByLabel("Email");
    await clickSend(form);
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(form.locator("#contact-email-error")).toHaveText(
      "Please enter a valid email, like name@example.com",
    );
    await expect(email).toHaveAttribute("aria-describedby", "contact-email-error");
    // the other fields are fine
    await expect(form.getByLabel("Full name")).not.toHaveAttribute("aria-invalid");
    await expect(form.getByRole("button", { name: "SEND" })).toBeVisible();
  });

  test("a filled-in form is sent, then cleared", async ({ page }) => {
    const form = page.locator("#contact form");
    await form.getByLabel("Full name").fill("Dana");
    await form.getByLabel("Email").fill("dana@example.com");
    await form.getByLabel("Message").fill("Table for two?");

    await clickSend(form);
    await expect(form.getByRole("button", { name: "SENT!" })).toBeVisible();
    await expect(form.locator("[id$='-error']")).toHaveCount(0);
    await expect(form.getByLabel("Email")).toHaveValue("", { timeout: 4000 });
    await expect(form.getByRole("button", { name: "SEND" })).toBeVisible({ timeout: 4000 });
  });
});
