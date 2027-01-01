import { test, expect } from '@playwright/test'
import { PASSWORD, currentUser, newSkater, signOut, signUp } from '../helpers/auth'

// Fills in the Sign Up form
async function fillSignUp(page, { username, email, password }) {
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.locator('input[autocomplete="new-password"]').first().fill(password)
  await page.locator('input[autocomplete="new-password"]').nth(1).fill(password)
}

// Fills in and sends the Sign In form
async function signIn(page, login, password, { remember = false } = {}) {
  await page.getByRole('button', { name: 'Sign In', exact: true }).click()
  await page.getByLabel('Email/Username').fill(login)
  await page.locator('input[autocomplete="current-password"]').fill(password)
  if (remember) await page.getByLabel('Remember me').check()
  await page.getByRole('button', { name: 'Login' }).click()
}

test.describe('Login page', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/account')
    })

    test('opens on Sign up, without the site header', async ({ page }) => {
        await expect(page.getByRole('heading', {level: 1, name: /create your account/i})).toBeVisible()
        await expect(page.getByRole('button', { name: 'Sign Up' })).toHaveAttribute('aria-pressed', 'true')
        
        // Header is hidden on account pages
        await expect(page.getByRole('link', { name: 'SLAM.COM home' })).toHaveCount(0)

        // The side photo is shown on wide screens
        if (!test.info().project.name.includes('mobile')) {
            await expect(page.locator('.split-photo')).toBeVisible()
        }
    })

    test('Return goes to the home page', async ({ page }) => {
        await page.getByRole('link', { name: 'Back' }).click()
        await expect(page).toHaveURL(/\/$/)
    })

    test('show an error for every empty field', async ({ page }) => {
        await page.getByRole('button', { name: 'Create Account' }).click()
        await expect(page.getByText('Enter a username')).toBeVisible()
        await expect(page.getByText('Enter a valid email address')).toBeVisible()
        await expect(page.getByText('Password does not meet the requirements')).toBeVisible()
        await expect(page).toHaveURL(/\/account$/)
    })

    test('clears a field error as soon as you type', async ({ page }) => {
        await page.getByRole('button', { name: 'Create Account' }).click()
        await expect(page.getByText('Enter a username')).toBeVisible()
        await page.getByLabel('Username').fill('ZELTRON')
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

        await password.fill(PASSWORD)
        await expect(page.locator('.account-password-rule.is-met')).toHaveCount(5)
    })

    test('show/hide button reveals the password', async ({ page }) => {
        const password = page.locator('input[autocomplete="new-password"]').first()
        await password.fill('secret')
        await expect(password).toHaveAttribute('type', 'password')
        await page.getByRole('button', { name: 'Show password' }).first().click()
        await expect(password).toHaveAttribute('type', 'text')
    })

    test('rejects usernames with spaces', async ({ page }) => {
        await page.getByLabel('Username').fill('Ayo Skates')
        await page.getByRole('button', { name: 'Create Account' }).click()
        await expect(page.getByText("Usernames can't contain spaces")).toBeVisible()
        await expect(page).toHaveURL(/\/account$/)
    })

    test('rejects passwords that do not match', async ({ page }) => {
        await fillSignUp(page, newSkater())
        await page.locator('input[autocomplete="new-password"]').nth(1).fill('Different2026!')
        await page.getByRole('button', { name: 'Create Account' }).click()
        await expect(page.getByText('Passwords do not match')).toBeVisible()
    })

    test('Switches to Sign In and back', async ({ page }) => {
        await page.getByRole('button', { name: 'Sign In', exact: true}).click()
        await expect(page.getByRole('heading', { level: 1, name: /login to your account/i})).toBeVisible()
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

  test('a valid sign up creates the account and moves on to setup step 1', async ({ page }) => {
    const skater = newSkater()
    await fillSignUp(page, skater)
    await page.getByRole('button', { name: 'Create Account' }).click()

    await expect(page).toHaveURL(/\/account\/setup$/)
    // The handle made from the username is suggested
    await expect(page.getByLabel('Handle')).toHaveAttribute('placeholder', `@${skater.username}`)

    const user = await currentUser(page)
    expect(user.email).toBe(skater.email)
    expect(user.setupComplete).toBe(false)
  })

  test('an email that already has an account shows an error', async ({ page }) => {
    const existing = await signUp(page)
    await signOut(page)

    await fillSignUp(page, { ...newSkater(), email: existing.email })
    await page.getByRole('button', { name: 'Create Account' }).click()
    await expect(page.getByText('An account with that email already exists.')).toBeVisible()
    await expect(page).toHaveURL(/\/account$/)
  })

  test('a username that is taken shows an error', async ({ page }) => {
    const existing = await signUp(page)
    await signOut(page)

    await fillSignUp(page, { ...newSkater(), username: existing.username.toUpperCase() })
    await page.getByRole('button', { name: 'Create Account' }).click()
    await expect(page.getByText('That username is taken.')).toBeVisible()
  })
})

test.describe('Signing in', () => {
  test('with an email, before finishing setup, goes to setup step 1', async ({ page }) => {
    const skater = await signUp(page)
    await signOut(page)

    await page.goto('/account')
    await signIn(page, skater.email, skater.password)
    await expect(page).toHaveURL(/\/account\/setup$/)
  })

  test('with a username, after finishing setup, goes to the home page', async ({ page }) => {
    const skater = await signUp(page)
    await page.goto('/account/setup/second')
    await page.getByRole('button', { name: /continue/i }).click()
    await expect(page).toHaveURL(/\/done$/)
    await signOut(page)

    await page.goto('/account')
    await signIn(page, skater.username, skater.password, { remember: true })
    await expect(page).toHaveURL(/\/$/)
    expect((await currentUser(page)).username).toBe(skater.username)
  })

  test('a wrong password shows an error and stays signed out', async ({ page }) => {
    const skater = await signUp(page)
    await signOut(page)

    await page.goto('/account')
    await signIn(page, skater.email, 'Wrong2027!pass')
    await expect(page.getByText('Wrong email/username or password.')).toBeVisible()
    await expect(page).toHaveURL(/\/account$/)
    expect(await currentUser(page)).toBeNull()
  })
})