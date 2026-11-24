import { expect, test } from '@playwright/test'

test('published event displays its supplied description', async ({ page }) => {
  await page.goto('/eventi/un-museo-da-paura')
  await expect(page.getByRole('heading', { name: 'Un museo da paura', exact:true })).toBeVisible()
  await expect(page.getByText(/Il Museo è sicuramente un luogo affascinante/)).toBeVisible()
})

test('events index lists published events and supports search', async ({ page }) => {
  await page.goto('/eventi')
  await expect(page).toHaveURL(/\/eventi$/)
  await expect(page.getByRole('searchbox')).toBeVisible()
  await page.getByRole('searchbox').fill('paura')
  await expect(page.locator('.event-card')).toHaveCount(1)
  await page.locator('.event-card a').click()
  await expect(page).toHaveURL(/eventi\/un-museo-da-paura/)
})
