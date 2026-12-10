import { test, expect } from "@playwright/test";
import siteConfig from "../config/siteConfig";

test("footer credits link to the creator's portfolio in a new tab", async ({
  page,
}) => {
  await page.goto("/");

  // exact name: no trailing period, and screen readers hear about the new tab
  const link = page
    .getByRole("contentinfo")
    .getByRole("link", {
      name: `${siteConfig.creator.name} (opens in a new tab)`,
      exact: true,
    });

  await expect(link).toHaveAttribute("href", siteConfig.creator.url);
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
});
