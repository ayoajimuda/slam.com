// Trick category pages (/tricks/[category]): search, filters, sort, layout and the trick cards.
// Uses the tricks in data/trickLibrary, so update the names here if those lists change.
import { test, expect } from '@playwright/test'

test.describe('Category page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tricks/ramp')
  })

  test('shows the style name and its tricks', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: 'Ramp' })).toBeVisible()
    await expect(page.locator('.tb-card')).toHaveCount(3)
    await expect(page.locator('.tb-count')).toHaveText('3 tricks')
  })

  test('each card shows the trick name and level, and links to its page', async ({ page }) => {
    const card = page.locator('.tb-card', { hasText: 'Kickturn' })
    await expect(card).toContainText('Beginner')
    await expect(card).toHaveAttribute('href', '/tricks/ramp/kickturn')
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

  test('clicking a card opens the trick page', async ({ page }) => {
    await page.locator('.tb-card', { hasText: 'Kickturn' }).click()
    await expect(page).toHaveURL(/\/tricks\/ramp\/kickturn$/)
    await expect(page.getByRole('heading', { level: 1, name: /kickturn/i })).toBeVisible()
  })
})

test('All Tricks lists tricks from every style', async ({ page }) => {
  await page.goto('/tricks/all')
  await expect(page.getByRole('heading', { level: 1, name: 'All Tricks' })).toBeVisible()
  await expect(page.locator('.tb-card', { hasText: 'Ollie' })).toHaveCount(1)
  await expect(page.locator('.tb-card', { hasText: 'Kickturn' })).toHaveCount(1)
  await expect(page.locator('.tb-card', { hasText: 'Casper Flip' })).toHaveCount(1)
})

test('a style with no tricks yet says so', async ({ page }) => {
  await page.goto('/tricks/street')
  await expect(page.getByText('Tricks for this style are on the way.')).toBeVisible()
})

test('an unknown category shows the 404 page', async ({ page }) => {
  await page.goto('/tricks/not-a-style')
  await expect(page.getByText(/could not be found/i)).toBeVisible()
})
