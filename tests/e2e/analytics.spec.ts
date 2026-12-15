import { expect, test } from '@playwright/test';

test('analytics sends a clean page view after consent and stops after withdrawal', async ({ page, context, baseURL }) => {
  test.skip(process.env.ANALYTICS_ENABLED !== 'true', 'Start the test site with ANALYTICS_ENABLED=true.');
  const tagRequests: string[] = [];
  await page.route('https://www.googletagmanager.com/gtag/js?*', route => {
    tagRequests.push(route.request().url());
    return route.fulfill({ contentType: 'application/javascript', body: '' });
  });

  const pageViews = () => page.evaluate(() => Reflect.get(window, 'dataLayer')?.flatMap((entry: IArguments) => {
    const [command, name, parameters] = Array.from(entry);
    return command === 'event' && name === 'page_view' ? [parameters] : [];
  }) ?? []);

  await page.goto('/?receipt=synthetic-token#private-fragment');
  await page.getByRole('button', { name: 'Essential only' }).click();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Cookie notice' })).toHaveCount(0);
  expect(await pageViews()).toEqual([]);
  expect(tagRequests).toEqual([]);

  await page.getByRole('button', { name: 'Cookie Settings' }).click();
  await page.getByRole('checkbox', { name: 'Analytics' }).check();
  await page.getByRole('button', { name: 'Save preferences' }).click();
  await expect.poll(() => tagRequests).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-1VH3KLDV9N']);
  await page.getByRole('main').getByRole('link', { name: 'Explore services', exact: true }).click();
  await expect.poll(pageViews).toEqual([
    { page_location: `${baseURL}/`, page_referrer: '', send_to: 'G-1VH3KLDV9N' },
    { page_location: `${baseURL}/solutions`, page_referrer: `${baseURL}/`, send_to: 'G-1VH3KLDV9N' },
  ]);

  await context.addCookies([{ name: '_ga', value: 'test', url: baseURL! }]);
  await page.getByRole('button', { name: 'Cookie Settings' }).click();
  await page.getByRole('checkbox', { name: 'Analytics' }).uncheck();
  await page.getByRole('button', { name: 'Save preferences' }).click();
  await expect.poll(async () => (await context.cookies()).some(cookie => cookie.name === '_ga')).toBe(false);
  await page.getByRole('banner').getByRole('link', { name: 'Utopia Tech home' }).click();
  await expect(page).toHaveURL('/');
  expect(await pageViews()).toHaveLength(2);
  await page.reload();
  expect(await pageViews()).toEqual([]);
  expect(tagRequests).toHaveLength(1);
});
