// Account setup steps: /account/setup (step 1), /account/setup/second (step 2), /account/setup/done (step 3)
import { test, expect } from '@playwright/test'

// The trick chips' names end with their state, e.g. "Ollie: I've got it"
const chip = (page, name) => page.getByRole('button', { name: new RegExp(`^${name}:`) })

test.describe('Setup step 1', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/account/setup')
  })

  test('starts with Just me and Beginner selected', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: /set your starting point/i })).toBeVisible()
    await expect(page.getByRole('radio', { name: /just me/i })).toBeChecked()
    await expect(page.getByRole('radio', { name: /^beginner/i })).toBeChecked()
  })

  test('lets you pick one option per question', async ({ page }) => {
    await page.getByText('For a kid').click()
    await expect(page.getByRole('radio', { name: /for a kid/i })).toBeChecked()
    await expect(page.getByRole('radio', { name: /just me/i })).not.toBeChecked()

    await page.getByText('Intermediate', { exact: true }).click()
    await expect(page.getByRole('radio', { name: /^intermediate/i })).toBeChecked()
    await expect(page.getByRole('radio', { name: /^beginner/i })).not.toBeChecked()
  })

  test('Back goes to the sign up page', async ({ page }) => {
    await page.getByRole('link', { name: 'Back' }).click()
    await expect(page).toHaveURL(/\/account$/)
  })
})

test.describe('Setup step 2', () => {
  test('shows the tricks for the level picked in step 1', async ({ page }) => {
    await page.goto('/account/setup')
    await page.getByText('Intermediate', { exact: true }).click()
    await page.getByRole('button', { name: 'Continue' }).click()

    await expect(page).toHaveURL(/\/account\/setup\/second$/)
    await expect(chip(page, 'Kickflip')).toBeVisible()
    await expect(chip(page, 'Ollie')).toHaveCount(0)
  })

  test('each tap cycles a trick: landed → learning → cleared', async ({ page }) => {
    await page.goto('/account/setup/second')
    const counts = page.locator('.xp-counts')
    await expect(counts).toHaveText('0 landed · 0 learning')

    await chip(page, 'Ollie').click()
    await expect(page.getByRole('button', { name: "Ollie: I've got it" })).toBeVisible()
    await expect(counts).toHaveText('1 landed · 0 learning')

    await chip(page, 'Ollie').click()
    await expect(page.getByRole('button', { name: 'Ollie: Still learning' })).toBeVisible()
    await expect(counts).toHaveText('0 landed · 1 learning')

    await chip(page, 'Ollie').click()
    await expect(page.getByRole('button', { name: 'Ollie: not set' })).toBeVisible()
    await expect(counts).toHaveText('0 landed · 0 learning')
  })

  test('Show more reveals the hidden tricks', async ({ page }) => {
    await page.goto('/account/setup/second')
    const chips = page.locator('.trick-chip')
    await expect(chips).toHaveCount(12)
    await page.getByRole('button', { name: /show \d+ more tricks/i }).click()
    await expect(chips).toHaveCount(15)
    await expect(page.getByRole('button', { name: /show fewer tricks/i })).toBeVisible()
  })

  test('remembers your picks after going back a step', async ({ page }) => {
    await page.goto('/account/setup/second')
    await chip(page, 'Ollie').click()
    await page.getByRole('button', { name: /continue/i }).click()
    await expect(page).toHaveURL(/\/done$/)

    await page.goto('/account/setup/second')
    await expect(page.getByRole('button', { name: "Ollie: I've got it" })).toBeVisible()
  })
})

test.describe('Setup step 3', () => {
  test('welcomes you and links to the tricks catalogue', async ({ page }) => {
    await page.goto('/account/setup/done')
    await expect(page.getByRole('heading', { level: 1, name: /welcome to slam/i })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Back' })).toHaveCount(0)

    await page.getByRole('link', { name: /explore tricks/i }).click()
    await expect(page).toHaveURL(/\/tricks$/)
  })
})

test('the whole sign up and setup flow', async ({ page }) => {
  await page.goto('/account')
  await page.getByLabel('Username').fill('ayo')
  await page.getByLabel('Email', { exact: true }).fill('ayo@example.com')
  await page.locator('input[autocomplete="new-password"]').first().fill('Skate2026!go')
  await page.locator('input[autocomplete="new-password"]').nth(1).fill('Skate2026!go')
  await page.getByRole('button', { name: 'Create Account' }).click()

  await expect(page).toHaveURL(/\/account\/setup$/)
  await page.getByRole('button', { name: 'Continue' }).click()

  await expect(page).toHaveURL(/\/account\/setup\/second$/)
  await chip(page, 'Ollie').click()
  await page.getByRole('button', { name: /continue/i }).click()

  await expect(page).toHaveURL(/\/account\/setup\/done$/)
  await expect(page.getByRole('heading', { level: 1, name: /welcome to slam/i })).toBeVisible()
})
