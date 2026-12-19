import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { caseHref, caseStudies } from '../../src/app/case-studies/case-studies';
import pages from '../../src/content/pages.json';

const assessmentHeading = 'We received your assessment request.';
const invalidReceipt = 'We couldn’t confirm a request from this link.';
const submitLabel = 'Submit assessment request';
const publicOrigin = 'https://www.utopiats.com';
const routes = [
  ...pages.filter(page => page.route.startsWith('/') && !page.route.startsWith('/case-studies/')).map(page => page.route),
  ...caseStudies.map(caseHref),
  '/solutions-work', '/legal/privacy-policy', '/legal/cookie-policy', '/legal/terms-conditions',
];

test.beforeEach(async ({ page, baseURL }) => {
  expect(new URL(baseURL!).hostname).toBe('127.0.0.1');
  await page.addInitScript(() => {
    localStorage.setItem('utopia-cookie-consent-v1', JSON.stringify({
      version: 1, categories: { essential: true }, decidedAt: new Date().toISOString(),
    }));
  });
});

async function fillDetails(page: Page, email: string) {
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Synthetic QA');
  await page.getByRole('textbox', { name: 'Organization', exact: true }).fill('Synthetic Utopia QA Organization');
  await page.getByLabel('Work email').fill(email);
  await page.getByLabel(/I agree that Utopia Tech/).check();
}

async function assertStored(type: 'assessment' | 'contact', email: string, expected: Record<string, unknown> = {}) {
  const dir = process.env.PLAYWRIGHT_LEADS_DIR ?? 'data/local/review-3077';
  const lines = (await readFile(`${dir}/${type}-submissions.jsonl`, 'utf8')).trim().split('\n');
  const matches = lines.map(line => JSON.parse(line)).filter(record => record.payload.workEmail === email);
  expect(matches).toHaveLength(1);
  expect(matches[0].type).toBe(type);
  expect(matches[0].payload).toMatchObject(expected);
  expect(matches[0].row).toContain(email);
}

test('all 53 pages return English, left-to-right HTML and route-specific social metadata', async ({ request }) => {
  expect(routes).toHaveLength(53);
  const titles = new Set<string>();
  for (const route of routes) {
    const response = await request.get(route);
    expect(response.status(), route).toBe(200);
    const html = await response.text();
    expect(html, route).toContain('lang="en" dir="ltr"');
    expect(html, route).toContain('noindex, nofollow');
    expect(response.headers()['x-robots-tag'], route).toContain('noindex');
    const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
    expect(canonical, route).toBeTruthy();
    const expectedUrl = new URL(route, publicOrigin).href;
    expect(new URL(canonical!).href, route).toBe(expectedUrl);
    const shareUrl = html.match(/property="og:url" content="([^"]+)"/)?.[1];
    expect(shareUrl, route).toBeTruthy();
    expect(new URL(shareUrl!).href, route).toBe(expectedUrl);
    expect(html, route).toContain('property="og:description"');
    expect(html, route).toContain('name="twitter:description"');
    expect(html, route).toContain('/media/utopia-social.png');
    expect(html, route).not.toMatch(/\p{Script=Arabic}|Vertex Consulting|Book a consultation|Attribution: pending|Internal client association/u);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    expect(title, route).toBeTruthy();
    titles.add(title!);
  }
  expect(titles.size).toBe(routes.length);
  const og = await request.get('/media/utopia-social.png');
  expect(og.ok()).toBe(true);
  expect(og.headers()['content-type']).toContain('image/png');
});

test('historical URLs return real 404s, the alias redirects, and sitemap matches the inventory', async ({ request }) => {
  for (const route of ['/not-a-utopia-page', '/services', '/blog', '/case-studies/aws-audit', '/case-studies/godaddy-migration', '/case-studies/lab-group-mobile-bi', '/legal/missing']) {
    const response = await request.get(route);
    expect(response.status(), route).toBe(404);
    expect(await response.text()).toContain('Return to the homepage');
  }
  const redirect = await request.get('/solutions/patient-engagement', { maxRedirects: 0 });
  expect(redirect.status()).toBe(308);
  expect(redirect.headers().location).toBe('/products/behavioral-health-application');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Allow: /');
  expect(robots).not.toContain('Disallow: /');
  expect(robots).not.toContain('Sitemap:');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]).sort())
    .toEqual(routes.filter(route => route !== '/assessment/thank-you').map(route => new URL(route, publicOrigin).href).sort());
  const direct = await request.get('/assessment/thank-you');
  expect(await direct.text()).toContain(invalidReceipt);
});

