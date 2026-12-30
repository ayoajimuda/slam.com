// Testing for our home page
import { test, expect } from '@playwright/test'

test.describe('Home page', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/')
    })


    test('show the title and tagline', async ({ page }) => {
        await expect(page).toHaveTitle(/SLAM/i)
        await expect(page.getByRole('heading', { level: 1, name: 'SLAM.COM'})).toBeVisible()
        await expect(page.getByText(/no fear, no overthinking, just go skating/i)).toBeVisible()
    })

    test('shows a background photo', async ({ page }) => {
        const photo = page.locator('img.home-background')
        await expect(photo).toBeVisible()
        // The photo actually loaded (a broken image has no width)
        await expect.poll(() => photo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true)
    })

    test('logo links back to the home page', async ({ page }) => {
        await expect(page.getByRole('link', { name: 'SLAM.COM home'})).toHaveAttribute('href', '/')
    })   
})

// See if the menu section works accordingly
test.describe('Menu Section', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/')
    })

    test('opens and closes with the button', async ({ page }) => {
        const menuButton = page.getByRole('button', { name: /menu/i })
        await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
        
        await menuButton.click()
        const dialog = page.getByRole('dialog', { name: 'Main navigation' })
        await expect(dialog).toBeVisible()
        await expect(dialog.getByRole('link', { name: 'TRICK LIBRARY' })).toBeVisible()

        await page.getByRole('button', { name: 'Close menu' }).click()
        await expect(dialog).toBeHidden()
    })

    test('closes with the Escape key', async ({ page }) => {
        await page.getByRole('button', { name: /menu/i }).click()
        await expect(page.getByRole('dialog')).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(page.getByRole('dialog')).toBeHidden()
    })

    test('Trick Library link opens the tricks catalogue', async ({ page }) => {
        await page.getByRole('button', { name: /menu/i }).click()
        await page.getByRole('link', { name: 'TRICK LIBRARY' }).click()
        await expect(page).toHaveURL(/\/tricks$/)
        await expect(page.getByRole('heading', { level: 1, name: /tricks catalogue/i })).toBeVisible()        
    })
})

// Test the switch between themes 
test.describe('Theme toggle', () => {
    test('switches between light and dark, and remembers the choice', async ({ page }) => {
        await page.emulateMedia({ colorScheme: 'light' })
        await page.goto('/')
        const html = page.locator('html')
        await expect(html).not.toHaveClass(/\bdark\b/)

        await page.locator('.theme-toggle').click()
        await expect(html).toHaveClass(/\bdark\b/)

        // Still dark after a reload
        await page.reload()
        await expect(html).toHaveClass(/\bdark\b/)

        await page.locator('.theme-toggle').click()
        await expect(html).not.toHaveClass(/\bdark\b/)
    })
})