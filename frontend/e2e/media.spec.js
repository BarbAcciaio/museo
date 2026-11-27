import { test, expect } from './admin-fixtures'
import { Buffer } from 'node:buffer'

test('administrator uploads and approves a photograph', async ({ page }) => {
  let items = []
  await page.route('**/api/v1/auth/session', route => route.fulfill({ json: { data: { authenticated: true, role: 'admin', csrfToken: 'token' }, error: null } }))
  await page.route('**/api/v1/admin/events**', route => route.fulfill({ json: { data: [], error: null } }))
  await page.route('**/api/v1/admin/pages', route => route.fulfill({ json: { data: [], error: null } }))
  await page.route('**/api/v1/admin/media**', async route => {
    const method = route.request().method()
    if (method === 'POST') items = [{ id: 1, title: 'Interno', alt_it: 'Sala', approved: false, category: 'museum', url: '/api/v1/media/1' }]
    if (method === 'PATCH') items[0].approved = true
    await route.fulfill({ json: { data: method === 'GET' ? items : items[0], error: null } })
  })
  await page.goto('/amministrazione?area=media')
  await page.getByRole('button', { name: 'Carica immagine', exact: true }).click()
  await page.getByLabel('File immagine').setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from('image') })
  await page.getByLabel('Titolo immagine').fill('Interno')
  await page.getByLabel('Testo alternativo italiano').fill('Sala')
  await page.getByRole('button', { name: 'Carica immagine' }).click()
  await expect(page.getByText('Interno', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Modifica', exact: true }).click()
  await page.getByRole('button', { name: 'Approva' }).click()
  await expect(page.getByRole('button', { name: 'Ritira' })).toBeVisible()
})

test('gallery filters customer photographs and opens and closes the lightbox', async ({ page }) => {
  await page.goto('/galleria')
  await page.getByRole('button', { name: 'Solo Essenziali' }).click()
  const photos = page.locator('.gallery-item')
  await expect(photos).toHaveCount(34)
  await page.getByRole('button', { name: 'Casa Museo', exact: true }).click()
  await expect(photos).toHaveCount(7)
  await expect(photos.first().getByRole('img')).toHaveAttribute('alt', 'Casa Museo Vaccà Berlinghieri')
  await photos.first().click()
  await expect(page.locator('.yarl__root')).toBeVisible()
  await page.getByRole('button', { name: 'Chiudi', exact: true }).click()
  await expect(page.locator('.yarl__root')).toHaveCount(0)
  await page.getByRole('button', { name: 'Museo', exact: true }).click()
  await expect(photos).toHaveCount(27)
  await page.getByRole('button', { name: 'Tutte le fotografie', exact: true }).click()
  await expect(photos).toHaveCount(34)
})
