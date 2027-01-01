// ROUTING: addresses that don't exist show the 404 page.
import { test, expect } from '@playwright/test'

const MISSING = [
  '/not-a-page',
  '/tricks/not-a-style',
  '/tricks/foundation/not-a-trick',
  // A real trick, but in the wrong style
  '/tricks/street/ollie',
]

for (const path of MISSING) {
  test(`${path} shows the 404 page`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByText(/could not be found/i)).toBeVisible()
  })
}
