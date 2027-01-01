// COMPONENT: Menu (components/shared/Menu.jsx) — the full-screen menu opened from the header.
// Where its links lead is tested in routing/.
import { test, expect } from '@playwright/test'

const LINKS = ['TRICK LIBRARY', 'MY PROGRESS', 'SKATE MAP', 'CUSTOMIZE', 'BLOG/GUIDES', 'COMMUNITY', 'ACCOUNT']

test.describe('Menu', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('opens and closes with its buttons', async ({ page }) => {
    const menuButton = page.getByRole('button', { name: /menu/i })
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false')

    await menuButton.click()
    const dialog = page.getByRole('dialog', { name: 'Main navigation' })
    await expect(dialog).toBeVisible()

    await page.getByRole('button', { name: 'Close menu' }).click()
    await expect(dialog).toBeHidden()
  })

  test('closes with the Escape key', async ({ page }) => {
    await page.getByRole('button', { name: /menu/i }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  test('lists every section of the site', async ({ page }) => {
    await page.getByRole('button', { name: /menu/i }).click()
    const dialog = page.getByRole('dialog', { name: 'Main navigation' })
    for (const name of LINKS) {
      await expect(dialog.getByRole('link', { name })).toBeVisible()
    }
  })
})
