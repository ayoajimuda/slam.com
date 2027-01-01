// COMPONENT: Header (components/layout/Header.jsx) — logo + menu at the top of every page except /account.
import { test, expect } from '@playwright/test'

test.describe('Header', () => {
  for (const path of ['/', '/tricks', '/tricks/foundation', '/tricks/foundation/ollie']) {
    test(`shows the logo and menu on ${path}`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('link', { name: 'SLAM.COM home' })).toBeVisible()
      await expect(page.getByRole('button', { name: /menu/i })).toBeVisible()
    })
  }

  for (const path of ['/account', '/account/setup', '/account/setup/second', '/account/setup/done']) {
    test(`is hidden on ${path}`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('link', { name: 'SLAM.COM home' })).toHaveCount(0)
    })
  }
})