test('legacy case URLs redirect once to their corresponding case studies', async ({ request }) => {
  const oldSlugsByCase = [
    [1, 'saving-40-plus-staff-hours-a-week-by-connecting-lab-and-billing-systems'],
    [2, 'building-20-lab-interfaces-in-two-months'],
    [4, 'cutting-microsoft-365-licensing-costs-by-47-percent'],
    [16, 'cutting-cloud-hosting-costs-by-48-percent'],
    [17, 'shrinking-lab-system-storage-by-56-percent'],
  ] as const;
  for (const [number, oldSlug] of oldSlugsByCase) {
    const study = caseStudies.find(item => item.number === number)!;
    const expected = caseHref(study);
    const redirect = await request.get('/case-studies/' + oldSlug, { maxRedirects: 0 });
    expect(redirect.status()).toBe(308);
    expect(redirect.headers().location).toBe(expected);
    const destination = await request.get(expected, { maxRedirects: 0 });
    expect(destination.status()).toBe(200);
    expect(await destination.text()).toContain(study.title);
  }
});

test('desktop and mobile journeys reach the right pages and restore focus', async ({ page }) => {
  await page.goto('/');
  const home = page.getByRole('main');
  await expect(home.getByRole('heading', { level: 1 })).toContainText('specialty healthcare');
  await expect(home.locator('.home-audience')).toContainText('medical laboratories, behavioral health, and rehab & addiction treatment centers');
  await expect(home.getByRole('link', { name: 'Request an assessment' }).first()).toHaveAttribute('href', '/assessment');
  await expect(home.getByRole('link', { name: 'View case studies', exact: true })).toHaveAttribute('href', '/case-studies');
  await home.getByRole('link', { name: 'Explore services', exact: true }).click();
  await page.getByRole('link', { name: /Healthcare integrations.*Explore service/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('laboratory, clinical and billing');
  await page.getByRole('link', { name: /Read the case study: Connecting a BioFire instrument/ }).click();
  await expect(page.getByRole('main').getByRole('link', { name: 'Healthcare integrations', exact: true })).toBeVisible();
  const desktopNav = page.getByRole('navigation', { name: 'Main navigation' });
  const industries = desktopNav.getByRole('button', { name: 'Industries' });
  await industries.click();
  await expect(desktopNav.getByRole('link', { name: 'All industries' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(industries).toBeFocused();
  await expect(industries).toHaveAttribute('aria-expanded', 'false');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const mobile = page.getByRole('button', { name: 'Open menu' });
  await mobile.click();
  await expect(page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Home' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(mobile).toBeFocused();
  await mobile.click();
  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Case Studies' }).click();
  await expect(page).toHaveURL('/case-studies');
  await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toHaveCount(0);
});

test('assessment keeps three steps, validates conditional answers, restores the draft, and persists once', async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const email = `assessment-${randomUUID()}@example.com`;
  await page.goto('/assessment');
  const form = page.locator('#assessment-form');
  const next = form.getByRole('button', { name: 'Continue', exact: true });
  await next.click();
  await expect(form.getByText('Check the highlighted fields to continue.')).toHaveCount(0);
  const organizationType = form.getByLabel('What type of organization do you work with?');
  await expect(organizationType).toBeFocused();
  await expect(organizationType).toHaveAttribute('aria-invalid', 'true');
  await expect(organizationType).toHaveAccessibleDescription('Choose your organization type.');
  await expect(form.getByText('Choose at least one challenge.', { exact: true })).toBeVisible();
  await expect(form.getByText('Choose how many locations you operate.', { exact: true })).toBeVisible();
  await organizationType.selectOption('other');
  await form.getByLabel('What type of organization?').fill('Synthetic organization type');
  await form.getByRole('button', { name: 'What are your main challenges?' }).click();
  await page.getByRole('checkbox', { name: 'Systems that do not connect' }).check();
  await page.getByRole('checkbox', { name: 'Too much manual work' }).check();
  await page.getByRole('checkbox', { name: 'Limited reporting' }).click();
  await expect(page.locator('.multi-options').getByRole('status')).toContainText('choose up to two');
  await page.keyboard.press('Escape');
  await form.getByRole('button', { name: 'Remove Too much manual work' }).click();
  await form.getByLabel('How many locations do you operate?').selectOption('2_5');
  await page.reload();
  await expect(form.getByRole('status')).toContainText('unfinished request has been restored');
  await expect(form.getByLabel('What type of organization?')).toHaveValue('Synthetic organization type');
  await next.click();
  await expect(form.getByRole('heading', { name: 'Your priorities' })).toBeFocused();
  await form.getByLabel('What would you most like to improve in the next six months?').fill('Synthetic review of how our lab information is transferred to billing.');
  await form.getByRole('button', { name: 'Which systems need to work better together? (optional)' }).click();
  await page.getByRole('checkbox', { name: 'Other', exact: true }).check();
  await page.getByRole('checkbox', { name: 'Not sure yet' }).check();
  await expect(page.getByRole('checkbox', { name: 'Other', exact: true })).not.toBeChecked();
  await page.getByRole('checkbox', { name: 'Other', exact: true }).check();
  await page.getByRole('button', { name: 'Done' }).focus();
  await page.keyboard.press('Enter');
  await expect(form.getByRole('heading', { name: 'Your priorities' })).toBeVisible();
  await form.getByLabel('Which other systems?').fill('Synthetic billing interface');
  await form.getByLabel('What is your biggest operational concern? (optional)').selectOption('other');
  await form.getByLabel('Tell us about the concern').fill('Synthetic concern');
  await form.getByLabel('When would you like to address this?').selectOption('exploring');
  await form.getByRole('button', { name: 'Back' }).click();
  await expect(form.getByRole('heading', { name: 'Your organization' })).toBeFocused();
  await next.click();
  await expect(form.getByLabel('Which other systems?')).toHaveValue('Synthetic billing interface');
  await next.click();
  await fillDetails(page, 'invalid-email');
  const workEmail = form.getByLabel('Work email');
  await form.getByRole('button', { name: submitLabel }).click();
  await expect(form.getByText('Check the highlighted fields to continue.')).toHaveCount(0);
  await expect(workEmail).toBeFocused();
  await expect(workEmail).toHaveAttribute('aria-invalid', 'true');
  await expect(workEmail).toHaveAccessibleDescription('Enter a valid email address.');
  await workEmail.fill(email);
  await form.getByText('Review your answers', { exact: true }).click();
  await expect(form.getByText('Synthetic concern', { exact: true })).toBeVisible();
  const response = page.waitForResponse(result => result.url().endsWith('/api/assessment') && result.status() === 201);
  await form.getByRole('button', { name: submitLabel }).click();
  await response;
  await expect(page.getByRole('heading', { name: assessmentHeading })).toBeVisible();
  await expect(page.locator('#assessment-form')).toBeFocused();
  expect(await page.evaluate(() => sessionStorage.getItem('utopia-assessment-v1'))).toBeNull();
  await assertStored('assessment', email, { organizationType: 'other', locations: '2_5', topChallenges: ['disconnected_systems'], systems: ['other'], systemsOther: 'Synthetic billing interface' });
  await page.goto('/assessment/thank-you');
  await expect(page.getByRole('heading', { name: assessmentHeading })).toBeVisible();
  await context.clearCookies();
  await page.goto('/assessment/thank-you?receipt=invalid');
  await expect(page.getByRole('heading', { name: invalidReceipt })).toBeVisible();
});

test('assessment recovers from temporary failure and checks an uncertain write before confirming', async ({ page }) => {
  const email = `recovery-${randomUUID()}@example.com`;
  await page.addInitScript(address => sessionStorage.setItem('utopia-assessment-v1', JSON.stringify({
    version: 1, values: {
      organizationType: 'laboratory', topChallenges: ['manual_work'], locations: '1',
      sixMonthGoal: 'Synthetic test of confirmation recovery.', timeline: 'exploring',
    },
  })), email);
  await page.goto('/assessment');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await fillDetails(page, email);
  const submit = page.getByRole('button', { name: submitLabel });
  await page.route('**/api/assessment', route => route.fulfill({ status: 503, json: { code: 'STORAGE_UNAVAILABLE' } }));
  await submit.click();
  await expect(page.getByRole('status')).toContainText('We couldn’t save your request');
  await expect(page.getByLabel('Work email')).toHaveValue(email);
  await expect(page.getByRole('heading', { name: assessmentHeading })).toHaveCount(0);
  await page.unroute('**/api/assessment');
  await page.route('**/api/assessment', async route => {
    const response = await route.fetch();
    expect(response.status()).toBe(201);
    const saved = await response.json();
    await route.fulfill({ response, status: 202, json: { status: 'checking', token: saved.token } });
  });
  await page.route('**/api/submissions/status', route => route.fulfill({ json: { status: 'checking' } }));
  await submit.click();
  await expect(page.getByRole('status')).toContainText('checking whether');
  await expect(submit).toBeDisabled();
  await expect(page.getByRole('heading', { name: assessmentHeading })).toHaveCount(0);
  await page.unroute('**/api/submissions/status');
  await page.getByRole('button', { name: 'Check request status' }).click();
  await expect(page.getByRole('heading', { name: assessmentHeading })).toBeVisible();
  await assertStored('assessment', email);
});

test('assessment clears a draft and omits hidden system answers', async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('utopia-assessment-v1', JSON.stringify({
      version: 1, values: { organizationType: 'laboratory', topChallenges: ['it_security'], locations: '1', systems: ['other'], systemsOther: 'Hidden synthetic value' },
    }));
  });
  await page.goto('/assessment');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Which systems need to work better together? (optional)' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear draft' }).click();
  await expect(page.getByRole('status')).toContainText('Your draft has been cleared.');
  await expect(page.getByLabel('What type of organization do you work with?')).toHaveValue('');
  expect(await page.evaluate(() => sessionStorage.getItem('utopia-assessment-v1'))).toBeNull();
});

