import { test, expect } from '@playwright/test';

test.describe('Mobile Responsiveness', () => {
  test.use({ viewport: { width: 375, height: 667 } }); // iPhone SE size

  test('Hamburger menu should open and allow navigation on mobile viewports', async ({ page }) => {
    await page.goto('/');
    
    // Hamburger icon should be visible
    const menuButton = page.locator('button', { has: page.locator('svg') }).first();
    
    // Open menu
    await menuButton.click();
    
    // Check that navigation links are now visible in the drawer
    const museoLink = page.getByRole('link', { name: /Il Museo|The Museum/i }).first();
    await expect(museoLink).toBeVisible();
    
    // Navigate via mobile menu
    await museoLink.click();
    
    // Ensure we navigated to the museum page
    await expect(page).toHaveURL(/.*museo/);
  });
});
