'use client';

import Script from 'next/script';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { ANALYTICS_COOKIES, GOOGLE_ANALYTICS_ID } from '@/lib/analytics/config';
import { cleanReferrer, disableKey, getAllowedTag, type AnalyticsWindow } from '@/lib/analytics/events';
import { captureAttribution, clearAttribution } from '@/lib/analytics/attribution';
import { campaignEventParameters } from '@/lib/analytics/campaign';

export function setAnalyticsPermission(allowed: boolean) {
  (window as AnalyticsWindow)[disableKey] = !allowed;
  if (allowed) return;

  clearAttribution();
  for (const name of ANALYTICS_COOKIES) {
    document.cookie = `${name}=; Max-Age=0; Path=/`;
  }
}

export function GoogleAnalytics({ allowed }: { allowed: boolean }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const previousPage = useRef('');
  const previousKey = useRef('');

  useEffect(() => {
    if (!allowed) {
      previousPage.current = '';
      previousKey.current = '';
      return;
    }

    const pageLocation = `${window.location.origin}${pathname}`;
    const campaign = captureAttribution(new URLSearchParams(search.toString()))?.campaign;
    const pageKey = JSON.stringify([pageLocation, campaign]);
    if (pageKey === previousKey.current) return;

    const pageReferrer = previousPage.current || cleanReferrer();
    const pageParameters = { page_location: pageLocation, page_referrer: pageReferrer };

    const gtag = getAllowedTag(pageParameters);
    if (!gtag) return;
    gtag('set', pageParameters);
    gtag('event', 'page_view', { ...pageParameters, ...campaignEventParameters(campaign), send_to: GOOGLE_ANALYTICS_ID });
    previousPage.current = pageLocation;
    previousKey.current = pageKey;
  }, [allowed, pathname, search]);

  return allowed ? <Script
    id="utopia-google-analytics"
    src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`}
    strategy="afterInteractive"
  /> : null;
}
