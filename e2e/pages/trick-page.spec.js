// Individual trick pages (/tricks/[category]/[trick]). The Ollie has full content
// (data/trickLibrary/foundationTricks/ollie.js); No Comply has none, so it tests the bare page.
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
    await expect(page.getByRole('link', { name: /sign in to rate/i })).toHaveAttribute('href', '/account')
  })

  test('has a tab for each section, and each tab jumps to it', async ({ page }) => {
    const tabs = page.getByRole('navigation', { name: 'On this page' }).getByRole('link')
    await expect(tabs).toHaveText(['Teach', 'Steps', 'Mistakes', 'Videos', 'FAQ'])

    await tabs.filter({ hasText: 'Mistakes' }).click()
    await expect(page).toHaveURL(/#mistakes$/)
    await expect(page.getByRole('heading', { name: /common mistakes/i })).toBeInViewport()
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

  test('video cards link to YouTube in a new tab', async ({ page }) => {
    const videos = page.locator('.tp-video')
    await expect(videos).toHaveCount(3)
    await expect(videos.first()).toHaveAttribute('href', /^https:\/\/www\.youtube\.com\//)
    await expect(videos.first()).toHaveAttribute('target', '_blank')
  })

  test('FAQ answers open when clicked', async ({ page }) => {
    const question = page.locator('.tp-faq details').first()
    await expect(question.locator('p')).toBeHidden()
    await question.locator('summary').click()
    await expect(question.locator('p')).toBeVisible()
  })

  test('Next trick goes to the following trick in the list', async ({ page }) => {
    const next = page.locator('.tp-next')
    await expect(next).toContainText('No Comply')
    await next.click()
    await expect(page).toHaveURL(/\/tricks\/foundation\/no-comply$/)
  })
})

test('a trick without page content still shows its spec', async ({ page }) => {
  await page.goto('/tricks/foundation/no-comply')
  await expect(page.getByRole('heading', { level: 1, name: /no comply/i })).toBeVisible()
  await expect(page.locator('.tp-spec')).toContainText('Beginner')
  // No sections, so no tabs
  await expect(page.getByRole('navigation', { name: 'On this page' })).toHaveCount(0)
  await expect(page.locator('.tp-next')).toContainText('Ollie')
})

test('the same trick also works under All Tricks', async ({ page }) => {
  await page.goto('/tricks/all/ollie')
  await expect(page.getByRole('heading', { level: 1, name: /ollie/i })).toBeVisible()
})

test('an unknown trick shows the 404 page', async ({ page }) => {
  await page.goto('/tricks/foundation/not-a-trick')
  await expect(page.getByText(/could not be found/i)).toBeVisible()
})
