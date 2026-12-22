import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.test.ts",
  timeout: 120000,
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], headless: true },
    },
  ],
  use: {
    baseURL: "http://localhost:4321",
  },
  webServer: [
    {
      command: "pnpm run build && pnpm run preview --ignore-lock",
      cwd: "../../docs",
      reuseExistingServer: !process.env["CI"],
      url: "http://localhost:4321",
      timeout: 100000,
    },
  ],
});
