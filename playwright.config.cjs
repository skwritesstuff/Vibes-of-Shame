const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests/browser',
  timeout: 30000,
  retries: 0,
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL: process.env.CHECK_URL || 'http://127.0.0.1:8765/renamed-project/',
    headless: true,
    viewport: { width: 1440, height: 1000 },
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {},
    trace: 'retain-on-failure'
  },
  webServer: process.env.CHECK_URL ? undefined : { command: 'node scripts/serve.cjs', url: 'http://127.0.0.1:8765/renamed-project/', reuseExistingServer: false }
});
