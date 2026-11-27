import { test, expect } from './admin-fixtures'

const picture = { id: 1, title: 'Interno museo', alt_it: 'Una sala del museo', approved: true, category: 'museum', usages: [] }
const event = { id: 7, slug: 'festa', category: 'incontri', title: 'Festa', status: 'draft', sortOrder: 0, featured: false, translations: { it: { title: 'Festa', body: 'Descrizione' }, en: {}, de: {} } }
async function setup(page) {
  await page.route('**/api/v1/admin/**', r => r.fulfill({ json: { data: [], error: null } }))
  await page.route('**/api/v1/auth/session', r => r.fulfill({ json: { data: { authenticated: true, role: 'admin', csrfToken: 'token' }, error: null } }))
  await page.route('**/api/v1/admin/media', r => r.fulfill({ json: { data: [picture], error: null } }))
  await page.route('**/api/v1/admin/media/1/file', r => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" fill="green"/></svg>' }))
  await page.route('**/api/v1/admin/events', r => r.fulfill({ json: { data: [event], error: null } }))
  await page.route('**/api/v1/admin/events/7', r => r.fulfill({ json: { data: event, error: null } }))
  await page.route('**/api/v1/admin/events/7/gallery', r => r.fulfill({ json: { data: { mediaIds: [], items: [] }, error: null } }))
}

test('image metadata edits persist after reload and failed saves retain the draft', async ({ page }) => {
  await setup(page)
  let image = { ...picture, alt_en: 'Museum interior', alt_de: 'Innenraum' }
  let fail = true
  await page.route('**/api/v1/admin/media', r => r.fulfill({ json: { data: [image], error: null } }))
  await page.route('**/api/v1/admin/media/1', async r => {
    if (fail) return r.fulfill({ status: 422, json: { data: null, error: { code: 'invalid_input', message: 'Controlla i testi.' } } })
    image = { ...image, ...r.request().postDataJSON() }
    await r.fulfill({ json: { data: image, error: null } })
  })
  await page.goto('/amministrazione?area=media&view=edit&id=1')
  await expect(page.getByLabel('Titolo immagine')).toHaveValue('Interno museo', { timeout: 5000 })
  await page.getByLabel('Titolo immagine').fill('Sala restaurata')
  await page.getByLabel('Testo alternativo italiano').fill('La sala dopo il restauro')
  await page.getByRole('combobox', { name: 'Categoria immagine', exact: true }).selectOption('casa')
  await page.getByText('Traduzioni facoltative', { exact: true }).click()
  await page.getByLabel('Testo alternativo inglese').fill('Restored room')
  await page.getByLabel('Testo alternativo tedesco').fill('')
  await page.getByRole('button', { name: 'Salva', exact: true }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByLabel('Titolo immagine')).toHaveValue('Sala restaurata')
  fail = false
  await page.getByRole('button', { name: 'Salva', exact: true }).click()
  await expect(page).toHaveURL(/view=detail/)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Sala restaurata', exact: true })).toBeVisible()
  await expect(page.getByText('La sala dopo il restauro', { exact: true })).toBeVisible()
  await expect(page.getByText('Restored room', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Modifica', exact: true }).click()
  await expect(page.getByLabel('Titolo immagine')).toHaveValue('Sala restaurata')
  await expect(page.getByRole('combobox', { name: 'Categoria immagine', exact: true })).toHaveValue('casa')
  await expect(page.getByRole('button', { name: 'Ritira', exact: true })).toBeVisible()
})

test('image metadata drafts are protected and discarded when leaving is confirmed', async ({ page }) => {
  await setup(page)
  await page.goto('/amministrazione?area=media&view=edit&id=1')
  await page.getByLabel('Titolo immagine').fill('Bozza')
  await Promise.all([
    page.waitForEvent('dialog').then(dialog => dialog.dismiss()),
    page.getByRole('button', { name: 'Torna all’elenco', exact: true }).click(),
  ])
  await expect(page.getByLabel('Titolo immagine')).toHaveValue('Bozza')
  await Promise.all([
    page.waitForEvent('dialog').then(dialog => dialog.accept()),
    page.getByRole('button', { name: 'Torna all’elenco', exact: true }).click(),
  ])
  await page.getByRole('button', { name: 'Modifica', exact: true }).click()
  await expect(page.getByLabel('Titolo immagine')).toHaveValue('Interno museo')
})

test('approving an image preserves its unsaved metadata draft', async ({ page }) => {
  await setup(page)
  let image = { ...picture, approved: false }
  await page.route('**/api/v1/admin/media', r => r.fulfill({ json: { data: [image], error: null } }))
  await page.route('**/api/v1/admin/media/1', async r => {
    image = { ...image, ...r.request().postDataJSON() }
    await r.fulfill({ json: { data: image, error: null } })
  })
  await page.goto('/amministrazione?area=media&view=edit&id=1')
  await page.getByLabel('Titolo immagine').fill('Titolo ancora da salvare')
  await page.getByRole('button', { name: 'Approva', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Ritira', exact: true })).toBeVisible()
  await expect(page.getByLabel('Titolo immagine')).toHaveValue('Titolo ancora da salvare')
  await page.getByRole('button', { name: 'Salva', exact: true }).click()
  await expect(page).toHaveURL(/view=detail/)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Titolo ancora da salvare', exact: true })).toBeVisible()
  await expect(page.getByText('Approvata', { exact: true })).toBeVisible()
})

test('library separates upload and opens accessible image preview with focus return', async ({ page }) => {
  await setup(page)
  await page.goto('/amministrazione?area=media')
  await expect(page.getByRole('table')).toBeVisible()
  await expect(page.getByLabel('File immagine')).toHaveCount(0)
  const preview = page.getByRole('button', { name: 'Anteprima', exact: true })
  await preview.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('dialog').getByRole('img')).toHaveAttribute('alt', picture.alt_it)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(preview).toBeFocused()
  await page.screenshot({ path: test.info().outputPath('library.png'), fullPage: true })
  await page.getByRole('button', { name: 'Carica immagine', exact: true }).click()
  await expect(page).toHaveURL(/view=new/)
  await expect(page.getByLabel('File immagine')).toBeVisible()
  await expect(page.getByRole('table')).toHaveCount(0)
})

test('event consultation is read only and editing survives reload', async ({ page }) => {
  await setup(page)
  await page.goto('/amministrazione')
  await page.getByRole('button', { name: 'Dettagli', exact: true }).click()
  await expect(page).toHaveURL(/view=detail/)
  await expect(page.getByText('Descrizione', { exact: true })).toBeVisible()
  await expect(page.getByRole('textbox')).toHaveCount(0)
  await page.getByRole('button', { name: 'Modifica', exact: true }).click()
  await expect(page).toHaveURL(/view=edit/)
  await page.reload()
  await expect(page.getByLabel('Titolo (italiano)', { exact: true })).toHaveValue('Festa')
  await expect(page.getByText('Campi obbligatori', { exact: false })).toBeVisible()
  await expect(page.getByLabel('Titolo (inglese)', { exact: true })).not.toBeVisible()
})

test('collections live on a dedicated page and edit only the selected slot', async ({ page }) => {
  await setup(page)
  await page.route('**/api/v1/admin/media-collections/*', r => r.fulfill({ json: { data: { mode: 'custom', mediaIds: [1], items: [picture] }, error: null } }))
  await page.goto('/amministrazione?area=collections')
  await expect(page.getByRole('table')).toBeVisible()
  await page.getByRole('row').filter({ hasText: 'Carousel Home' }).getByRole('button', { name: 'Modifica', exact: true }).click()
  await expect(page).toHaveURL(/slot=home-carousel/)
  await expect(page.locator('form')).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'Galleria pubblica', exact: true })).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('history cancellation preserves an unsaved event and its URL', async ({ page }) => {
  await setup(page)
  await page.goto('/amministrazione')
  await page.getByRole('button', { name: 'Nuovo evento', exact: true }).click()
  await page.getByLabel('Titolo (italiano)', { exact: true }).fill('Da conservare')
  const url = page.url()
  page.once('dialog', d => d.dismiss())
  await page.goBack()
  await expect(page).toHaveURL(url)
  await expect(page.getByLabel('Titolo (italiano)', { exact: true })).toHaveValue('Da conservare')
})

test('missing event cannot become an empty editable record', async ({ page }) => {
  await setup(page)
  await page.route('**/api/v1/admin/events/99', r => r.fulfill({ status: 404, json: { data: null, error: { code: 'not_found' } } }))
  await page.goto('/amministrazione?area=events&view=edit&id=99')
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Salva', exact: true })).toHaveCount(0)
})

test('settings cancel discards the draft before showing the detail', async ({ page }) => {
  await setup(page)
  await page.route('**/api/v1/admin/site-settings', r => r.fulfill({ json: { data: {}, error: null } }))
  await page.goto('/amministrazione?area=settings&view=edit')
  const email = page.getByLabel('Email', { exact: true })
  const originalEmail = await email.inputValue()
  await email.fill('discard@example.com')
  page.once('dialog', d => d.accept())
  await page.getByRole('button', { name: 'Annulla', exact: true }).click()
  await expect(page.getByText('discard@example.com', { exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Modifica', exact: true }).click()
  await expect(email).toHaveValue(originalEmail)
})

test('changing interface language preserves the structural page draft', async ({ page }) => {
  await setup(page)
  await page.route('**/api/v1/admin/page-catalog', r => r.fulfill({ json: { data: [{ id: 'galleria', slug: 'galleria', aliases: [], labelKey: 'cms.sections.galleria' }], error: null } }))
  await page.route('**/api/v1/admin/pages', r => r.fulfill({ json: { data: [], error: null } }))
  await page.goto('/amministrazione?area=pages&view=edit&id=galleria')
  await page.getByLabel('Titolo IT', { exact: true }).fill('Bozza da conservare')
  await page.getByLabel('Cambia lingua', { exact: true }).selectOption('de')
  await expect(page.getByLabel('Titel IT', { exact: true })).toHaveValue('Bozza da conservare')
})

test('accepted back to collection detail discards its changed selection', async ({ page }) => {
  await setup(page)
  await page.route('**/api/v1/admin/media-collections/*', r => r.fulfill({ json: { data: { mode: 'custom', mediaIds: [1], items: [picture] }, error: null } }))
  await page.goto('/amministrazione?area=collections&view=detail&slot=home-carousel')
  await page.getByRole('button', { name: 'Modifica', exact: true }).click()
  await page.getByRole('combobox', { name: 'Fotografie da mostrare', exact: true }).selectOption('fallback')
  page.once('dialog', d => d.accept())
  await page.goBack()
  await expect(page.getByText('Usa la selezione della libreria', { exact: true })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Fotografie da mostrare', exact: true })).toHaveCount(0)
})

test('late event save cannot navigate away from a newer image draft', async ({ page }) => {
  await setup(page)
  let finish
  await page.route('**/api/v1/admin/events', r => r.request().method() === 'POST' ? new Promise(resolve => { finish = () => r.fulfill({ json: { data: { id: 81 }, error: null } }).then(resolve) }) : r.fulfill({ json: { data: [], error: null } }))
  await page.goto('/amministrazione')
  await page.getByRole('button', { name: 'Nuovo evento', exact: true }).click()
  await page.getByRole('textbox', { name: /^Indirizzo breve/ }).fill('ritardo')
  await page.getByRole('combobox', { name: 'Categoria', exact: true }).fill('incontri')
  await page.getByLabel('Titolo (italiano)', { exact: true }).fill('Ritardo')
  await page.getByRole('button', { name: 'Salva', exact: true }).click()
  await expect.poll(() => typeof finish).toBe('function')
  page.once('dialog', d => d.accept())
  await page.getByRole('navigation').getByRole('button', { name: 'Immagini', exact: true }).click()
  await page.getByRole('button', { name: 'Carica immagine', exact: true }).click()
  await page.getByLabel('Titolo immagine', { exact: true }).fill('Nuova bozza')
  await finish()
  await expect(page).toHaveURL(/area=media/)
  await expect(page.getByLabel('Titolo immagine', { exact: true })).toHaveValue('Nuova bozza')
})

test('new free content ignores a stale ID instead of editing an existing item', async ({ page }) => {
  await setup(page)
  await page.route('**/api/v1/admin/pages', r => r.fulfill({ json: { data: [{ id: 7, slug: 'existing', status: 'draft', translations: { it: { title: 'Esistente', body: 'Da conservare' } } }], error: null } }))
  await page.goto('/amministrazione?area=content&view=new&type=pages&id=7')
  await expect(page.getByLabel('Titolo IT', { exact: true })).toHaveValue('')
  await expect(page.getByLabel('Indirizzo breve', { exact: true })).toHaveValue('')
})

test('data grid search finds an event by its title', async ({ page }) => {
  await setup(page)
  await page.goto('/amministrazione')
  await page.getByLabel('Cerca nell’elenco', { exact: true }).fill('assente')
  await expect(page.getByRole('row').filter({ hasText: 'Festa' })).toHaveCount(0)
  await page.getByLabel('Cerca nell’elenco', { exact: true }).fill('festa')
  await expect(page.getByRole('row').filter({ hasText: 'Festa' })).toHaveCount(1)
})

test('cancelling back toward the public site preserves the editor', async ({ page }) => {
  await setup(page)
  await page.goto('/')
  await page.evaluate(() => {
    const state = { ...history.state, idx: 1 }
    history.pushState(state, '', '/amministrazione?area=events&view=new')
    window.dispatchEvent(new PopStateEvent('popstate', { state }))
  })
  await page.getByLabel('Titolo (italiano)', { exact: true }).fill('Bozza')
  page.once('dialog', d => d.dismiss())
  await page.goBack()
  await expect(page).toHaveURL(/amministrazione/)
  await expect(page.getByLabel('Titolo (italiano)', { exact: true })).toHaveValue('Bozza')
})
