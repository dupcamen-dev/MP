import { useState, useEffect } from 'react';
import { useI18n } from '../i18n';
import { getConsent, loadGa, setConsent } from '../analytics';

// Shown only when there is something to consent to (GA4 configured) and no choice was made yet.
const NEEDS_CONSENT = Boolean(import.meta.env.VITE_GA_ID);

export default function CookieConsent() {
  const [show, setShow] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (!NEEDS_CONSENT) return;
    if (getConsent()) loadGa();
    else setShow(true);
  }, []);

  const choose = (value) => {
    setConsent(value);
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="cookie" role="region" aria-label="Cookies">
      <p>{t('cookieText')}</p>
      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        <button className="btn btn--ghost-dark btn--sm" onClick={() => choose('denied')}>{t('cookieDecline')}</button>
        <button className="btn btn--light btn--sm" onClick={() => choose('granted')}>{t('cookieAccept')}</button>
      </div>
    </div>
  );
}
