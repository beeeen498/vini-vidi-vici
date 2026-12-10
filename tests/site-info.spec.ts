import { test, expect } from "@playwright/test";

// The footer and the search-engine data must show the same address and hours.
test("footer and search-engine data agree on address and hours", async ({ page }) => {
  await page.goto("/");
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}",
  );
  expect(data.address).toEqual({
    "@type": "PostalAddress",
    streetAddress: "27 Via Roma",
    addressLocality: "Tel Aviv",
    addressCountry: "IL",
  });
  expect(data.openingHoursSpecification).toEqual([
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "12:00",
      closes: "23:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Friday", "Saturday"],
      opens: "12:00",
      closes: "00:00",
    },
  ]);

  const footer = page.locator("footer");
  await expect(footer).toContainText("Sun-Thu: 12:00 - 23:00");
  await expect(footer).toContainText("Fri-Sat: 12:00 - 00:00");
  await expect(footer).toContainText("27 Via Roma. Tel Aviv");
});
