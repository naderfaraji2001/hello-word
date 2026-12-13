import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const menus = [
  ['Services', '/solutions', '/solutions/integrations', '/solutions/managed-it', '/solutions/revenue-optimization',
    '/solutions/ai-automation', '/solutions/engagement-workflows', '/solutions-work', '/case-studies/healthquest-connected-operations'],
  ['Industries', '/industries', '/industries/laboratories', '/industries/behavioral-health', '/industries/clinics',
    '/case-studies/bella-instrument-integration'],
  ['Products', '/products', '/products/behavioral-health-application', '/products/ai-agent', '/products/ai-agent'],
  ['Insights', '/resources', '/resources/lis-emr-billing-handoffs', '/resources/review-healthcare-technology-costs',
    '/resources/behavioral-health-engagement', '/resources#faq', '/resources/review-healthcare-technology-costs'],
  ['About', '/about', '/about', '/how-we-work', '/partners', '/contact', '/how-we-work'],
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('utopia-cookie-consent-v1', JSON.stringify({
    version: 1, categories: { essential: true }, decidedAt: new Date().toISOString(),
  })));
});

test('desktop panels use the verified destinations and restore the base header', async ({ page, request }) => {
  await page.goto('/');
  const header = page.locator('.site-header');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const heroBefore = await page.locator('main h1').boundingBox();
  await expect(nav.getByRole('link', { name: 'Case Studies', exact: true })).toHaveAttribute('href', '/case-studies');
  await expect(header.getByRole('link', { name: 'Request an assessment', exact: true })).toHaveAttribute('href', '/assessment');
  const seen = new Set<string>();

  for (const [label, ...destinations] of menus) {
    const trigger = nav.getByRole('button', { name: label, exact: true });
    await trigger.click();
    await expect(nav.locator('button[aria-expanded="true"]')).toHaveCount(1);
    const panel = nav.locator('#' + await trigger.getAttribute('aria-controls'));
    await expect(panel).toBeVisible();
    const links = await panel.getByRole('link').evaluateAll(nodes => nodes.map(link => link.getAttribute('href')));
    expect(links).toEqual(destinations);
    const rect = await panel.boundingBox();
    const headerRect = await header.boundingBox();
    expect(rect!.x).toBe(0);
    expect(rect!.y).toBe(headerRect!.height);
    expect(rect!.width).toBe(1440);
    expect(await page.locator('main h1').boundingBox()).toEqual(heroBefore);

    for (const destination of destinations) {
      if (seen.has(destination)) continue;
      seen.add(destination);
      const response = await request.get(destination.split('#')[0], { maxRedirects: 0 });
      expect(response.status(), destination).toBe(200);
      if (destination.endsWith('#faq')) expect(await response.text()).toContain('id="faq"');
    }
  }

  const about = nav.getByRole('button', { name: 'About', exact: true });
  await about.click();
  await expect(about).toHaveAttribute('aria-expanded', 'false');
  await expect(header).not.toHaveClass(/header-light/);
  const services = nav.getByRole('button', { name: 'Services', exact: true });
  await services.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(nav.getByRole('link', { name: 'All services', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(services).toBeFocused();
  await page.keyboard.press('Space');
  const panel = nav.locator('#menu-solutions');
  await page.mouse.move((await services.boundingBox())!.x + 8, 30);
  await page.mouse.move(450, 140, { steps: 14 });
  await expect(panel).toBeVisible();
  const axe = await new AxeBuilder({ page }).include('.site-header').withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(axe.violations).toEqual([]);
  await page.mouse.click(20, 850);
  await expect(panel).toBeHidden();
  await expect(header).not.toHaveClass(/header-light/);
});

test('wide, compact, and short desktop panes keep their alignment and allow scrolling', async ({ page }) => {
  for (const [width, height] of [[1920, 1080], [1280, 670], [1024, 360]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/solutions/integrations');
    await page.evaluate(() => window.scrollTo(0, 710));
    const header = page.locator('.site-header');
    await expect(header).toHaveClass(/header-light/);
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    const services = nav.getByRole('button', { name: 'Services', exact: true });
    await services.click();
    const panel = nav.locator('#menu-solutions');
    await expect(panel).toBeVisible();
    const rect = await panel.boundingBox();
    expect(rect!.width).toBe(width);
    expect(rect!.y + rect!.height).toBeLessThanOrEqual(height + 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(panel.locator('a[aria-current="page"]')).toHaveAttribute('href', '/solutions/integrations');
    await panel.getByRole('link', { name: /Solutions & Work/ }).click();
    await expect(page).toHaveURL('/solutions-work');
    await expect(panel).toBeHidden();
    await page.goBack();
    await expect(page).toHaveURL('/solutions/integrations');
    await expect(panel).toBeHidden();
  }
});

test('touch navigation expands the shared panels and clears them across layout changes', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 620 } });
  const page = await context.newPage();
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).tap();
  const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(nav.getByRole('link', { name: 'Home', exact: true })).toBeFocused();
  const insights = nav.getByRole('button', { name: 'Insights', exact: true });
  await insights.tap();
  await expect(nav.getByRole('link', { name: /Design patient engagement around behavioral health work/ })).toBeVisible();
  await nav.getByRole('link', { name: /Common questions/ }).tap();
  await expect(page).toHaveURL('/resources#faq');
  await expect(page.locator('#faq')).toBeInViewport();
  await expect(nav).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 450 });
  await page.getByRole('button', { name: 'Open menu' }).tap();
  await nav.getByRole('button', { name: 'About', exact: true }).tap();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await nav.getByRole('link', { name: /^Contact/ }).tap();
  await expect(page).toHaveURL('/contact');
  await context.close();

  const resize = await browser.newPage({ baseURL, viewport: { width: 1440, height: 800 } });
  await resize.goto('/');
  await resize.getByRole('button', { name: 'Industries', exact: true }).click();
  await resize.setViewportSize({ width: 1023, height: 640 });
  await expect(resize.getByRole('button', { name: 'Open menu' })).toBeFocused();
  await expect(resize.locator('.mega-backdrop')).toHaveCount(0);
  await resize.getByRole('button', { name: 'Open menu' }).click();
  await expect(resize.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible();
  await resize.setViewportSize({ width: 1024, height: 640 });
  await expect(resize.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(resize.locator('.nav-panel:visible')).toHaveCount(0);
  await resize.close();
});

