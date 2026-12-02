import { smoothScrollTo } from './smoothScroll';

// "BOOK A WEEK" → "Book a week". Dictionary strings are stored upper-case; the new design uses sentence case.
export function cap(s) {
  if (typeof s !== 'string' || !s) return s;
  const lower = s.toLocaleLowerCase();
  return lower.charAt(0).toLocaleUpperCase() + lower.slice(1);
}

// Strips the decorative arrow some dictionary strings carry ("Book a week →").
export function noArrow(s) {
  return typeof s === 'string' ? s.replace(/\s*[→↗]\s*$/, '') : s;
}

export function scrollToId(id) {
  if (id === 'top') {
    smoothScrollTo(0);
    return;
  }
  const el = document.getElementById(id);
  if (el) smoothScrollTo(el);
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const CONTACT = {
  email: 'dupcamen@gmail.com',
  telegram: 'https://t.me/NothingUA',
  telegramHandle: '@NothingUA',
  whatsappNumber: '380636993797',
  whatsappDisplay: '+380 63 699 3797',
};

// wa.me link with a pre-filled first message in the visitor's language.
export const whatsappUrl = (text) =>
  `https://wa.me/${CONTACT.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const NAV = [
  { key: 'navWork', id: 'showcase' },
  { key: 'navProcess', id: 'process' },
  { key: 'navReviews', id: 'reviews' },
  { key: 'navPricing', id: 'pricing' },
];
