'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CONSENT_STORAGE_KEY, CONSENT_VALID_DAYS, CONSENT_VERSION, consentCategories } from '@/lib/privacy/registry';

const openEvent = 'utopia:open-cookie-settings';
function hasDecision() {
  try {
    const value = JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) || 'null');
    const age = Date.now() - new Date(value?.decidedAt).getTime();
    return value?.version === CONSENT_VERSION && value?.categories?.essential && age >= 0 && age <= CONSENT_VALID_DAYS * 86400000;
  } catch { return false; }
}

export function CookieSettingsButton() {
  return <button type="button" className="footer-utility-button" onClick={() => window.dispatchEvent(new Event(openEvent))}>Cookie Settings</button>;
}

export function CookieConsent() {
  const [notice, setNotice] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const priorFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const show = () => setNotice(!hasDecision());
    const open = () => {
      priorFocus.current = document.activeElement as HTMLElement;
      dialog.current?.showModal();
    };
    const frame = requestAnimationFrame(show);
    window.addEventListener(openEvent, open);
    return () => { cancelAnimationFrame(frame); window.removeEventListener(openEvent, open); };
  }, []);

  function acknowledge() {
    const value = {
      version: CONSENT_VERSION,
      categories: { essential: true, analytics: false, functional: false, marketing: false },
      decidedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(value));
      window.dispatchEvent(new CustomEvent('utopia:consent-changed', { detail: value }));
    } catch {}
    setNotice(false);
    dialog.current?.close();
  }

  return <>
    <dialog className="consent-panel" ref={dialog} aria-labelledby="consent-title"
      onClose={() => { if (priorFocus.current?.isConnected) priorFocus.current.focus(); }}>
      <div className="consent-panel-head"><h2 id="consent-title">Cookie preferences</h2>
        <button type="button" className="consent-close" autoFocus onClick={() => dialog.current?.close()} aria-label="Close cookie preferences">×</button></div>
      <p>Utopia uses essential storage for site features and form security.</p>
      <div className="consent-category"><strong>{consentCategories.essential.label}</strong>
        <p>{consentCategories.essential.description}</p><span>Always on</span></div>
      <p>Optional tracking is currently off. See the <Link href="/legal/cookie-policy">Cookie Policy</Link> for details.</p>
      <div className="consent-actions"><button type="button" className="button" onClick={acknowledge}>Save preferences</button></div>
    </dialog>
    {notice && <section className="consent-banner" aria-label="Cookie notice">
      <div><strong>Essential storage</strong><p>We use essential browser storage for forms and site preferences.</p></div>
      <div className="consent-actions">
        <button type="button" className="plain-button" onClick={() => window.dispatchEvent(new Event(openEvent))}>Manage preferences</button>
        <button type="button" className="button" onClick={acknowledge}>Got it</button>
      </div>
    </section>}
  </>;
}
