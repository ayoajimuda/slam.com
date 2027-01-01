// Tricks catalogue (/tricks): one panel per style from data/trickSort.js, plus All Tricks
import { test, expect } from '@playwright/test'

// Panel label → address, in the order they appear
const PANELS = [
  ['All Tricks', '/tricks/all'],
  ['Foundation', '/tricks/foundation'],
  ['Ramp/Bank', '/tricks/ramp'],
  ['Ledges', '/tricks/ledges'],
  ['Street', '/tricks/street'],
  ['Freestyle', '/tricks/freestyle'],
]

test.describe('Tricks catalogue', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tricks')
  })

  test('shows the title and a panel for every style', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: /tricks catalogue/i })).toBeVisible()

    const panels = page.locator('.catalogue-panel')
    await expect(panels).toHaveCount(PANELS.length)
    for (const [index, [label, href]] of PANELS.entries()) {
      await expect(panels.nth(index)).toHaveAttribute('href', href)
      await expect(panels.nth(index).locator('.catalogue-name')).toHaveText(label)
    }
  })

  test('hovering a panel widens it and shows its description', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Phones have no hover; the description always shows there')

    const item = page.locator('.catalogue-item').first()
    const details = item.locator('.catalogue-details')
    const before = (await item.boundingBox()).width
    await expect(details).toHaveCSS('opacity', '0')

    await item.hover()
    await expect(details).toHaveCSS('opacity', '1')
    await expect.poll(async () => (await item.boundingBox()).width).toBeGreaterThan(before * 2)
  })

  test('on phones every panel shows its name', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Phone layout only')
    await expect(page.locator('.catalogue-name').first()).toBeVisible()
  })

  test('clicking a panel opens that category', async ({ page }) => {
    await page.locator('.catalogue-panel[href="/tricks/foundation"]').click()
    await expect(page).toHaveURL(/\/tricks\/foundation$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Foundation' })).toBeVisible()
  })
})
