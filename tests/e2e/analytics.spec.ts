import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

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

type FormKind = 'assessment' | 'contact';

async function conversionEvents(page: Page) {
  return page.evaluate(() => Reflect.get(window, 'dataLayer')?.flatMap((entry: IArguments) => {
    const [command, name, parameters] = Array.from(entry);
    return command === 'event' && String(name).endsWith('_form_submitted') ? [{ name, parameters }] : [];
  }) ?? []);
}

async function fillForm(page: Page, kind: FormKind, email: string) {
  if (kind === 'assessment') {
    await page.getByLabel('What type of organization do you work with?').selectOption('laboratory');
    await page.getByRole('button', { name: 'What are your main challenges?' }).click();
    await page.getByRole('checkbox', { name: 'Too much manual work' }).check();
    await page.getByRole('button', { name: 'Done' }).click();
    await page.getByLabel('How many locations do you operate?').selectOption('1');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.getByLabel('What would you most like to improve in the next six months?').fill('Synthetic QA of the confirmation and analytics workflow.');
    await page.getByLabel('When would you like to address this?').selectOption('exploring');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.getByLabel('Phone (optional)').fill('+1 555 010 1234');
  } else {
    await page.getByLabel('How can we help?').fill('Synthetic QA of the confirmation and analytics workflow.');
  }
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Synthetic GA QA');
  await page.getByRole('textbox', { name: 'Organization', exact: true }).fill('Synthetic Utopia QA');
  await page.getByLabel('Work email').fill(email);
  await page.getByLabel(/I agree that Utopia Tech/).check();
}

function submitButton(page: Page, kind: FormKind) {
  return page.getByRole('button', { name: kind === 'assessment' ? 'Submit assessment request' : 'Send your message', exact: true });
}

async function expectConfirmed(page: Page, kind: FormKind) {
  if (kind === 'assessment') await expect(page.getByRole('heading', { name: 'We received your assessment request.' })).toBeVisible();
  else await expect(page.getByRole('status')).toContainText('We received your message.');
}

async function expectStoredOnce(kind: FormKind, email: string) {
  const dir = process.env.PLAYWRIGHT_LEADS_DIR ?? 'data/local/review-3077';
  const records = (await readFile(`${dir}/${kind}-submissions.jsonl`, 'utf8')).trim().split('\n').map(line => JSON.parse(line));
  expect(records.filter(record => record.payload.workEmail === email)).toHaveLength(1);
}

