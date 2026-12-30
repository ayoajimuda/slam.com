import { test, expect } from '@playwright/test'

const PANELS = [
    ['All Tricks', '/tricks/all'],
    ['Foundation', '/tricks/foundation'],
    ['Ramp/Bank', '/tricks/ramp'],
    ['Ledges', '/tricks/ledges'],
    ['Street', '/tricks/street'],
    ['Freestyle', '/tricks/freestyle'],    
]

test.describe('Tricks Catalogue', () => {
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

    test('hovering a panel widens it and displays the description')
})