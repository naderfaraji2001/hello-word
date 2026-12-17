import { ANALYTICS_COOKIE_DAYS, GOOGLE_ANALYTICS_ID } from './config';
import { readConsentDecision } from '../privacy/registry';
import { campaignEventParameters, type Campaign } from './campaign';

export const disableKey = `ga-disable-${GOOGLE_ANALYTICS_ID}` as const;
export type AnalyticsWindow = Window & {
  [disableKey]?: boolean;
  dataLayer?: IArguments[];
  gtag?: (...command: unknown[]) => void;
};

type PageParameters = { page_location: string; page_referrer: string };

export function cleanReferrer() {
  const referrer = document.referrer ? new URL(document.referrer) : null;
  return referrer ? referrer.origin + referrer.pathname : '';
}

export function getAllowedTag(pageParameters: PageParameters) {
  const browser = window as AnalyticsWindow;
  if (browser[disableKey] !== false || readConsentDecision()?.analytics !== true) return;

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
  return browser.gtag;
}

export function trackFormSubmission(form: 'assessment' | 'contact', campaign?: Campaign) {
  try {
    const pageParameters = {
      page_location: `${window.location.origin}/${form}`,
      page_referrer: cleanReferrer(),
    };
    const gtag = getAllowedTag(pageParameters);
    gtag?.('event', form === 'assessment' ? 'assessment_form_submitted' : 'contact_form_submitted', {
      ...pageParameters,
      ...campaignEventParameters(campaign),
      send_to: GOOGLE_ANALYTICS_ID,
    });
  } catch {
    // Analytics must never interrupt an otherwise confirmed form submission.
  }
}
