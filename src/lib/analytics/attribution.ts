import { campaignFromSearch, campaignSchema, type Campaign } from './campaign';
import { GOOGLE_ANALYTICS_ID } from './config';
import { readConsentDecision } from '../privacy/registry';

export const ATTRIBUTION_STORAGE_KEY = 'utopia-campaign-v1';
const MAX_AGE = 24 * 60 * 60 * 1000;
const attemptKeys = ['utopia-assessment-attempt-v1', 'utopia-contact-attempt-v1'];

export type Attribution = { campaign: Campaign; capturedAt: number; consentAt: string };

function currentConsent() {
  const decision = readConsentDecision();
  return Reflect.get(window, `ga-disable-${GOOGLE_ANALYTICS_ID}`) === false && decision?.analytics
    ? decision.analyticsGrantedAt : undefined;
}

export function validAttribution(value: unknown): Attribution | undefined {
  if (!value || typeof value !== 'object') return;
  const candidate = value as Partial<Attribution>;
  const consent = currentConsent();
  const age = Date.now() - Number(candidate.capturedAt);
  const campaign = campaignSchema.safeParse(candidate.campaign);
  if (consent && candidate.consentAt === consent && typeof candidate.capturedAt === 'number'
      && age >= 0 && age <= MAX_AGE && campaign.success) {
    return { campaign: campaign.data, capturedAt: candidate.capturedAt, consentAt: consent };
  }
}

export function captureAttribution(search = new URLSearchParams(window.location.search)): Attribution | undefined {
  try {
    const consent = currentConsent();
    if (!consent) return;
    const incoming = campaignFromSearch(search);
    if (incoming) {
      const attribution = { campaign: incoming, capturedAt: Date.now(), consentAt: consent };
      sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(attribution));
      return attribution;
    }
    return readAttribution();
  } catch {}
}

export function readAttribution(): Attribution | undefined {
  try {
    const saved = validAttribution(JSON.parse(sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY) || 'null'));
    if (!saved) sessionStorage.removeItem(ATTRIBUTION_STORAGE_KEY);
    return saved;
  } catch {}
}

export function clearAttribution() {
  try {
    sessionStorage.removeItem(ATTRIBUTION_STORAGE_KEY);
    for (const key of attemptKeys) {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (saved && typeof saved === 'object' && 'attribution' in saved) {
        delete saved.attribution;
        sessionStorage.setItem(key, JSON.stringify(saved));
      }
    }
  } catch {}
}
