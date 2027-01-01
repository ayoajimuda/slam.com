// PAGE: Individual trick (/tricks/[category]/[trick]) — the spec card and each content section.
// The Ollie has full content (data/trickLibrary/foundationTricks/ollie.js); No Comply has none.
import { test, expect } from '@playwright/test'

test.describe('Trick page with full content (Ollie)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tricks/foundation/ollie')
  })

  test('shows the name, description and photo', async ({ page }) => {
    await expect(page).toHaveTitle(/ollie/i)
    await expect(page.getByRole('heading', { level: 1, name: /ollie/i })).toBeVisible()
    await expect(page.getByText(/fundamental building block of skateboarding/i).first()).toBeVisible()
    await expect(page.locator('.tp-media img')).toBeVisible()
  })

  test('spec card lists difficulty, learn time, category and stance', async ({ page }) => {
    const spec = page.locator('.tp-spec')
    await expect(spec).toContainText('Beginner')
    await expect(spec).toContainText('1–4 weeks')
    await expect(spec).toContainText('Foundation')
    await expect(spec).toContainText('Regular')
    await expect(spec.getByRole('img', { name: '1 out of 5' })).toBeVisible()
  })

  test('progress asks you to sign in', async ({ page }) => {
    await expect(page.locator('.tp-rating button')).toHaveCount(5)
    await expect(page.locator('.tp-rating button').first()).toBeDisabled()
    await expect(page.getByRole('link', { name: /sign in to rate/i })).toBeVisible()
  })

  test('shows the teaching summary, steps and mistakes', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /what they teach/i })).toBeVisible()
    await expect(page.locator('.tp-teach-points li')).toHaveCount(8)
    await expect(page.locator('.tp-step')).toHaveCount(6)

    const mistake = page.locator('.tp-mistake', { hasText: 'Crooked landing' })
    await expect(mistake).toContainText('What')
    await expect(mistake).toContainText('Why')
    await expect(mistake.locator('.tp-fix')).toContainText(/shoulders square/i)
  })

  test('shows three tutorial videos', async ({ page }) => {
    await expect(page.locator('.tp-video')).toHaveCount(3)
  })

  test('FAQ answers open when clicked', async ({ page }) => {
    const question = page.locator('.tp-faq details').first()
    await expect(question.locator('p')).toBeHidden()
    await question.locator('summary').click()
    await expect(question.locator('p')).toBeVisible()
  })
})

test('a trick without page content still shows its spec and no tabs', async ({ page }) => {
  await page.goto('/tricks/foundation/no-comply')
  await expect(page.getByRole('heading', { level: 1, name: /no comply/i })).toBeVisible()
  await expect(page.locator('.tp-spec')).toContainText('Beginner')
  await expect(page.getByRole('navigation', { name: 'On this page' })).toHaveCount(0)
})
