import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

// accessibility problems live in the page's HTML, not in the browser engine
test.skip(({ browserName }) => browserName !== "chromium", "Chromium only");

const sizes = {
  desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844 },
};

// scroll down step by step so lazy sections render and scroll animations finish
async function revealWholePage(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= height; y += 400) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(2000);
}

for (const [sizeName, viewport] of Object.entries(sizes)) {
  for (const path of ["/", "/menu", "/credits", "/this-page-does-not-exist"]) {
    test(`no accessibility violations on ${path} (${sizeName})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      await revealWholePage(page);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      // a short, readable summary instead of axe's full report
      const violations = results.violations.map((v) => ({
        rule: v.id,
        impact: v.impact,
        problem: v.help,
        count: v.nodes.length,
        examples: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
      }));
      expect(violations).toEqual([]);
    });
  }
}
