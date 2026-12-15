'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CONSENT_STORAGE_KEY, CONSENT_VALID_DAYS, CONSENT_VERSION, consentCategories } from '@/lib/privacy/registry';
import { GoogleAnalytics, setAnalyticsPermission } from './google-analytics';

const openEvent = 'utopia:open-cookie-settings';
function readDecision() {
  try {
    const value = JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) || 'null');
    const age = Date.now() - new Date(value?.decidedAt).getTime();
    if (value?.version === CONSENT_VERSION && value.categories?.essential === true && age >= 0 && age <= CONSENT_VALID_DAYS * 86400000) {
      return { analytics: value.categories.analytics === true };
    }
  } catch {}
  return null;
}

export function CookieSettingsButton() {
  return <button type="button" className="footer-utility-button" onClick={() => window.dispatchEvent(new Event(openEvent))}>Cookie Settings</button>;
}

export function CookieConsent({ analyticsEnabled }: { analyticsEnabled: boolean }) {
  const [notice, setNotice] = useState(false);
  const [analyticsAllowed, setAnalyticsAllowed] = useState(false);
  const [analyticsChoice, setAnalyticsChoice] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const priorFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sync = () => {
      const decision = readDecision();
      const allowed = analyticsEnabled && decision?.analytics === true;
      if (analyticsEnabled) setAnalyticsPermission(allowed);
      setAnalyticsAllowed(allowed);
      setNotice(!decision);
    };
    const open = () => {
      priorFocus.current = document.activeElement as HTMLElement;
      setAnalyticsChoice(readDecision()?.analytics === true);
      dialog.current?.showModal();
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === CONSENT_STORAGE_KEY || event.key === null) sync();
    };
    const frame = requestAnimationFrame(sync);
    window.addEventListener(openEvent, open);
    window.addEventListener('storage', onStorage);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(openEvent, open);
      window.removeEventListener('storage', onStorage);
    };
  }, [analyticsEnabled]);

  function savePreferences(analytics: boolean) {
    const allowed = analyticsEnabled && analytics;
    const value = {
      version: CONSENT_VERSION,
      categories: { essential: true, analytics: allowed, functional: false, marketing: false },
      decidedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(value));
      window.dispatchEvent(new CustomEvent('utopia:consent-changed', { detail: value }));
    } catch {}
    if (analyticsEnabled) setAnalyticsPermission(allowed);
    setAnalyticsAllowed(allowed);
    setNotice(false);
    dialog.current?.close();
  }

  return <>
    {analyticsEnabled && <GoogleAnalytics allowed={analyticsAllowed} />}
    <dialog className="consent-panel" ref={dialog} aria-labelledby="consent-title"
      onClose={() => { if (priorFocus.current?.isConnected) priorFocus.current.focus(); }}>
      <div className="consent-panel-head"><h2 id="consent-title">Cookie preferences</h2>
        <button type="button" className="consent-close" autoFocus onClick={() => dialog.current?.close()} aria-label="Close cookie preferences">×</button></div>
      <p>Utopia uses essential storage for site features and form security.</p>
      <div className="consent-category"><strong>{consentCategories.essential.label}</strong>
        <p>{consentCategories.essential.description}</p><span>Always on</span></div>
      {analyticsEnabled && <div className="consent-category">
        <label><input type="checkbox" checked={analyticsChoice} onChange={event => setAnalyticsChoice(event.target.checked)} /> <strong>{consentCategories.analytics.label}</strong></label>
        <p>{consentCategories.analytics.description}</p>
      </div>}
      <p>See the <Link href="/legal/cookie-policy">Cookie Policy</Link> for details.</p>
      <div className="consent-actions"><button type="button" className="button" onClick={() => savePreferences(analyticsChoice)}>Save preferences</button></div>
    </dialog>
    {notice && <section className="consent-banner" aria-label="Cookie notice">
      <div><strong>{analyticsEnabled ? 'Cookie preferences' : 'Essential storage'}</strong><p>{analyticsEnabled ? 'We use essential storage for forms and site preferences. With your permission, Google Analytics measures page visits.' : 'We use essential browser storage for forms and site preferences.'}</p></div>
      <div className="consent-actions">
        <button type="button" className="plain-button" onClick={() => window.dispatchEvent(new Event(openEvent))}>Manage preferences</button>
        {analyticsEnabled && <button type="button" className="button" onClick={() => savePreferences(true)}>Allow analytics</button>}
        <button type="button" className="button" onClick={() => savePreferences(false)}>{analyticsEnabled ? 'Essential only' : 'Got it'}</button>
      </div>
    </section>}
  </>;
}
