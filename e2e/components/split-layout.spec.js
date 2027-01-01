// COMPONENT: SplitLayout (app/account/_components/SplitLayout.jsx) — the photo + content layout
// shared by the sign up page and the three setup steps.
import { test, expect } from '@playwright/test'

test.describe('SplitLayout', () => {
  test('shows a side photo on wide screens and hides it on phones', async ({ page, isMobile }) => {
    await page.goto('/account')
    if (isMobile) {
      await expect(page.locator('.split-photo-panel')).toBeHidden()
    } else {
      await expect(page.locator('.split-photo')).toBeVisible()
    }
  })

  test('picks a different photo on the next page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The photo is hidden on phones')
    await page.goto('/account')
    const first = await page.locator('.split-photo').getAttribute('src')
    await page.goto('/account/setup')
    await expect(page.locator('.split-photo')).not.toHaveAttribute('src', first)
  })

  test('shows a Back button only when the page gives it somewhere to go', async ({ page }) => {
    await page.goto('/account/setup')
    await expect(page.getByRole('link', { name: 'Back' })).toBeVisible()
    await page.goto('/account/setup/done')
    await expect(page.getByRole('link', { name: 'Back' })).toHaveCount(0)
  })
})
