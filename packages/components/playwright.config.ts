import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './visual-tests',
  outputDir: './test-results',
  snapshotDir: './visual-tests/__snapshots__',
  snapshotPathTemplate: '{snapshotDir}/{testFilePath}/{arg}{ext}',

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  reporter: [['html', { outputFolder: 'playwright-report' }]],

  expect: {
    toHaveScreenshot: {
      // Allow small anti-aliasing differences across platforms
      maxDiffPixelRatio: 0.01,
      threshold: 0.2,
      animations: 'disabled',
    },
  },

  use: {
    // Disable animations for consistent screenshots
    actionTimeout: 5000,
    baseURL: 'http://localhost:5173',
  },

  projects: [
    {
      name: 'chromium-light',
      use: {
        ...devices['Desktop Chrome'],
        colorScheme: 'light',
      },
    },
    {
      name: 'chromium-dark',
      use: {
        ...devices['Desktop Chrome'],
        colorScheme: 'dark',
      },
    },
    {
      name: 'firefox-light',
      use: {
        ...devices['Desktop Firefox'],
        colorScheme: 'light',
      },
    },
    {
      name: 'webkit-light',
      use: {
        ...devices['Desktop Safari'],
        colorScheme: 'light',
      },
    },
  ],

  webServer: {
    command: 'npx vite --port 5173',
    port: 5173,
    cwd: __dirname,
    reuseExistingServer: !process.env.CI,
  },
})
