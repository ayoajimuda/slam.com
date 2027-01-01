// ROUTING: every address loads its page, including the dynamic /tricks/[category] and /tricks/[category]/[trick].
import { test, expect } from '@playwright/test'

// Address → the page's main heading
const ROUTES = [
  ['/', 'SLAM.COM'],
  ['/account', /create your account/i],
  ['/account/setup', /set your starting point/i],
  ['/account/setup/second', /what's in your bag/i],
  ['/account/setup/done', /welcome to slam/i],
  ['/tricks', /tricks catalogue/i],
  ['/tricks/all', 'All Tricks'],
  ['/tricks/foundation', 'Foundation'],
  ['/tricks/ramp', 'Ramp'],
  ['/tricks/ledges', 'Ledges & Grinds'],
  ['/tricks/street', 'Street'],
  ['/tricks/freestyle', 'Freestyle'],
  ['/tricks/foundation/ollie', /ollie/i],
  ['/tricks/ramp/kickturn', /kickturn/i],
]

for (const [path, heading] of ROUTES) {
  test(`${path} loads`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  })
}

test('a trick works under its own style and under All Tricks', async ({ page }) => {
  await page.goto('/tricks/all/ollie')
  await expect(page.getByRole('heading', { level: 1, name: /ollie/i })).toBeVisible()
})

test('trick addresses are made from the trick name', async ({ page }) => {
  // "Rock to Fakie" → rock-to-fakie (slugify in lib/tricks.js)
  await page.goto('/tricks/ramp/rock-to-fakie')
  await expect(page.getByRole('heading', { level: 1, name: /rock to fakie/i })).toBeVisible()
})
