import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:8888",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "netlify dev --offline --no-open --port 8888",
    url: "http://127.0.0.1:8888",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
