import { test, expect } from '@playwright/test'

test('home carousel advances and returns to the previous customer photograph', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  const carousel = page.getByRole('region', { name: 'Fotografie del Museo' })
  const photo = carousel.getByRole('img')
  const initial = await photo.getAttribute('src')
  await expect(photo).toHaveAttribute('alt', 'Museo della Civiltà Contadina di Montefoscoli')
  await carousel.getByRole('button', { name: 'Fotografia successiva' }).click()
  await expect(photo).not.toHaveAttribute('src', initial)
  await carousel.getByRole('button', { name: 'Fotografia precedente' }).click()
  await expect(photo).toHaveAttribute('src', initial)
})
