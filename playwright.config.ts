import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;
export const STORAGE_STATE = ".auth/standard-user.json";

/**
 * One config, four projects:
 *  - setup: logs in once and saves the session (storageState) for the UI projects.
 *  - chromium-desktop / mobile-chrome: the same UI specs on two viewports.
 *  - api: browserless API tests against a separate service.
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: isCI
    ? [["blob"], ["github"], ["junit", { outputFile: "test-results/junit.xml" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "https://www.saucedemo.com",
    testIdAttribute: "data-test",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    { name: "setup", testMatch: /.*\.setup\.ts/ },
    {
      name: "chromium-desktop",
      testMatch: /tests\/(ui|a11y)\/.*\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], storageState: STORAGE_STATE },
      dependencies: ["setup"],
    },
    {
      name: "mobile-chrome",
      testMatch: /tests\/ui\/.*\.spec\.ts/,
      use: { ...devices["Pixel 7"], storageState: STORAGE_STATE },
      dependencies: ["setup"],
    },
    {
      name: "api",
      testMatch: /tests\/api\/.*\.spec\.ts/,
      use: { baseURL: "https://restful-booker.herokuapp.com", extraHTTPHeaders: { Accept: "application/json" } },
    },
  ],
});
