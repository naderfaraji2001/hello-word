import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

test('inactive LinkedIn marketing preference stays separate from analytics and sends no requests', async ({ page }) => {
  test.skip(process.env.ANALYTICS_ENABLED !== 'true', 'Start the test site with ANALYTICS_ENABLED=true.');
  const linkedinRequests: string[] = [];
  await page.route(url => /(?:^|\.)(linkedin\.com|licdn\.com)$/.test(url.hostname), route => {
    linkedinRequests.push(route.request().url());
    return route.abort();
  });
  await page.route('https://www.googletagmanager.com/gtag/js?*', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  const categories = () => page.evaluate(() => JSON.parse(localStorage.getItem('utopia-cookie-consent-v1')!).categories);
  await page.goto('/');
  expect(linkedinRequests).toEqual([]);
  await page.getByRole('button', { name: 'Allow analytics' }).click();
  expect(await categories()).toMatchObject({ analytics: true, marketing: false });
  await page.getByRole('button', { name: 'Cookie Settings' }).click();
  await page.getByRole('checkbox', { name: 'Marketing' }).check();
  await page.getByRole('button', { name: 'Save preferences' }).click();
  expect(await categories()).toMatchObject({ analytics: true, marketing: true });
  await page.locator('.home-hero').getByRole('link', { name: 'Request an assessment' }).click();
  await expect(page).toHaveURL('/assessment');
  await page.getByRole('button', { name: 'Cookie Settings' }).click();
  await page.getByRole('checkbox', { name: 'Marketing' }).uncheck();
  await page.getByRole('button', { name: 'Save preferences' }).click();
  expect(await categories()).toMatchObject({ analytics: true, marketing: false });
  expect(linkedinRequests).toEqual([]);
});

test('checklist downloads from assessment and lab guide with a separate consented event', async ({ page, baseURL }) => {
  test.skip(process.env.ANALYTICS_ENABLED !== 'true', 'Start the test site with ANALYTICS_ENABLED=true.');
  await page.route('https://www.googletagmanager.com/gtag/js?*', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  const downloads = () => page.evaluate(() => Reflect.get(window, 'dataLayer')?.flatMap((entry: IArguments) => {
    const [command, name, parameters] = Array.from(entry);
    return command === 'event' && name === 'lab_handoff_checklist_download' ? [parameters] : [];
  }) ?? []);
  await page.goto('/assessment');
  await page.getByRole('button', { name: 'Essential only' }).click();
  const link = page.getByRole('link', { name: 'Download the lab handoff checklist (PDF)' });
  const first = page.waitForEvent('download');
  await link.click();
  expect((await first).suggestedFilename()).toBe('lab-handoff-checklist.pdf');
  expect(await downloads()).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/resources/lis-emr-billing-handoffs?utm_source=linkedin&utm_medium=social&utm_campaign=qa&utm_content=checklist_qa&receipt=private-token');
  await page.getByRole('button', { name: 'Cookie Settings' }).click();
  await page.getByRole('checkbox', { name: 'Analytics' }).check();
  await page.getByRole('button', { name: 'Save preferences' }).click();
  const second = page.waitForEvent('download');
  await link.click();
  const file = await second;
  expect(file.suggestedFilename()).toBe('lab-handoff-checklist.pdf');
  expect((await readFile(await file.path())).subarray(0, 5).toString()).toBe('%PDF-');
  await expect.poll(downloads).toEqual([expect.objectContaining({
    page_location: baseURL + '/resources/lis-emr-billing-handoffs',
    file_name: 'lab-handoff-checklist.pdf', post_id: 'checklist_qa',
  })]);
  expect(JSON.stringify(await downloads())).not.toContain('private-token');
});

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

const guide = '/resources/lis-emr-billing-handoffs';
const campaignLink = (post: string, medium = 'social') =>
  `?utm_source=linkedin&utm_medium=${medium}&utm_campaign=lab_workflows&utm_content=${post}&receipt=private-token#private-fragment`;

async function expectCampaignRow(kind: FormKind, email: string, post?: string, medium = 'social') {
  const dir = process.env.PLAYWRIGHT_LEADS_DIR ?? 'data/local/review-3077';
  const rows = (await readFile(`${dir}/${kind}-submissions.jsonl`, 'utf8')).trim().split('\n').map(line => JSON.parse(line));
  const matches = rows.filter(row => row.payload.workEmail === email);
  expect(matches).toHaveLength(1);
  const row = matches[0];
  const values = post ? ['linkedin', medium, 'lab_workflows', post, ''] : ['', '', '', '', ''];
  expect(row.row.slice(kind === 'assessment' ? 23 : 15, kind === 'assessment' ? 28 : 20)).toEqual(values);
  if (post) expect(row.payload.utm).toEqual({source:'linkedin',medium,campaign:'lab_workflows',content:post});
  else expect(row.payload.utm).toBeUndefined();
}

async function pageCampaigns(page: Page) {
  return page.evaluate(() => Reflect.get(window, 'dataLayer')?.flatMap((entry: IArguments) => {
    const [command, name, parameters] = Array.from(entry);
    return command === 'event' && name === 'page_view' ? [parameters] : [];
  }) ?? []);
}

test.describe('campaign attribution', () => {
  test.beforeEach(async ({ page, baseURL }) => {
    test.skip(process.env.ANALYTICS_ENABLED !== 'true', 'Start the test site with ANALYTICS_ENABLED=true.');
    expect(new URL(baseURL!).hostname).toBe('127.0.0.1');
    await page.route('https://www.googletagmanager.com/gtag/js?*', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  });

  for (const kind of ['assessment', 'contact'] as const) {
    const post = kind === 'assessment' ? 'nader_post_01' : 'nader_paid_02';
    const medium = kind === 'assessment' ? 'social' : 'paid_social';
    test(`${kind}: guide to form preserves the consented post in analytics and the saved row`, async ({ page, baseURL }) => {
      const email = `utm-${kind}-${randomUUID()}@example.com`;
      await page.goto(guide + campaignLink(post, medium));
      expect(await page.evaluate(() => sessionStorage.getItem('utopia-campaign-v1'))).toBeNull();
      await page.getByRole('button', { name: 'Allow analytics' }).click();
      await expect.poll(() => pageCampaigns(page)).toEqual([expect.objectContaining({
        page_location: baseURL + guide, campaign_source:'linkedin',campaign_medium:medium,
        campaign_name:'lab_workflows',campaign_content:post,post_id:post,
      })]);
      await page.getByRole('banner').getByRole('link', { name: 'Utopia Tech home' }).click();
      await expect(page).toHaveURL('/');
      if (kind === 'assessment') {
        await page.getByRole('main').getByRole('link', { name: 'Request an assessment', exact: true }).first().click();
      } else {
        await page.locator('footer').getByRole('link', { name: 'Contact', exact: true }).first().click();
      }
      await expect(page).toHaveURL('/' + kind);
      await fillForm(page, kind, email);
      await submitButton(page, kind).click();
      await expectConfirmed(page, kind);
      await expect.poll(() => conversionEvents(page)).toEqual([{
        name: kind + '_form_submitted',
        parameters: expect.objectContaining({page_location:baseURL+'/'+kind,campaign_source:'linkedin',
          campaign_medium:medium,campaign_content:post,post_id:post,send_to:'G-1VH3KLDV9N'}),
      }]);
      await expectCampaignRow(kind, email, post, medium);
    });
  }

  test('new valid campaign replaces the old one; invalid and unrelated queries cannot overwrite it', async ({page,baseURL}) => {
    const email = `utm-replace-${randomUUID()}@example.com`;
    await page.goto(guide + campaignLink('nader_post_01'));
    await page.getByRole('button',{name:'Allow analytics'}).click();
    await expect.poll(()=>pageCampaigns(page)).toEqual([expect.objectContaining({post_id:'nader_post_01'})]);
    await page.goto(guide + campaignLink('nader_post_02','paid_social'));
    await expect.poll(()=>pageCampaigns(page)).toEqual([expect.objectContaining({post_id:'nader_post_02'})]);
    await page.goto('/contact?utm_source=linkedin&utm_medium=social&utm_campaign=lab_workflows&utm_content=someone%40example.com&other=private');
    await expect.poll(()=>pageCampaigns(page)).toEqual([expect.objectContaining({page_location:baseURL+'/contact',post_id:'nader_post_02'})]);
    await fillForm(page,'contact',email);
    await submitButton(page,'contact').click();
    await expectConfirmed(page,'contact');
    await expectCampaignRow('contact',email,'nader_post_02','paid_social');
  });

  for(const scenario of ['direct','denied','withdrawn'] as const) {
    test(`${scenario} contact request has blank campaign columns`, async ({page}) => {
      const email=`utm-${scenario}-${randomUUID()}@example.com`;
      await page.goto(scenario==='direct' ? '/contact' : guide+campaignLink('nader_post_01'));
      await page.getByRole('button',{name:scenario==='denied'?'Essential only':'Allow analytics'}).click();
      if(scenario==='withdrawn'){
        await expect.poll(()=>pageCampaigns(page)).toEqual([expect.objectContaining({post_id:'nader_post_01'})]);
        await page.getByRole('button',{name:'Cookie Settings'}).click();
        await page.getByRole('checkbox',{name:'Analytics'}).uncheck();
        await page.getByRole('button',{name:'Save preferences'}).click();
      }
      if(scenario!=='direct')await page.goto('/contact');
      expect(await page.evaluate(()=>sessionStorage.getItem('utopia-campaign-v1'))).toBeNull();
      await fillForm(page,'contact',email);
      await submitButton(page,'contact').click();
      await expectConfirmed(page,'contact');
      await expectCampaignRow('contact',email);
      if(scenario==='direct'){
        await expect.poll(()=>conversionEvents(page)).toHaveLength(1);
        expect((await conversionEvents(page))[0].parameters).not.toHaveProperty('post_id');
      }else expect(await conversionEvents(page)).toEqual([]);
    });
  }

  test('lost response and new campaign do not change the original attempt attribution', async ({page}) => {
    const email=`utm-retry-${randomUUID()}@example.com`;
    await page.goto('/contact'+campaignLink('nader_post_01'));
    await page.getByRole('button',{name:'Allow analytics'}).click();
    await expect.poll(()=>pageCampaigns(page)).toEqual([expect.objectContaining({post_id:'nader_post_01'})]);
    await fillForm(page,'contact',email);
    await page.route('**/api/contact',async route=>{
      const response=await route.fetch();
      expect(response.status()).toBe(201);
      await route.abort();
    });
    await submitButton(page,'contact').click();
    await expect(page.getByRole('status')).toContainText('We couldn’t save');
    await page.unroute('**/api/contact');
    await page.goto('/contact'+campaignLink('nader_post_02'));
    await expect.poll(()=>pageCampaigns(page)).toEqual([expect.objectContaining({post_id:'nader_post_02'})]);
    await fillForm(page,'contact',email);
    const duplicate=page.waitForResponse(r=>r.url().endsWith('/api/contact')&&r.status()===200);
    await submitButton(page,'contact').click();
    await duplicate;
    await expectConfirmed(page,'contact');
    await expect.poll(()=>conversionEvents(page)).toEqual([{name:'contact_form_submitted',parameters:expect.objectContaining({post_id:'nader_post_01'})}]);
    await expectCampaignRow('contact',email,'nader_post_01');
  });

  test('withdrawal before retry removes UTM from the request but preserves the saved lead', async ({page}) => {
    const email=`utm-withdraw-retry-${randomUUID()}@example.com`;
    await page.goto('/contact'+campaignLink('nader_post_01'));
    await page.getByRole('button',{name:'Allow analytics'}).click();
    await expect.poll(()=>pageCampaigns(page)).toEqual([expect.objectContaining({post_id:'nader_post_01'})]);
    await fillForm(page,'contact',email);
    let id:string;
    await page.route('**/api/contact',async route=>{
      const payload=route.request().postDataJSON();
      id=payload.submissionId;
      expect(payload.utm.content).toBe('nader_post_01');
      const response=await route.fetch();
      expect(response.status()).toBe(201);
      await route.abort();
    });
    await submitButton(page,'contact').click();
    await expect(page.getByRole('status')).toContainText('We couldn’t save');
    await page.unroute('**/api/contact');
    await page.getByRole('button',{name:'Cookie Settings'}).click();
    await page.getByRole('checkbox',{name:'Analytics'}).uncheck();
    await page.getByRole('button',{name:'Save preferences'}).click();
    await page.route('**/api/contact',async route=>{
      const payload=route.request().postDataJSON();
      expect(payload.submissionId).toBe(id);
      expect(payload.utm).toBeUndefined();
      await route.continue();
    });
    const duplicate=page.waitForResponse(r=>r.url().endsWith('/api/contact')&&r.status()===200);
    await submitButton(page,'contact').click();
    await duplicate;
    await expectConfirmed(page,'contact');
    expect(await conversionEvents(page)).toEqual([]);
    await expectCampaignRow('contact',email,'nader_post_01');
  });

  test('expired campaign is removed without being renewed on form submission', async ({page}) => {
    const email=`utm-expired-${randomUUID()}@example.com`;
    await page.goto('/contact'+campaignLink('nader_post_01'));
    await page.getByRole('button',{name:'Allow analytics'}).click();
    await expect.poll(()=>pageCampaigns(page)).toEqual([expect.objectContaining({post_id:'nader_post_01'})]);
    await page.evaluate(()=>{
      const value=JSON.parse(sessionStorage.getItem('utopia-campaign-v1')!);
      value.capturedAt=Date.now()-25*60*60*1000;
      sessionStorage.setItem('utopia-campaign-v1',JSON.stringify(value));
    });
    await fillForm(page,'contact',email);
    await submitButton(page,'contact').click();
    await expectConfirmed(page,'contact');
    await expectCampaignRow('contact',email);
    await expect.poll(()=>conversionEvents(page)).toHaveLength(1);
    expect((await conversionEvents(page))[0].parameters).not.toHaveProperty('post_id');
    expect(await page.evaluate(()=>sessionStorage.getItem('utopia-campaign-v1'))).toBeNull();
  });
});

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
