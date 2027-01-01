// Helpers for tests that need an account.
import { expect } from '@playwright/test'

// Passes every rule in data/passwordRequirements.js
export const PASSWORD = 'SkatingGo2027!'

/** Details for a brand-new account. Unique each time, so tests never clash over a username. */
export function newSkater() {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  return { username: `skater${id}`, email: `skater${id}@example.com`, password: PASSWORD }
}

/**
 * Creates an account through the API and signs the browser in, without using the form.
 * page.request shares cookies with the page, so the page is signed in afterwards.
 */
export async function signUp(page, skater = newSkater()) {
  await page.request.get('/api/auth/csrf')
  const csrf = (await page.context().cookies()).find((cookie) => cookie.name === 'csrftoken')?.value

  const response = await page.request.post('/api/auth/register', {
    data: skater,
    headers: { 'X-CSRFToken': csrf },
  })
  expect(response.status(), await response.text()).toBe(201)
  return skater
}

/** Signs the browser out through the API. */
export async function signOut(page) {
  const csrf = (await page.context().cookies()).find((cookie) => cookie.name === 'csrftoken')?.value
  await page.request.post('/api/auth/logout', { headers: { 'X-CSRFToken': csrf } })
}

/** The signed-in user as the API sees them. */
export async function currentUser(page) {
  const response = await page.request.get('/api/auth/me')
  return response.ok() ? response.json() : null
}
