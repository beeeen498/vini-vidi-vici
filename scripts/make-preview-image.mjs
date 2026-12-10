// Makes the link preview image (shown when the site's link is pasted into
// LinkedIn, WhatsApp, X…): the hero as visitors see it, without the menu bar,
// icons, paragraph and button, at the standard 1200x630 size.
// Usage: start a production build (`npm run build && npm start`), then
//   node scripts/make-preview-image.mjs [baseUrl]   (default http://localhost:3000)
// Writes app/opengraph-image.jpg; Next.js adds it to every page.
// Exits non-zero on failure.
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000";
const OUTPUT = "app/opengraph-image.jpg";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce", // text shows at once, in its final place
  });
  const response = await page.goto(base + "/");
  if (!response?.ok()) throw new Error(`${base}/ answered ${response?.status()}`);
  await page.locator("#hero video").evaluate(
    (video) =>
      new Promise((resolve) => {
        if (video.readyState >= 2) resolve();
        else video.addEventListener("loadeddata", resolve, { once: true });
      }),
  );
  await page.evaluate(() => document.fonts.ready);
  // hide what doesn't belong in a preview
  const hidden = await page.evaluate(() => {
    const elements = document.querySelectorAll(
      'header, #hero p, #hero .buttonLink, #hero [class*="socialIcons"]',
    );
    elements.forEach((el) => {
      el.style.setProperty("transition", "none", "important"); // hide at once
      el.style.setProperty("visibility", "hidden", "important");
    });
    return elements.length;
  });
  if (hidden !== 4) throw new Error(`expected 4 elements to hide, found ${hidden}`);
  await page.screenshot({ path: OUTPUT, type: "jpeg", quality: 85 });
  console.log(`wrote ${OUTPUT}`);
} finally {
  await browser.close();
}
