import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import pages from '../src/content/pages.json';
import { services, products } from '../src/content/site';
import { caseHref, caseStudies } from '../src/app/case-studies/case-studies';
import { legalDocuments } from '../src/content/legal';
import { caseStudyArt } from '../src/content/archive-case-art';
import { companyEditorialArt, homeInsightArt, industryArt, menuEditorialArt, productEditorialArt, serviceArt } from '../src/content/editorial-art';

const records = pages.filter(page => page.route.startsWith('/') && !page.route.startsWith('/case-studies/'));
const routes = [
  ...records.map(page => page.route),
  ...caseStudies.map(caseHref),
  ...Object.keys(legalDocuments).map(slug => '/legal/' + slug),
  '/solutions-work',
];
assert.equal(routes.length, new Set(routes).size, 'Public routes are unique');
assert.equal(routes.length, 53);
assert.equal(caseStudies.length, 21);
assert.equal(caseStudies.filter(study => study.status === 'In development').length, 3);
assert.equal(caseStudies.filter(study => study.status === 'Intended benefits').length, 1);
assert.equal(services.length, 5);
assert.equal(products.length, 2);
assert.equal(records.filter(page => page.route.startsWith('/industries/')).length, 3);
assert.equal(records.filter(page => page.route.startsWith('/resources/')).length, 3);
assert(!routes.includes('/solutions/patient-engagement'), 'The legacy product URL must redirect');

for (const page of records) {
  assert(page.seoTitle && page.description, 'Missing metadata for ' + page.route);
  if (page.route.startsWith('/resources/')) assert(page.body.length >= 1000, 'Incomplete article ' + page.route);
  assert(!/\p{Script=Arabic}|Internal client association|Attribution: pending|Source: S\d|Show the actual/u.test(page.body), 'Editorial leak ' + page.route);
}
for (const service of services) assert(serviceArt[service.slug], 'Missing service artwork ' + service.slug);
for (const { route } of records) {
  if (route.startsWith('/industries/')) assert(industryArt[route], 'Missing industry artwork ' + route);
  if (route.startsWith('/resources/')) assert(homeInsightArt[route], 'Missing guide artwork ' + route);
}
for (const catalog of [serviceArt, industryArt, homeInsightArt, menuEditorialArt, productEditorialArt, companyEditorialArt]) {
  for (const art of Object.values(catalog)) {
    assert(art.alt.trim() && art.width && art.height && existsSync('public' + art.src), 'Invalid editorial artwork ' + art.src);
  }
}
const archiveImages = new Set<string>();
for (const study of caseStudies) {
  const art = caseStudyArt[study.slug];
  assert(art?.alt && existsSync('public' + art.src), 'Missing case study artwork for ' + study.slug);
  assert(!archiveImages.has(art.src), 'Duplicate archive artwork ' + art.src);
  archiveImages.add(art.src);
  assert(study.challenge && study.solutionText && study.outcomes.length && study.services.length && study.categories.length, study.slug);
  assert(!/\p{Script=Arabic}|\d+%|\$\d/u.test([study.title, study.challenge, study.solutionText, ...study.outcomes].join(' ')), 'Unreviewed case copy ' + study.slug);
  for (const related of study.related) assert(caseStudies.some(item => item.number === related), 'Missing related case for ' + study.slug);
}

const media = ['utopia-header-dark.png', 'utopia-header-color.png', 'utopia-footer-wordmark.png', 'utopia-social.png', 'hero-operations-overhead.webp', 'founder.webp', 'event.webp',
  'products/app-board-1.png', 'products/app-board-2.png', 'products/app-board-3.png',
  'products/behavioral-health-showcase.webp', 'products/ai-agent.png'];
for (const path of media) assert(existsSync('public/media/' + path), 'Missing public asset ' + path);
assert(existsSync('src/app/fonts/MonaSans-Variable.woff2') && existsSync('src/app/fonts/OFL.txt'), 'Missing local font or license');

const inventoryPath = process.argv[2];
if (inventoryPath) {
  const inventory = readFileSync(inventoryPath, 'utf8').split(/\r?\n/)
    .map(line => line.split(',')).filter(([, , status]) => status === 'live-200').map(([, route]) => route);
  assert.deepEqual([...routes].sort(), inventory.sort(), 'Public routes differ from the supplied route inventory');
}
console.log('PASS: 53 public routes, 21 cases, 5 service details, 3 industry details, 2 products, 3 guides, and required assets.');
