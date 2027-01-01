// @ts-check
import { defineConfig, devices } from '@playwright/test'

// Where the site runs during the tests. Set PLAYWRIGHT_BASE_URL to test a site that's already
// running somewhere else (e.g. a Vercel preview) instead of starting one.
const PORT = process.env.PORT || 3000
const baseURL = process.env.PLAYWRIGHT_BASE_URL || `http://localhost:${PORT}`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'html',

  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  // Desktop and phone. Add Firefox / Safari here if you want them too (each one runs every test again).
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],

  // Starts the Django API and the site before the tests (production build on CI, dev server
  // locally). If either is already running on your PC, Playwright uses that one instead.
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
<<<<<<< HEAD
    : [
=======
    :[
>>>>>>> 16d2e5012e8c7e7333beb21b2c29274cebcb620c
        {
          command: 'python manage.py migrate && python manage.py runserver 8000',
          cwd: 'backend',
          url: 'http://127.0.0.1:8000/api/health',
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
        {
          command: process.env.CI ? 'npm run build && npm run start' : 'npm run dev',
          url: baseURL,
          reuseExistingServer: !process.env.CI,
          timeout: 180_000,
        },
      ],
<<<<<<< HEAD
})
=======
  })
>>>>>>> 16d2e5012e8c7e7333beb21b2c29274cebcb620c
