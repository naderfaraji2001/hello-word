import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { CookieConsent } from '@/components/cookie-consent';
import { analyticsEnabled } from '@/lib/analytics/config';
import { pageMetadata, publicIndexingEnabled, siteOrigin } from '@/lib/content/metadata';
import { homeTitle, homeLead } from '@/content/navigation';
import './globals.css';

const mona = localFont({
  src: './fonts/MonaSans-Variable.woff2',
  variable: '--font-mona',
  weight: '200 900',
  display: 'swap',
  fallback: ['system-ui', 'Segoe UI', 'sans-serif'],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  robots: { index: publicIndexingEnabled, follow: publicIndexingEnabled },
  ...pageMetadata('/', homeTitle, homeLead),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const organization = {
    '@context': 'https://schema.org', '@type': 'Organization',
    name: 'Utopia Tech Solutions', url: siteOrigin,
    email: 'info@utopiats.com', telephone: '+1-949-229-8100',
    address: { '@type': 'PostalAddress', addressLocality: 'Irvine', addressRegion: 'California', addressCountry: 'US' },
  };

  return <html lang="en" dir="ltr" className={mona.variable}>
    <body>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      {children}
      <Footer />
      <CookieConsent analyticsEnabled={analyticsEnabled} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, '\\u003c') }} />
    </body>
  </html>;
}
