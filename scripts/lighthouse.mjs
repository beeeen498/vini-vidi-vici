// Measures Lighthouse performance for the main pages, phone and desktop.
// Usage: start a production build (`npm run build && npm start`), then
//   node scripts/lighthouse.mjs [baseUrl]    (default http://localhost:3000)
// Each page is measured 3 times and the median run is reported, because
// single Lighthouse runs vary by a few points. Exits non-zero on any failure.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const LIGHTHOUSE = "lighthouse@13.8.0"; // pinned, so before/after use the same version
const RUNS = 3;
const RUN_TIME_LIMIT_MS = 3 * 60 * 1000; // a stuck run stops with an error instead of hanging
const base = process.argv[2] ?? "http://localhost:3000";
const pages = ["/", "/menu"];
const formFactors = { phone: [], desktop: ["--preset=desktop"] };

const dir = mkdtempSync(join(tmpdir(), "lighthouse-"));
const rows = [];

try {
  for (const path of pages) {
    for (const [name, flags] of Object.entries(formFactors)) {
      const runs = [];
      for (let i = 0; i < RUNS; i++) {
        const out = join(dir, `report-${i}.json`);
        execFileSync(
          "npx",
          [
            "-y",
            LIGHTHOUSE,
            base + path,
            ...flags,
            "--only-categories=performance",
            "--output=json",
            `--output-path=${out}`,
            "--chrome-flags=--headless=new",
            "--quiet",
          ],
          { timeout: RUN_TIME_LIMIT_MS, stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, CHROME_PATH: chromium.executablePath() } },
        );
        const report = JSON.parse(readFileSync(out, "utf8"));
        if (report.runtimeError) throw new Error(`${path} ${name}: ${report.runtimeError.message}`);
        runs.push({
          score: Math.round(report.categories.performance.score * 100),
          lcp: report.audits["largest-contentful-paint"].numericValue / 1000,
          mb: report.audits["total-byte-weight"].numericValue / 1e6,
        });
      }
      runs.sort((a, b) => a.score - b.score);
      const median = runs[Math.floor(RUNS / 2)];
      rows.push({
        page: path,
        size: name,
        score: median.score,
        "LCP (s)": median.lcp.toFixed(1),
        "download (MB)": median.mb.toFixed(1),
        "all scores": runs.map((r) => r.score).join(", "),
      });
    }
  }
  console.table(rows);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
