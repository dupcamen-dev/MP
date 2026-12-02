// Build-time renderer: turns the React app into static HTML per page (see scripts/prerender.mjs).
import { renderToString } from 'react-dom/server';
import App from './App';
import { DICTIONARIES } from './i18n';
import { FAQ_INDEXES } from './components/Faq';

export { seoFor, SITE_URL } from './seo';

// FAQ structured data in the page language, matching the visible FAQ exactly.
export function faqFor(locale) {
  const d = DICTIONARIES[locale] || DICTIONARIES.en;
  return FAQ_INDEXES.map((i) => ({ q: d[`faqQ${i}`], a: d[`faqA${i}`] }));
}

export function render({ locale, route }) {
  return renderToString(<App initialLocale={locale} initialRoute={route} />);
}
