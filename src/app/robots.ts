import type { MetadataRoute } from 'next';
import { publicIndexingEnabled, siteOrigin } from '@/lib/content/metadata';

export default function robots(): MetadataRoute.Robots {
  return {
    // Crawlers must be able to read the noindex directives on excluded pages.
    rules: { userAgent: '*', allow: '/' },
    ...(publicIndexingEnabled ? { sitemap: new URL('/sitemap.xml', siteOrigin).href } : {}),
  };
}
