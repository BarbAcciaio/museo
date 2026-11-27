import { defineConfig, devices } from '@playwright/test'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

// Tests the real compiled React UI with scenario-controlled API responses.
// No HTTP server or database is needed; build the frontend first.
process.env.ADMIN_STATIC_DIST ||= fileURLToPath(new URL('./dist', import.meta.url))
export default defineConfig({
  testDir: './e2e',
  testMatch: /(?:admin-usability|admin-navigation|admin|page-catalog|editorial|media|navigation|cms-public|completion)\.spec\.js/,
  grepInvert: /gallery filters customer|published legal text/,
  outputDir: './test-results-admin',
  workers: 2,
  timeout: 30000,
  reporter: 'list',
  use: { baseURL: 'http://localhost:5173', channel: 'chrome', trace: 'retain-on-failure' },
  projects: [
    { name: 'Chrome', use: { ...devices['Desktop Chrome'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
  ],
})