test('contact prefills intents, shows recoverable errors and confirms a matching local write', async ({ page }) => {
  for (const [intent, stored] of [['project', 'project'], ['advisory', 'advisory'], ['ai-agent', 'lab-assistant'], ['patient-engagement', 'patient-engagement'], ['products', 'products'], ['partnership', 'partnership']]) {
    await page.goto('/contact?intent=' + intent);
    await expect(page.getByLabel('Topic')).toHaveValue(stored);
  }
  const email = `contact-${randomUUID()}@example.com`;
  await fillDetails(page, email);
  await page.getByLabel('How can we help?').fill('Synthetic inquiry about a billing integration partnership.');
  const submit = page.getByRole('button', { name: 'Send your message' });
  await page.route('**/api/contact', route => route.fulfill({ status: 429, json: { code: 'RATE_LIMITED' } }));
  await submit.click();
  await expect(page.getByRole('status')).toContainText('too many requests');
  await expect(page.getByLabel('Work email')).toHaveValue(email);
  await page.unroute('**/api/contact');
  await submit.click();
  await expect(page.getByRole('status')).toContainText('We received your message.');
  await assertStored('contact', email, { intent: 'partnership' });
});

test('local API rejects a foreign origin and saves a same-ID retry only once', async ({ request, baseURL }) => {
  const email = `api-${randomUUID()}@example.com`;
  const data = {
    schemaVersion: '1', submissionId: randomUUID(), sourcePath: '/contact',
    name: 'Synthetic QA', organization: 'Synthetic organization', workEmail: email,
    intent: 'project', message: 'Synthetic project inquiry for testing.', contactConsent: true,
  };
  const endpoint = '/api/contact';
  expect((await request.post(endpoint, { data, headers: { origin: 'https://example.invalid' } })).status()).toBe(403);
  const headers = { origin: baseURL! };
  const saved = await request.post(endpoint, { data, headers });
  expect(saved.status()).toBe(201);
  expect((await request.post(endpoint, { data, headers })).status()).toBe(200);
  expect((await request.post(endpoint, { data: { ...data, message: 'Changed synthetic project message' }, headers })).status()).toBe(409);
  await assertStored('contact', email);
});

test('mobile and desktop route families have no horizontal page scroll', async ({ page }) => {
  for (const width of [320, 390, 767, 768, 1023, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ['/', '/solutions', '/solutions-work', '/industries/laboratories', '/case-studies', caseHref(caseStudies[17]), '/assessment', '/contact', '/products/ai-agent', '/about', '/legal/cookie-policy']) {
      await page.goto(route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} at ${width}px`).toBe(true);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }
  }
});

test('automated accessibility checks for representative public routes and keyboard skip link', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const route of ['/', '/solutions', '/case-studies', caseHref(caseStudies[17]), '/assessment', '/contact', '/products/ai-agent', '/legal/privacy-policy']) {
    await page.goto(route);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(result.violations.map(violation => ({ id: violation.id, targets: violation.nodes.map(node => node.target) })), route).toEqual([]);
  }
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
});
