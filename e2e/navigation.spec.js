import { test, expect } from '@playwright/test';

test.describe('App Navigation', () => {
  test('Should navigate to all core pages using the desktop navigation menu', async ({ page, isMobile }) => {
    // Note: the test only applies to desktop layout since mobile uses a hamburger menu
    if (isMobile) return;

    await page.goto('/');
    
    // Use the specific desktop nav container to avoid conflicts with hidden mobile links
    const desktopNav = page.locator('.header__nav');
    
    // Verify Home
    await expect(page).toHaveTitle(/Museo/i);
    
    // Verify Museo Page
    await desktopNav.getByRole('link', { name: /Il Museo|The Museum/i }).click();
    await expect(page).toHaveURL(/.*museo/);
    
    // Verify Around Page
    await desktopNav.getByRole('link', { name: /Dintorni|Around/i }).click();
    await expect(page).toHaveURL(/.*museo-e-dintorni/);
    
    // Verify Events Page
    await desktopNav.getByRole('link', { name: /Eventi|Events/i }).click();
    await expect(page).toHaveURL(/.*eventi/);
    
    // Verify Gallery Page
    await desktopNav.getByRole('link', { name: /Galleria|Gallery/i }).click();
    await expect(page).toHaveURL(/.*galleria/);
    
    // Verify Contact Page
    await desktopNav.getByRole('link', { name: /Contatti|Contact/i }).click();
    await expect(page).toHaveURL(/.*contatti/);
    
    // Verify Logo return to Home
    await page.locator('.header__logo').click(); // Clicking on the logo
    await expect(page).toHaveURL('http://localhost:5173/');
  });
});
