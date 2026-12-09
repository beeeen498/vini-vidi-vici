import { test, expect } from "@playwright/test";

test("footer credits link to the creator's portfolio in a new tab", async ({
  page,
}) => {
  await page.goto("/");

  const link = page.getByRole("contentinfo").getByRole("link", { name: /Ben Kedem/ });

  await expect(link).toHaveAttribute("href", "https://www.benkedem.co/");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
});
