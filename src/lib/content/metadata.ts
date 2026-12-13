import type { Metadata } from 'next';

export const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export function pageMetadata(path: string, title: string, description: string, type: 'website' | 'article' = 'website'): Metadata {
  const shareTitle = title.endsWith('Utopia Tech') ? title : `${title} | Utopia Tech`;
  const images = [{ url: '/media/utopia-social.png', width: 1200, height: 630, alt: 'Utopia Tech Solutions' }];
  return {
    title: shareTitle,
    description,
    alternates: { canonical: path },
    openGraph: { title: shareTitle, description, url: path, siteName: 'Utopia Tech', locale: 'en_US', type, images },
    twitter: { card: 'summary_large_image', title: shareTitle, description, images },
  };
}
