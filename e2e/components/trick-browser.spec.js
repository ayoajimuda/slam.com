// COMPONENT: TrickBrowser (app/tricks/_components/TrickBrowser.jsx) — search, filters, sort, layout and the
// trick cards on every category page. Tested on /tricks/ramp (Kickturn, Rock to Fakie, Backside Air).
import { test, expect } from '@playwright/test'

test.describe('TrickBrowser', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tricks/ramp')
  })

  test('shows a card per trick, with its name and level', async ({ page }) => {
    await expect(page.locator('.tb-card')).toHaveCount(3)
    await expect(page.locator('.tb-count')).toHaveText('3 tricks')
    await expect(page.locator('.tb-card', { hasText: 'Kickturn' })).toContainText('Beginner')
  })

  test('search filters the cards', async ({ page }) => {
    await page.getByPlaceholder(/search/i).fill('kick')
    await expect(page.locator('.tb-card')).toHaveCount(1)
    await expect(page.locator('.tb-card')).toContainText('Kickturn')
  })

  test('pressing "/" jumps to the search box', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard shortcut')
    await page.locator('body').click()
    await page.keyboard.press('/')
    await expect(page.getByPlaceholder(/search/i)).toBeFocused()
  })

  test('difficulty filter shows matching tricks and counts', async ({ page }) => {
    const difficulty = page.getByLabel('Difficulty')
    await expect(difficulty.locator('option', { hasText: 'Beginner (1)' })).toHaveCount(1)

    await difficulty.selectOption('Advanced')
    await expect(page.locator('.tb-card')).toHaveCount(1)
    await expect(page.locator('.tb-card')).toContainText('Backside Air')
  })

  test('no matches shows a message, and Clear all filters resets everything', async ({ page }) => {
    await page.getByPlaceholder(/search/i).fill('zzz')
    await expect(page.getByText('No tricks match these filters.')).toBeVisible()

    await page.getByRole('button', { name: /clear all filters/i }).first().click()
    await expect(page.getByPlaceholder(/search/i)).toHaveValue('')
    await expect(page.locator('.tb-card')).toHaveCount(3)
    await expect(page.getByRole('button', { name: /clear all filters/i })).toHaveCount(0)
  })

  test('sort changes the order', async ({ page }) => {
    const names = page.locator('.tb-card-name')
    await page.getByLabel('Sort').selectOption('hardest')
    await expect(names.first()).toHaveText(/backside air/i)
    await page.getByLabel('Sort').selectOption('easiest')
    await expect(names.first()).toHaveText(/kickturn/i)
  })

  test('List layout shows rows instead of cards', async ({ page }) => {
    await page.getByRole('button', { name: 'List' }).click()
    await expect(page.getByRole('button', { name: 'List' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.tb-card')).toHaveCount(0)
    await expect(page.locator('.tb-row')).toHaveCount(3)
  })
})
