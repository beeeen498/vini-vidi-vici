import { defineConfig } from "vitest/config";

// Unit tests: plain logic in lib/, next to the code (*.test.ts).
// Browser tests (Playwright) live in tests/ and run with `npx playwright test`.
export default defineConfig({
  test: {
    include: ["lib/**/*.test.ts"],
    environment: "node",
  },
});
