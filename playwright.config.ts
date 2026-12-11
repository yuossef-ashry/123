import { defineConfig } from "@playwright/test";

const baseURL = process.env.PHAROS_TEST_URL ?? "http://127.0.0.1:3437";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 4,
  timeout: 120_000,
  reporter: [["list"], ["json", { outputFile: "test-results/report.json" }]],
  use: {
    baseURL,
    channel: process.env.PHAROS_BROWSER_CHANNEL ?? "chrome",
    launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] },
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: process.env.PHAROS_TEST_URL ? undefined : {
    command: "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3437",
    url: `${baseURL}/en`,
    timeout: 90_000,
    env: { NEXT_TELEMETRY_DISABLED: "1" },
  },
});
