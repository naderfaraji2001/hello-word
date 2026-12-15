'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { ANALYTICS_COOKIES, ANALYTICS_COOKIE_DAYS, GOOGLE_ANALYTICS_ID } from '@/lib/analytics/config';

const disableKey = `ga-disable-${GOOGLE_ANALYTICS_ID}` as const;
type AnalyticsWindow = Window & {
  [disableKey]?: boolean;
  dataLayer?: IArguments[];
  gtag?: (...command: unknown[]) => void;
};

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

    const browser = window as AnalyticsWindow;
    const pageLocation = `${window.location.origin}${pathname}`;
    if (pageLocation === previousPage.current) return;

    const referrer = document.referrer ? new URL(document.referrer) : null;
    const pageReferrer = previousPage.current || (referrer ? referrer.origin + referrer.pathname : '');
    const pageParameters = { page_location: pageLocation, page_referrer: pageReferrer };

    if (!browser.gtag) {
      const dataLayer = browser.dataLayer ??= [];
      browser.gtag = function () {
        // The Google tag expects each command in the data layer as an arguments object.
        // eslint-disable-next-line prefer-rest-params
        dataLayer.push(arguments);
      };
      browser.gtag('js', new Date());
      browser.gtag('config', GOOGLE_ANALYTICS_ID, {
        ...pageParameters,
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_domain: 'none',
        cookie_expires: ANALYTICS_COOKIE_DAYS * 86400,
      });
    }

    browser.gtag('set', pageParameters);
    browser.gtag('event', 'page_view', { ...pageParameters, send_to: GOOGLE_ANALYTICS_ID });
    previousPage.current = pageLocation;
  }, [allowed, pathname]);

  return allowed ? <Script
    id="utopia-google-analytics"
    src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`}
    strategy="afterInteractive"
  /> : null;
}
