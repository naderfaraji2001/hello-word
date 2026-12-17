import type { Metadata } from 'next';

// Preview and production builds both identify the public www URL as canonical.
export const siteOrigin = 'https://www.utopiats.com';
export const publicIndexingEnabled = process.env.VERCEL_ENV === 'production'
  && process.env.UTOPIA_LOCAL_REVIEW !== '1';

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