test.describe('confirmed form measurement', () => {
  test.beforeEach(async ({ page, baseURL }) => {
    test.skip(process.env.ANALYTICS_ENABLED !== 'true', 'Start the test site with ANALYTICS_ENABLED=true.');
    expect(new URL(baseURL!).hostname).toBe('127.0.0.1');
    await page.route('https://www.googletagmanager.com/gtag/js?*', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  });

  for (const kind of ['assessment', 'contact'] as const) {
    const eventName = `${kind}_form_submitted`;

    test(`${kind}: invalid, failed, repeated click, successful save and refresh`, async ({ page, baseURL }) => {
      const email = `analytics-${kind}-${randomUUID()}@example.com`;
      await page.goto(`/${kind}?receipt=synthetic-private-token#private-fragment`);
      await page.getByRole('button', { name: 'Allow analytics' }).click();
      let attempts = 0;
      await page.route(`**/api/${kind}`, async route => {
        attempts++;
        if (attempts === 1) return route.fulfill({ status: 503, json: { code: 'STORAGE_UNAVAILABLE' } });
        return route.continue();
      });
      await page.getByRole('button', { name: kind === 'assessment' ? 'Continue' : 'Send your message', exact: true }).click();
      expect(attempts).toBe(0);
      expect(await conversionEvents(page)).toEqual([]);
      await fillForm(page, kind, email);
      await submitButton(page, kind).click();
      await expect(page.getByRole('status')).toContainText('We couldn’t save');
      expect(await conversionEvents(page)).toEqual([]);

      // Trigger two submits before React can disable the button.
      await page.locator(`#${kind}-form`).evaluate((form: HTMLFormElement) => {
        form.requestSubmit();
        form.requestSubmit();
      });
      await expectConfirmed(page, kind);
      expect(attempts).toBe(2);
      await expect.poll(() => conversionEvents(page)).toEqual([{
        name: eventName,
        parameters: { page_location: `${baseURL}/${kind}`, page_referrer: '', send_to: 'G-1VH3KLDV9N' },
      }]);
      await expectStoredOnce(kind, email);
      await page.reload();
      expect(await conversionEvents(page)).toEqual([]);
      if (kind === 'assessment') {
        await page.goto('/assessment/thank-you');
        await expectConfirmed(page, kind);
        expect(await conversionEvents(page)).toEqual([]);
      }
    });

    test(`${kind}: lost successful response and same-ID retry`, async ({ page }) => {
      const email = `analytics-retry-${kind}-${randomUUID()}@example.com`;
      await page.goto(`/${kind}`);
      await page.getByRole('button', { name: 'Allow analytics' }).click();
      await fillForm(page, kind, email);
      const statuses: number[] = [];
      await page.route(`**/api/${kind}`, async route => {
        const response = await route.fetch();
        statuses.push(response.status());
        if (statuses.length === 1) return route.abort();
        return route.fulfill({ response });
      });
      await submitButton(page, kind).click();
      await expect(page.getByRole('status')).toContainText('We couldn’t save');
      expect(await conversionEvents(page)).toEqual([]);
      await expectStoredOnce(kind, email);
      await submitButton(page, kind).click();
      await expectConfirmed(page, kind);
      expect(statuses).toEqual([201, 200]);
      await expect.poll(() => conversionEvents(page)).toHaveLength(1);
      expect((await conversionEvents(page))[0].name).toBe(eventName);
      await expectStoredOnce(kind, email);
    });

    for (const recoverAfterRefresh of [false, true]) {
      test(`${kind}: uncertain response, ${recoverAfterRefresh ? 'refresh and manual recovery' : 'immediate verified recovery'}`, async ({ page }) => {
        const email = `analytics-recovery-${kind}-${randomUUID()}@example.com`;
        await page.goto(`/${kind}`);
        await page.getByRole('button', { name: 'Allow analytics' }).click();
        await fillForm(page, kind, email);
        await page.route(`**/api/${kind}`, async route => {
          const response = await route.fetch();
          expect(response.status()).toBe(201);
          const saved = await response.json();
          await route.fulfill({ response, status: 202, json: { status: 'checking', token: saved.token } });
        });
        if (recoverAfterRefresh) {
          await page.route('**/api/submissions/status', route => route.fulfill({ json: { status: 'checking' } }));
        }
        await submitButton(page, kind).click();
        if (recoverAfterRefresh) {
          await expect(page.getByRole('button', { name: 'Check request status' })).toBeEnabled();
          expect(await conversionEvents(page)).toEqual([]);
          await page.reload();
          await page.unroute('**/api/submissions/status');
          const check = page.getByRole('button', { name: 'Check request status' });
          await expect(check).toBeEnabled();
          await check.click();
        }
        await expectConfirmed(page, kind);
        await expect.poll(() => conversionEvents(page)).toHaveLength(1);
        expect((await conversionEvents(page))[0].name).toBe(eventName);
        await expectStoredOnce(kind, email);
      });
    }

    test(`${kind}: essential-only save and later consent emits no conversion`, async ({ page }) => {
      const email = `analytics-denied-${kind}-${randomUUID()}@example.com`;
      await page.goto(`/${kind}`);
      await page.getByRole('button', { name: 'Essential only' }).click();
      await fillForm(page, kind, email);
      await submitButton(page, kind).click();
      await expectConfirmed(page, kind);
      expect(await conversionEvents(page)).toEqual([]);
      await expectStoredOnce(kind, email);
      await page.getByRole('button', { name: 'Cookie Settings' }).click();
      await page.getByRole('checkbox', { name: 'Analytics' }).check();
      await page.getByRole('button', { name: 'Save preferences' }).click();
      expect(await conversionEvents(page)).toEqual([]);
    });

    test(`${kind}: withdrawing consent before confirmed recovery emits no conversion`, async ({ page }) => {
      const email = `analytics-withdrawn-${kind}-${randomUUID()}@example.com`;
      await page.goto(`/${kind}`);
      await page.getByRole('button', { name: 'Allow analytics' }).click();
      await fillForm(page, kind, email);
      await page.route(`**/api/${kind}`, async route => {
        const response = await route.fetch();
        const saved = await response.json();
        await route.fulfill({ response, status: 202, json: { status: 'checking', token: saved.token } });
      });
      await page.route('**/api/submissions/status', route => route.fulfill({ json: { status: 'checking' } }));
      await submitButton(page, kind).click();
      await expect(page.getByRole('button', { name: 'Check request status' })).toBeEnabled();
      expect(await conversionEvents(page)).toEqual([]);
      await page.getByRole('button', { name: 'Cookie Settings' }).click();
      await page.getByRole('checkbox', { name: 'Analytics' }).uncheck();
      await page.getByRole('button', { name: 'Save preferences' }).click();
      await page.unroute('**/api/submissions/status');
      await page.getByRole('button', { name: 'Check request status' }).click();
      await expectConfirmed(page, kind);
      expect(await conversionEvents(page)).toEqual([]);
      await expectStoredOnce(kind, email);
    });
  }
});
