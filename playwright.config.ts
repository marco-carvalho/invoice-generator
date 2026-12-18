import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:4174/invoice-generator/";

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run preview -- --port 4174 --strictPort",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
