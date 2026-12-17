'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { ANALYTICS_COOKIES, GOOGLE_ANALYTICS_ID } from '@/lib/analytics/config';
import { cleanReferrer, disableKey, getAllowedTag, type AnalyticsWindow } from '@/lib/analytics/events';

export function setAnalyticsPermission(allowed: boolean) {
  (window as AnalyticsWindow)[disableKey] = !allowed;
  if (allowed) return;

  for (const name of ANALYTICS_COOKIES) {
    document.cookie = `${name}=; Max-Age=0; Path=/`;
  }
}

export function GoogleAnalytics({ allowed }: { allowed: boolean }) {
  const pathname = usePathname();
  const previousPage = useRef('');

  useEffect(() => {
    if (!allowed) {
      previousPage.current = '';
      return;
    }

    const pageLocation = `${window.location.origin}${pathname}`;
    if (pageLocation === previousPage.current) return;

    const pageReferrer = previousPage.current || cleanReferrer();
    const pageParameters = { page_location: pageLocation, page_referrer: pageReferrer };

    const gtag = getAllowedTag(pageParameters);
    if (!gtag) return;
    gtag('set', pageParameters);
    gtag('event', 'page_view', { ...pageParameters, send_to: GOOGLE_ANALYTICS_ID });
    previousPage.current = pageLocation;
  }, [allowed, pathname]);

  return allowed ? <Script
    id="utopia-google-analytics"
    src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`}
    strategy="afterInteractive"
  /> : null;
}
