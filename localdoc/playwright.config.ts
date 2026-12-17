import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  expect: { timeout: 30_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['json', { outputFile: 'test-results/e2e.json' }]],
  use: { baseURL: 'http://localhost:4321', trace: 'retain-on-failure', acceptDownloads: true },
  // Tests run against the production build: `npm run build` first.
  webServer: { command: 'npm run preview', url: 'http://localhost:4321/en/', reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 5'] }, grep: /merge|jpg to pdf/i },
  ],
});
