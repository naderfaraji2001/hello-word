import { caseHref, caseStudies } from '@/app/case-studies/case-studies';
import { legalDocuments } from '@/content/legal';
import { siteOrigin } from '@/lib/content/metadata';
import { records } from '@/lib/content/repository';

export default function sitemap() {
  const routes = records.filter(record => record.route.startsWith('/') && !record.route.startsWith('/case-studies/') && record.route !== '/assessment/thank-you').map(record => record.route);
  return [
    ...routes,
    '/solutions-work',
    ...caseStudies.map(caseHref),
    ...Object.keys(legalDocuments).map(slug => '/legal/' + slug),
  ].map(route => ({ url: new URL(route, siteOrigin).href }));
}
