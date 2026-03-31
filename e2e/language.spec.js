import { test, expect } from '@playwright/test';

test.describe('Language Switching', () => {
  test('Should toggle language and update UI strings appropriately', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 });
    const titleText = await page.locator('h1').first().innerText();
    const isItalian = titleText.includes('Civiltà') || titleText.includes('Museo');
    
    const langBtn = page.locator('.lang-switcher__btn').first();

    if (isItalian) {
      // Force click to bypass onMouseLeave React state closure during Playwright's mouse maneuvers
      await langBtn.click();
      await page.getByRole('button', { name: /English/i }).click({ force: true });
      await expect(page.locator('h1').first()).toContainText('Peasant', { timeout: 10000 });
      
      await langBtn.click();
      await page.getByRole('button', { name: /Italiano/i }).click({ force: true });
      await expect(page.locator('h1').first()).toContainText('Civiltà', { timeout: 10000 });
    } else {
      await langBtn.click();
      await page.getByRole('button', { name: /Italiano/i }).click({ force: true });
      await expect(page.locator('h1').first()).toContainText('Civiltà', { timeout: 10000 });
    }
  });
});
