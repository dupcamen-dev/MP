// Lead tracking. Two layers:
// - Vercel Web Analytics: cookieless, always on (page views + custom events on plans that support them).
// - Google Analytics 4: uses cookies, so it loads only after the visitor accepts the cookie banner
//   (UK GDPR / PECR). Set VITE_GA_ID=G-XXXXXXX in Vercel → Project → Environment Variables.
import { track as vercelTrack } from '@vercel/analytics';

const GA_ID = import.meta.env.VITE_GA_ID;
const CONSENT_KEY = 'mp_consent'; // 'granted' | 'denied'

export function getConsent() {
  try { return localStorage.getItem(CONSENT_KEY); } catch { return null; }
}

export function setConsent(value) {
  try { localStorage.setItem(CONSENT_KEY, value); } catch {}
  if (value === 'granted') loadGa();
}

let gaLoaded = false;
export function loadGa() {
  if (gaLoaded || !GA_ID || typeof document === 'undefined' || getConsent() !== 'granted') return;
  gaLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { anonymize_ip: true });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

// Event names follow GA4's recommended ones where they exist (generate_lead).
export function track(name, params = {}) {
  try { vercelTrack(name, params); } catch {}
  if (gaLoaded && window.gtag) window.gtag('event', name, params);
}

// One delegated listener covers every contact link on the site (header, menu, CTA, footer, cases).
export function initClickTracking() {
  if (typeof document === 'undefined') return () => {};
  const onClick = (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.startsWith('mailto:')) track('contact_click', { method: 'email' });
    else if (href.includes('t.me/')) track('contact_click', { method: 'telegram' });
    else if (href.includes('wa.me/')) track('contact_click', { method: 'whatsapp' });
    else if (href.startsWith('tel:')) track('contact_click', { method: 'phone' });
    else if (a.closest('.work-card')) track('portfolio_click', { project: a.querySelector('h3')?.textContent?.trim() || href });
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}
