// Makes the website's images from the full-size originals.
//   originals: source-images/   (kept in git, not deployed: see .vercelignore)
//   output:    public/images/   (same folders and file names)
// Each image is resized to 2x the largest size it is shown at (sharp on
// high-density screens), so the host doesn't have to resize on every request.
// Usage: node scripts/resize-images.mjs   — exits non-zero if anything fails,
// an output is over MAX_BYTES, or public/images has an image with no original
// (it lists them; delete them by hand if they are no longer used).
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import sharp from "sharp";

const SOURCE = "source-images";
const OUTPUT = "public/images";
const MAX_BYTES = 400 * 1024;
// images in public/images that are made some other way, not from an original
const NOT_FROM_SOURCE = new Set([
  "Hero/poster.jpg", // first video frame (ffmpeg, see DEVLOG)
  "Hero/noise.png", // small texture, already web-sized
  "Menu/royal-decoration.png", // small ornament, already web-sized
]);

// first match wins; sizes are 2x the largest on-screen box (measured at
// 1920px, 1440px and 390px wide). "outside" fills the box like CSS
// object-fit: cover; "inside" fits within it like object-fit: contain.
const rules = [
  { match: /^Menu\//, width: 580, height: 400, fit: "outside" }, // dish cards 290x200
  { match: /^AboutUs\//, width: 1448, height: 790, fit: "outside" }, // gallery 724x395
  { match: /^Contact\//, width: 256, height: 280, fit: "inside" }, // leaves 128px wide
  { match: /^logo\.png$/, width: 400, height: 200, fit: "inside" }, // logo, up to 120x50 box
];

function filesIn(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return filesIn(path);
    return /\.(jpe?g|png)$/i.test(name) ? [path] : [];
  });
}

const rows = [];
const problems = [];

for (const file of filesIn(SOURCE)) {
  const rel = relative(SOURCE, file);
  const rule = rules.find((r) => r.match.test(rel));
  if (!rule) {
    problems.push(`${rel}: no size rule`);
    continue;
  }

  const out = join(OUTPUT, rel);
  mkdirSync(dirname(out), { recursive: true });

  // rotate() turns photos upright using the camera's orientation tag
  let image = sharp(file)
    .rotate()
    .resize({ width: rule.width, height: rule.height, fit: rule.fit, withoutEnlargement: true });
  image = /\.png$/i.test(rel)
    ? image.png({ compressionLevel: 9, palette: true, quality: 90 })
    : image.jpeg({ quality: 78, mozjpeg: true });

  const info = await image.toFile(out);
  const before = statSync(file).size;
  rows.push({
    image: rel,
    "before (KB)": Math.round(before / 1024),
    "after (KB)": Math.round(info.size / 1024),
    size: `${info.width}x${info.height}`,
  });
  if (info.size > MAX_BYTES) problems.push(`${rel}: ${Math.round(info.size / 1024)} KB is over the limit`);
}

for (const file of filesIn(OUTPUT)) {
  const rel = relative(OUTPUT, file);
  if (!NOT_FROM_SOURCE.has(rel) && !existsSync(join(SOURCE, rel))) {
    problems.push(`${rel}: in ${OUTPUT} but has no original in ${SOURCE}`);
  }
}

console.table(rows);
const total = (key) => rows.reduce((sum, r) => sum + r[key], 0) / 1024;
console.log(`total: ${total("before (KB)").toFixed(1)} MB -> ${total("after (KB)").toFixed(1)} MB`);

if (problems.length) {
  console.error("Problems:\n" + problems.join("\n"));
  process.exit(1);
}
