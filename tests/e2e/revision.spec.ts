import { expect, test } from '@playwright/test';

test('product pages retain the original concept boards and an accessible preview dialog', async ({ page }) => {
  await page.goto('/products');
  await page.getByRole('button', { name: /^(Got it|Essential only)$/ }).click();
  await page.getByRole('link', { name: 'Explore the behavioral health application' }).click();
  await expect(page.locator('.page-hero').getByText('In development', { exact: true })).toBeVisible();
  for (const [index, action] of ['View onboarding concepts', 'View patient concepts', 'View case-manager concepts'].entries()) {
    const control = page.getByRole('button', { name: action });
    await control.click();
    const dialog = page.getByRole('dialog', { name: 'Interface concept preview' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('img')).toHaveAttribute('src', `/media/products/app-board-${index + 1}.png`);
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(control).toBeFocused();
  }
  await page.locator('.page-hero').getByRole('link', { name: 'Discuss the application' }).click();
  await expect(page.getByLabel('Topic')).toHaveValue('patient-engagement');
  await page.goto('/products/ai-agent');
  await page.getByRole('button', { name: 'View the interface concept' }).click();
  await expect(page.getByRole('dialog').getByRole('img')).toHaveAttribute('src', '/media/products/ai-agent.png');
  await page.getByRole('button', { name: 'Close concept preview' }).click();
  await page.locator('.page-hero').getByRole('link', { name: 'Discuss the AI Agent' }).click();
  await expect(page.getByLabel('Topic')).toHaveValue('lab-assistant');
});

test('the connected lab case comparison works on mobile and with keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/case-studies/healthquest-connected-operations');
  await page.getByRole('button', { name: /^(Got it|Essential only)$/ }).click();
  const summary = page.locator('summary').filter({ hasText: 'Business intelligence' });
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Leadership pulled together reports', { exact: false })).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.getByText('Leadership pulled together reports', { exact: false })).not.toBeVisible();
  for (const label of ['Customer service', 'LIS and EMR', 'Billing']) {
    const disclosure = page.locator('summary').getByText(label, { exact: true });
    await disclosure.click();
    await expect(disclosure).toBeVisible();
  }
});

test('cookie settings show essential storage and return focus after Escape', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Cookie notice' })).toBeVisible();
  await page.getByRole('button', { name: /^(Got it|Essential only)$/ }).click();
  await expect(page.getByRole('region', { name: 'Cookie notice' })).toHaveCount(0);
  const settings = page.getByRole('button', { name: 'Cookie Settings' });
  await settings.click();
  const dialog = page.getByRole('dialog', { name: 'Cookie preferences' });
  await expect(dialog.getByText('Always on')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(settings).toBeFocused();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Cookie notice' })).toHaveCount(0);
});

test('archive topic, status, empty state, Back and reload share the same records', async ({ page }) => {
  await page.goto('/case-studies');
  await page.getByRole('button', { name: /^(Got it|Essential only)$/ }).click();
  const count = page.getByRole('status');
  await expect(count).toHaveText('21 case studies');
  await page.getByRole('button', { name: 'Patient Engagement', exact: true }).click();
  await expect(count).toHaveText('2 case studies');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Patient Engagement' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('combobox', { name: 'Status', exact: true }).selectOption('Project case study');
  await expect(count).toHaveText('0 case studies');
  await expect(page.getByText('No case studies match these filters.')).toBeVisible();
  await page.goBack();
  await expect(count).toHaveText('2 case studies');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(count).toHaveText('21 case studies');
  await expect(page.getByRole('heading', { name: 'Work in development and intended benefits' })).toBeVisible();
});

test('case artwork follows the story into its cover and related cards', async ({ page }) => {
  const examples = [
    ['/case-studies/healthquest-connected-operations', 'connected-lab-operations.webp', '.editorial-cover img'],
    ['/products/ai-agent', 'lab-ai-readiness.webp', 'article .editorial-card-art img'],
    ['/solutions/revenue-optimization', 'lab-to-billing.webp', 'article .editorial-card-art img'],
    ['/solutions/revenue-optimization', 'eligibility-billing-backlog.webp', 'article .editorial-card-art img'],
  ];
  for (const [route, file, selector] of examples) {
    await page.goto(route);
    const image = page.locator(`${selector}[src*="${file}"]`);
    await expect(image).toHaveCount(1);
    await expect(image).toHaveAttribute('alt', /\S/);
    await image.evaluate((element: HTMLImageElement) => {
      element.loading = 'eager';
      return element.decode();
    });
  }
});
