// Sign up / sign in page (/account). There is no real authentication yet, so these tests check the
// form itself: validation, the password checklist, switching modes and moving on to setup.
import { test, expect } from '@playwright/test'

// A password that passes every rule in data/passwordRequirements.js
const GOOD_PASSWORD = 'Skate2026!go'

test.describe('Account page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/account')
  })

  test('opens on Sign Up, without the site header', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: /create your account/i })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Sign Up' })).toHaveAttribute('aria-pressed', 'true')
    // The logo/menu header is hidden on account pages
    await expect(page.getByRole('link', { name: 'SLAM.COM home' })).toHaveCount(0)
    // The side photo is shown on wide screens
    if (!test.info().project.name.includes('mobile')) {
      await expect(page.locator('.split-photo')).toBeVisible()
    }
  })

  test('Back goes to the home page', async ({ page }) => {
    await page.getByRole('link', { name: 'Back' }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('shows an error for every empty field', async ({ page }) => {
    await page.getByRole('button', { name: 'Create Account' }).click()
    await expect(page.getByText('Enter a username')).toBeVisible()
    await expect(page.getByText('Enter a valid email address')).toBeVisible()
    await expect(page.getByText('Password does not meet the requirements')).toBeVisible()
    await expect(page).toHaveURL(/\/account$/)
  })

  test('clears a field error as soon as you type', async ({ page }) => {
    await page.getByRole('button', { name: 'Create Account' }).click()
    await expect(page.getByText('Enter a username')).toBeVisible()
    await page.getByLabel('Username').fill('ayo')
    await expect(page.getByText('Enter a username')).toBeHidden()
  })

  test('ticks off each password rule as it is met', async ({ page }) => {
    const rules = page.getByRole('list', { name: 'Password requirements' }).getByRole('listitem')
    await expect(rules).toHaveCount(5)
    await expect(page.locator('.account-password-rule.is-met')).toHaveCount(0)

    const password = page.locator('input[autocomplete="new-password"]').first()
    await password.fill('abc')
    await expect(rules.filter({ hasText: 'A lowercase letter' })).toHaveClass(/is-met/)
    await expect(rules.filter({ hasText: 'At least 10 characters' })).not.toHaveClass(/is-met/)

    await password.fill(GOOD_PASSWORD)
    await expect(page.locator('.account-password-rule.is-met')).toHaveCount(5)
  })

  test('show/hide button reveals the password', async ({ page }) => {
    const password = page.locator('input[autocomplete="new-password"]').first()
    await password.fill('secret')
    await expect(password).toHaveAttribute('type', 'password')
    await page.getByRole('button', { name: 'Show password' }).first().click()
    await expect(password).toHaveAttribute('type', 'text')
  })

  test('rejects passwords that do not match', async ({ page }) => {
    await page.getByLabel('Username').fill('ayo')
    await page.getByLabel('Email', { exact: true }).fill('ayo@example.com')
    await page.locator('input[autocomplete="new-password"]').first().fill(GOOD_PASSWORD)
    await page.locator('input[autocomplete="new-password"]').nth(1).fill('Different2026!')
    await page.getByRole('button', { name: 'Create Account' }).click()
    await expect(page.getByText('Passwords do not match')).toBeVisible()
  })

  test('switches to Sign In and back', async ({ page }) => {
    await page.getByRole('button', { name: 'Sign In', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: /login to your account/i })).toBeVisible()
    await expect(page.getByLabel('Email/Username')).toBeVisible()
    await expect(page.getByLabel('Remember me')).toBeVisible()
    await expect(page.getByRole('list', { name: 'Password requirements' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Sign up', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: /create your account/i })).toBeVisible()
  })

  test('Sign In needs both fields', async ({ page }) => {
    await page.getByRole('button', { name: 'Sign In', exact: true }).click()
    await page.getByRole('button', { name: 'Login' }).click()
    await expect(page.getByText('Enter your email or username')).toBeVisible()
    await expect(page.getByText('Enter your password')).toBeVisible()
  })

  test('a valid sign up moves on to setup step 1', async ({ page }) => {
    await page.getByLabel('Username').fill('Ayo Skates')
    await page.getByLabel('Email', { exact: true }).fill('ayo@example.com')
    await page.locator('input[autocomplete="new-password"]').first().fill(GOOD_PASSWORD)
    await page.locator('input[autocomplete="new-password"]').nth(1).fill(GOOD_PASSWORD)
    await page.getByRole('button', { name: 'Create Account' }).click()

    await expect(page).toHaveURL(/\/account\/setup$/)
    // The username carries over as the suggested handle
    await expect(page.getByLabel('Handle')).toHaveAttribute('placeholder', '@ayoskates')
  })
})