test('desktop hover opens and switches panels without losing their links', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const services = nav.getByRole('button', { name: 'Services', exact: true });
  const industries = nav.getByRole('button', { name: 'Industries', exact: true });

  await services.hover();
  await expect(services).toHaveAttribute('aria-expanded', 'true');
  const firstPanel = nav.locator('#menu-solutions');
  await firstPanel.getByRole('link', { name: 'All services', exact: true }).hover();
  await expect(firstPanel).toBeVisible();

  for (const label of ['Industries', 'Products', 'Insights', 'About']) {
    const trigger = nav.getByRole('button', { name: label, exact: true });
    await trigger.hover();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.locator('.nav-panel:visible')).toHaveCount(1);
  }
  await page.keyboard.press('Escape');
  await expect(nav.getByRole('button', { name: 'About', exact: true })).toBeFocused();
  await expect(nav.locator('.nav-panel:visible')).toHaveCount(0);

  await industries.hover();
  await expect(industries).toHaveAttribute('aria-expanded', 'true');
  await page.mouse.move(20, 840);
  await expect(industries).toHaveAttribute('aria-expanded', 'false');

  await services.hover();
  await expect(firstPanel).toBeVisible();
  await firstPanel.getByRole('link', { name: 'All services', exact: true }).focus();
  await page.mouse.move(20, 840);
  await expect(firstPanel.getByRole('link', { name: 'All services', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(firstPanel).toBeHidden();
  await expect(services).toBeFocused();
});
