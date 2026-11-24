import { test, expect } from '@playwright/test'

test('language URL sets document language', async ({ page }) => {
  await page.goto('/museo?lang=de')
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
})

test('language selector translates navigation and persists the preference', async ({ page }) => {
  await page.goto('/')
  const langButton = page.locator('.lang-switcher__btn')
  await langButton.click()
  await page.getByRole('button', { name: /English/ }).click({ force: true })
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('.header__nav a[href^="/museo"]')).toHaveText('The Museum')
  await expect(page).toHaveURL(/lang=en/)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await langButton.click()
  await page.getByRole('button', { name: /Italiano/ }).click({ force: true })
  await expect(page.locator('html')).toHaveAttribute('lang', 'it')
  await expect(page.locator('.header__nav a[href^="/museo"]')).toHaveText('Il Museo')
  await expect.poll(() => page.evaluate(() => localStorage.getItem('museo-lang'))).toBe('it')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'it')
})
