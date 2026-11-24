import { expect, test } from '@playwright/test'

test('admin route signs in and out through the same-origin API', async ({ page }) => {
  let authenticated = false
  let events = []
  await page.route('**/api/v1/auth/session', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ data: { authenticated, role: authenticated ? 'admin' : null, csrfToken: authenticated ? 'a'.repeat(64) : undefined }, error: null }),
  }))
  await page.route('**/api/v1/auth/login', async (route) => {
    const body = route.request().postDataJSON()
    if (body.email === 'admin@example.test' && body.password === 'correct-password') {
      authenticated = true
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: { authenticated: true, role: 'admin' }, error: null }) })
      return
    }
    await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ data: null, error: { code: 'invalid_credentials', message: 'Email o password non corrette.' } }) })
  })
  await page.route('**/api/v1/auth/logout', async (route) => {
    expect(route.request().headers()['x-csrf-token']).toBe('a'.repeat(64))
    authenticated = false
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: { authenticated: false }, error: null }) })
  })
  await page.route('**/api/v1/admin/media**', route => route.fulfill({json:{data:[],error:null}}))
  await page.route('**/api/v1/admin/events**', async (route) => {
    const request = route.request()
    const method = request.method()
    if (request.url().endsWith('/gallery')) { await route.fulfill({json:{data:{mode:'custom',items:[],mediaIds:[]},error:null}}); return }
    if (method === 'POST') {
      expect(request.headers()['x-csrf-token']).toBe('a'.repeat(64))
      const payload = request.postDataJSON()
      events = [{ id: 1, slug: payload.slug, category: payload.category, status: payload.status, title: payload.translations.it.title }]
    } else if (method === 'GET' && /\/1(?:\?|$)/.test(request.url())) {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: {
        ...events[0], publishAt: null, eventStartAt: null, eventEndAt: null, sortOrder: 0, featured: false,
        translations: { it: { title: events[0].title, excerpt: '', body: '', location: '' }, en: {}, de: {} },
      }, error: null }) })
      return
    } else if (method === 'PATCH') {
      expect(request.headers()['x-csrf-token']).toBe('a'.repeat(64))
      const payload = request.postDataJSON()
      events = [{ ...events[0], slug: payload.slug, category: payload.category, status: payload.status, title: payload.translations.it.title }]
    } else if (method === 'DELETE') {
      expect(request.headers()['x-csrf-token']).toBe('a'.repeat(64))
      events = [{ ...events[0], status: 'archived' }]
    }
    await route.fulfill({ status: method === 'POST' ? 201 : 200, contentType: 'application/json', body: JSON.stringify({ data: method === 'DELETE' ? { id: 1, status: 'archived' } : method === 'GET' ? events : events[0], error: null }) })
  })

  await page.goto('/amministrazione')
  await expect(page.getByRole('heading', { name: 'Accesso amministrazione' })).toBeVisible()
  await page.getByLabel('Email').fill('admin@example.test')
  await page.getByLabel('Password').fill('correct-password')
  await page.getByRole('button', { name: 'Accedi' }).click()
  await expect(page.getByRole('heading', { name: 'Amministrazione' })).toBeVisible()
  await page.getByRole('button', { name: 'Nuovo evento' }).click()
  await page.getByLabel('Titolo (italiano)').fill('Festa di prova')
  await page.getByLabel('Indirizzo breve').fill('festa-di-prova')
  await page.locator('section[aria-labelledby="events-heading"]').getByRole('combobox', { name: 'Categoria', exact: true }).fill('laboratorio-libero')
  await page.getByRole('button', { name: 'Salva' }).click()
  await expect(page.getByText('Festa di prova')).toBeVisible()
  await page.getByRole('button', { name: 'Modifica' }).click()
  await page.getByLabel('Titolo (italiano)').fill('Festa aggiornata')
  await page.getByRole('button', { name: 'Salva' }).click()
  await expect(page.getByText('Festa aggiornata')).toBeVisible()
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Archivia' }).click()
  await expect(page.getByText('Archiviato · laboratorio-libero')).toBeVisible()
  await page.getByRole('button', { name: 'Esci' }).click()
  await expect(page.getByRole('heading', { name: 'Accesso amministrazione' })).toBeVisible()
})
