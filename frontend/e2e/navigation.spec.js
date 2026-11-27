import { test, expect } from './admin-fixtures';

test('public pages expose one main landmark for assistive navigation', async ({ page }) => {
  for (const path of ['/', '/museo', '/casa-museo', '/galleria', '/contatti', '/eventi/un-museo-da-paura']) {
    await page.goto(path)
    await expect(page.getByRole('main')).toHaveCount(1)
    await expect(page.locator('#main-content')).toHaveAttribute('tabindex', '-1')
  }
})

test('unknown address shows a useful not-found page', async ({ page }) => {
  await page.goto('/indirizzo-inesistente')
  await expect(page.getByRole('heading', { name: /pagina non trovata/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /torna alla home/i })).toBeVisible()
})

test('home does not link to the retired territory page', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.customer-home-story')).toBeVisible()
  await expect(page.locator('a[href="/museo-e-dintorni"]')).toHaveCount(0)
})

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
    
    // Verify the separate house museum page
    await desktopNav.getByRole('link', { name: /Casa Museo|House Museum/i }).click();
    await expect(page).toHaveURL(/.*casa-museo/);
    
    await desktopNav.getByRole('link', { name: 'Eventi', exact: true }).click();
    await expect(page).toHaveURL(/eventi$/);
    await expect(page.getByRole('searchbox')).toBeVisible();
    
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
