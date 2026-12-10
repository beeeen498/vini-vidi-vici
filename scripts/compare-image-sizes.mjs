// Checks that every image shows at the same on-screen size on two builds,
// e.g. after changing image files: catches images that grow or shrink.
// Usage: start both production builds, then
//   node scripts/compare-image-sizes.mjs <beforeUrl> <afterUrl>
//   e.g. node scripts/compare-image-sizes.mjs http://localhost:3001 http://localhost:3000
// Exits non-zero if any image differs or a page fails to load.
import { chromium } from "@playwright/test";

const [before, after] = process.argv.slice(2);
if (!before || !after) {
  console.error("Missing arguments: beforeUrl afterUrl");
  process.exit(1);
}

const WIDTHS = [1920, 1440, 768, 390];
const PAGES = ["/", "/menu", "/credits"];

// scrolls through the page so lazy images load, then lists "file=WxH"
async function imageSizes(browser, base, path, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  try {
    await page.goto(base + path);
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(1200);
    return await page.evaluate(() =>
      [...document.images].map((img) => {
        const url = new URL(img.currentSrc || img.src, location.href);
        // older builds served images through /_next/image?url=...
        const file = (url.searchParams.get("url") || url.pathname).split("/").pop();
        return `${file}=${img.offsetWidth}x${img.offsetHeight}`;
      }),
    );
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch();
let checked = 0;
let differences = 0;
try {
  for (const width of WIDTHS) {
    for (const path of PAGES) {
      const a = await imageSizes(browser, before, path, width);
      const b = await imageSizes(browser, after, path, width);
      checked += a.length;
      if (a.length !== b.length) {
        console.log(`${width}px ${path}: ${a.length} images before, ${b.length} after`);
        differences++;
        continue;
      }
      a.forEach((x, i) => {
        if (x !== b[i]) {
          console.log(`${width}px ${path}: before ${x}, after ${b[i]}`);
          differences++;
        }
      });
    }
  }
} finally {
  await browser.close();
}
console.log(`checked ${checked} images, ${differences} differences`);
process.exit(differences ? 1 : 0);
