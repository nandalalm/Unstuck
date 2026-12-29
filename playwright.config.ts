import { defineConfig, devices } from "@playwright/test";

const port = 3100;

/* Runs against a production build, so run `npm run build` first. Uses the Chrome already installed. */
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 6,
  reporter: "list",
  use: { baseURL: `http://localhost:${port}`, channel: "chrome" },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        channel: "chrome",
        viewport: { width: 1440, height: 900 },
        // Real scroll bars, so a page that shifts sideways is noticed.
        launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] },
      },
    },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome", viewport: { width: 360, height: 740 } } },
  ],
  webServer: { command: `npm run start -- -p ${port}`, port, reuseExistingServer: false },
});
