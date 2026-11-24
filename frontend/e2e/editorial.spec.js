import { test, expect } from '@playwright/test'

test('published legal text replaces the default privacy content', async ({ page }) => {
  await page.route('**/api/v1/legal/privacy?**', route => route.fulfill({ json: { data: { id: 7, title: 'Informativa aggiornata', body: 'Testo legale approvato.' }, error: null } }))
  await page.goto('/')
  await page.getByRole('button', { name: 'Solo Essenziali' }).click()
  await page.locator('footer').getByRole('button', { name: /privacy/i }).click()
  await expect(page.getByRole('dialog').getByText('Testo legale approvato.')).toBeVisible()
})

test('administrator creates an editorial page', async ({ page }) => {
  let items = []
  await page.route('**/api/v1/auth/session', route => route.fulfill({ json: { data: { authenticated: true, role: 'admin', csrfToken: 'test-token' }, error: null } }))
  await page.route('**/api/v1/admin/events**', route => route.fulfill({ json: { data: [], error: null } }))
  await page.route('**/api/v1/admin/media**', route => route.fulfill({ json: { data: [], error: null } }))
  await page.route('**/api/v1/admin/pages', async route => {
    if (route.request().method() === 'POST') {
      expect(route.request().headers()['x-csrf-token']).toBe('test-token')
      items = [{ id: 1, ...route.request().postDataJSON() }]
    }
    await route.fulfill({ json: { data: route.request().method() === 'GET' ? items : items[0], error: null } })
  })
  await page.goto('/amministrazione?area=pages')
  await page.getByText('Altri contenuti e testi legali', { exact: true }).click()
  await page.getByRole('button', { name: 'Nuovo contenuto' }).click()
  await page.getByLabel('Indirizzo breve', { exact: true }).fill('museo')
  await page.getByLabel('Titolo IT').fill('Storia del museo')
  await page.getByLabel('Testo IT').fill('Testo della redazione')
  await page.getByRole('button', { name: 'Salva contenuto' }).click()
  await expect(page.getByText('Storia del museo', { exact: true })).toBeVisible()
})

test('editorial and media controls follow the German language preference', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('museo-lang', 'de'))
  await page.route('**/api/v1/auth/session', route => route.fulfill({ json: { data: { authenticated: true, role: 'admin', csrfToken: 'test-token' }, error: null } }))
  await page.route('**/api/v1/admin/**', route => route.fulfill({ json: { data: [], error: null } }))
  await page.goto('/amministrazione')
  await page.getByRole('navigation', { name: 'Websiteverwaltung' }).getByRole('button', { name: 'Seiten und Inhalte' }).click()
  await page.getByText('Weitere Inhalte und Rechtstexte', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Redaktionelle Inhalte' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Websiteverwaltung' }).getByRole('button', { name: 'Bilder', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Bildbibliothek' })).toBeVisible()
})
