import { defineConfig, devices } from "@playwright/test";

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
// visitor flows that also run on phone-size, touch browsers
const PHONE_FLOWS = [
  "contact-form.spec.ts",
  "forms-a11y.spec.ts",
  "early-submit.spec.ts",
  "reservation.spec.ts",
  "mobile-menu.spec.ts",
  "menu-categories.spec.ts",
  "menu-layout.spec.ts",
  "images-and-back-to-top.spec.ts",
  "images-load.spec.ts",
  "navigation.spec.ts",
  "hero-title.spec.ts",
  "hero-poster.spec.ts",
  "footer.spec.ts",
  "socials.spec.ts",
];

export default defineConfig({
  testDir: "./tests",
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: "html",
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: "http://localhost:3000",

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },

    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },

    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },

    /* Phones (touch, small screen): the visitor flows. Tests about the
       desktop layout, or that set their own screen size, stay desktop-only. */
    {
      name: "phone-chrome",
      use: { ...devices["Pixel 7"] },
      testMatch: PHONE_FLOWS,
    },
    {
      name: "phone-safari",
      use: { ...devices["iPhone 13"] },
      testMatch: PHONE_FLOWS,
    },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  webServer: {
    command: "npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
