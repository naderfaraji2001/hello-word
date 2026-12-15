import { expect, test } from '@playwright/test';

test('all fourteen Solutions & Work topics remain available without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/solutions-work');
  const featured = page.locator('#featured-work article');
  const more = page.locator('#more-solutions article');
  await expect(featured).toHaveCount(6);
  await expect(more).toHaveCount(8);
  await expect(page.getByRole('link', { name: 'Read the case study', exact: true })).toHaveCount(14);
  await expect(page.locator('#case-studies').getByRole('link', { name: 'View all case studies' })).toHaveAttribute('href', '/case-studies');
  await expect(page.locator('#how-we-work').getByRole('link', { name: 'See how we work' })).toHaveAttribute('href', '/how-we-work');
  await context.close();
});

test('section anchors, case and service links remain reachable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/solutions-work');
  await page.getByRole('button', { name: /^(Got it|Essential only)$/ }).click();
  await page.getByRole('link', { name: 'See featured solutions' }).click();
  await expect(page).toHaveURL(/#featured-work$/);
  await page.getByRole('navigation', { name: 'Solutions and work sections' }).getByRole('link', { name: 'More solutions' }).click();
  await expect(page).toHaveURL(/#more-solutions$/);
  const wifi = page.locator('#more-solutions article').filter({ hasText: 'Wireless design & implementation' });
  await expect(wifi.getByText('Intended benefits', { exact: true }).first()).toBeVisible();
  await wifi.getByRole('link', { name: 'Read the case study' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Wi‑Fi coverage');
  await page.getByRole('main').getByRole('link', { name: 'IT infrastructure & security', exact: true }).click();
  await expect(page).toHaveURL('/solutions/managed-it');
});

test('the How We Work process stays legible with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/how-we-work');
  await page.getByRole('button', { name: /^(Got it|Essential only)$/ }).click();
  for (const name of ['Understand', 'Prioritize', 'Implement', 'Review']) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'Discuss advisory support' })).toHaveAttribute('href', '/contact?intent=advisory');
});
