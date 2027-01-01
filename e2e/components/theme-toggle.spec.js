// COMPONENT: Theme toggle (components/shared/ThemeToggle.jsx + lib/themeScript.js) — light/dark switch.
import { test, expect } from '@playwright/test'

test.describe('Theme toggle', () => {
  test('switches between light and dark, and remembers the choice', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')
    const html = page.locator('html')
    await expect(html).not.toHaveClass(/\bdark\b/)

    await page.locator('.theme-toggle').click()
    await expect(html).toHaveClass(/\bdark\b/)

    // Still dark after a reload, and on another page
    await page.reload()
    await expect(html).toHaveClass(/\bdark\b/)
    await page.goto('/tricks')
    await expect(html).toHaveClass(/\bdark\b/)

    await page.locator('.theme-toggle').click()
    await expect(html).not.toHaveClass(/\bdark\b/)
  })

  test('follows the device setting until someone picks a theme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/')
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  })

  test('its label says what a click will do', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Switch to dark mode' })).toBeVisible()
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
  })
})
