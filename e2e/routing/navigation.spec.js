// ROUTING: links and buttons take you to the right page.
import { test, expect } from '@playwright/test'

const GOOD_PASSWORD = 'Skate2026!go'
const chip = (page, name) => page.getByRole('button', { name: new RegExp(`^${name}:`) })

test.describe('Site navigation', () => {
  test('the logo goes home', async ({ page }) => {
    await page.goto('/tricks')
    await page.getByRole('link', { name: 'SLAM.COM home' }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('the menu opens the trick library', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /menu/i }).click()
    await page.getByRole('link', { name: 'TRICK LIBRARY' }).click()
    await expect(page).toHaveURL(/\/tricks$/)
  })

  test('the menu opens the account page', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /menu/i }).click()
    await page.getByRole('link', { name: 'ACCOUNT' }).click()
    await expect(page).toHaveURL(/\/account$/)
  })
})

test.describe('Sign up and setup', () => {
  test('a valid sign up goes to step 1, with the username carried over', async ({ page }) => {
    await page.goto('/account')
    await page.getByLabel('Username').fill('Ayo Skates')
    await page.getByLabel('Email', { exact: true }).fill('ayo@example.com')
    await page.locator('input[autocomplete="new-password"]').first().fill(GOOD_PASSWORD)
    await page.locator('input[autocomplete="new-password"]').nth(1).fill(GOOD_PASSWORD)
    await page.getByRole('button', { name: 'Create Account' }).click()

    await expect(page).toHaveURL(/\/account\/setup$/)
    await expect(page.getByLabel('Handle')).toHaveAttribute('placeholder', '@ayoskates')
  })

  test('an invalid sign up stays on the page', async ({ page }) => {
    await page.goto('/account')
    await page.getByRole('button', { name: 'Create Account' }).click()
    await expect(page).toHaveURL(/\/account$/)
  })

  test('step 1 → step 2 shows the tricks for the level picked', async ({ page }) => {
    await page.goto('/account/setup')
    await page.getByText('Intermediate', { exact: true }).click()
    await page.getByRole('button', { name: 'Continue' }).click()

    await expect(page).toHaveURL(/\/account\/setup\/second$/)
    await expect(chip(page, 'Kickflip')).toBeVisible()
    await expect(chip(page, 'Ollie')).toHaveCount(0)
  })

  test('step 2 keeps your picks when you come back to it', async ({ page }) => {
    await page.goto('/account/setup/second')
    await chip(page, 'Ollie').click()
    await page.getByRole('button', { name: /continue/i }).click()
    await expect(page).toHaveURL(/\/done$/)

    await page.goto('/account/setup/second')
    await expect(page.getByRole('button', { name: "Ollie: I've got it" })).toBeVisible()
  })

  test('Back buttons go one step back', async ({ page }) => {
    await page.goto('/account/setup/second')
    await page.getByRole('link', { name: 'Back' }).click()
    await expect(page).toHaveURL(/\/account\/setup$/)
    await page.getByRole('link', { name: 'Back' }).click()
    await expect(page).toHaveURL(/\/account$/)
    await page.getByRole('link', { name: 'Back' }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('step 3 leads to the trick library', async ({ page }) => {
    await page.goto('/account/setup/done')
    await page.getByRole('link', { name: /explore tricks/i }).click()
    await expect(page).toHaveURL(/\/tricks$/)
  })

  test('the whole flow, from sign up to welcome', async ({ page }) => {
    await page.goto('/account')
    await page.getByLabel('Username').fill('ayo')
    await page.getByLabel('Email', { exact: true }).fill('ayo@example.com')
    await page.locator('input[autocomplete="new-password"]').first().fill(GOOD_PASSWORD)
    await page.locator('input[autocomplete="new-password"]').nth(1).fill(GOOD_PASSWORD)
    await page.getByRole('button', { name: 'Create Account' }).click()

    await expect(page).toHaveURL(/\/account\/setup$/)
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page).toHaveURL(/\/account\/setup\/second$/)
    await chip(page, 'Ollie').click()
    await page.getByRole('button', { name: /continue/i }).click()
    await expect(page).toHaveURL(/\/account\/setup\/done$/)
  })
})

test.describe('Trick library', () => {
  test('each catalogue panel opens its category', async ({ page }) => {
    await page.goto('/tricks')
    const hrefs = await page.locator('.catalogue-panel').evaluateAll((links) => links.map((a) => a.getAttribute('href')))
    expect(hrefs).toEqual(['/tricks/all', '/tricks/foundation', '/tricks/ramp', '/tricks/ledges', '/tricks/street', '/tricks/freestyle'])

    await page.locator('.catalogue-panel[href="/tricks/foundation"]').click()
    await expect(page).toHaveURL(/\/tricks\/foundation$/)
  })

  test('a trick card opens the trick page', async ({ page }) => {
    await page.goto('/tricks/ramp')
    await page.locator('.tb-card', { hasText: 'Kickturn' }).click()
    await expect(page).toHaveURL(/\/tricks\/ramp\/kickturn$/)
  })

  test('Next trick goes to the following trick, and wraps round', async ({ page }) => {
    await page.goto('/tricks/foundation/ollie')
    // Found by name: during the page transition the old page's link is briefly on screen too
    await page.getByRole('link', { name: /next trick no comply/i }).click()
    await expect(page).toHaveURL(/\/tricks\/foundation\/no-comply$/)
    await page.getByRole('link', { name: /next trick ollie/i }).click()
    await expect(page).toHaveURL(/\/tricks\/foundation\/ollie$/)
  })

  test('section tabs jump down the trick page', async ({ page }) => {
    await page.goto('/tricks/foundation/ollie')
    await page.getByRole('navigation', { name: 'On this page' }).getByRole('link', { name: 'Mistakes' }).click()
    await expect(page).toHaveURL(/#mistakes$/)
    await expect(page.getByRole('heading', { name: /common mistakes/i })).toBeInViewport()
  })

  test('video cards open YouTube in a new tab', async ({ page }) => {
    await page.goto('/tricks/foundation/ollie')
    const video = page.locator('.tp-video').first()
    await expect(video).toHaveAttribute('href', /^https:\/\/www\.youtube\.com\//)
    await expect(video).toHaveAttribute('target', '_blank')
  })

  test('sign-in links on the trick page go to the account page', async ({ page }) => {
    await page.goto('/tricks/foundation/ollie')
    await page.getByRole('link', { name: /sign in to rate/i }).click()
    await expect(page).toHaveURL(/\/account$/)
  })
})
