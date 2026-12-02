// Writes static HTML for every public page so search engines get real content, the right
// language, title, description and canonical without running JavaScript.
// Runs after `vite build` and `vite build --ssr src/entry-server.jsx` (see package.json).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const { render, seoFor, faqFor } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.mjs')).href);

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

const PAGES = [
  { out: 'index.html', locale: 'en', route: '/' },
  { out: 'uk/index.html', locale: 'uk', route: '/' },
  { out: 'pl/index.html', locale: 'pl', route: '/' },
  { out: 'privacy/index.html', locale: 'en', route: '/privacy' },
  { out: 'terms/index.html', locale: 'en', route: '/terms' },
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function replaceOrFail(html, re, value, label) {
  const found = typeof re === 'string' ? html.includes(re) : re.test(html);
  if (!found) throw new Error(`prerender: ${label} not found in index.html`);
  return html.replace(re, value);
}

for (const page of PAGES) {
  const meta = seoFor(page);
  const app = render(page);
  let html = template;

  html = replaceOrFail(html, /<html lang="[^"]*"/, `<html lang="${meta.lang}"`, 'html lang');
  html = replaceOrFail(html, /<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`, 'title');
  html = replaceOrFail(html, /(<meta name="description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`, 'description');
  html = replaceOrFail(html, /(<meta name="robots" content=")[^"]*(")/, `$1${meta.robots}$2`, 'robots');
  html = replaceOrFail(html, /(<link rel="canonical" href=")[^"]*(")/, `$1${meta.canonical}$2`, 'canonical');
  html = replaceOrFail(html, /(<meta property="og:url" content=")[^"]*(")/, `$1${meta.canonical}$2`, 'og:url');
  html = replaceOrFail(html, /(<meta property="og:locale" content=")[^"]*(")/, `$1${meta.ogLocale}$2`, 'og:locale');
  html = replaceOrFail(html, /(<meta property="og:title" content=")[^"]*(")/, `$1${esc(meta.title)}$2`, 'og:title');
  html = replaceOrFail(html, /(<meta property="og:description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`, 'og:description');
  html = replaceOrFail(html, /(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(meta.title)}$2`, 'twitter:title');
  html = replaceOrFail(html, /(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`, 'twitter:description');

  const alternates = meta.alternates
    ? meta.alternates.map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}" />`).join('\n    ')
    : '';
  html = replaceOrFail(html, /<!-- hreflang:start -->[\s\S]*?<!-- hreflang:end -->/, `<!-- hreflang:start -->\n    ${alternates}\n    <!-- hreflang:end -->`, 'hreflang block');

  // FAQ rich data only on the home pages, in the page language.
  const faq = page.route === '/'
    ? '<script type="application/ld+json">' + JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqFor(page.locale).map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      }).replace(/</g, '\u003c') + '</script>'
    : '';
  html = replaceOrFail(html, /<!-- faq-jsonld:start -->[^]*?<!-- faq-jsonld:end -->/, () => faq, 'faq json-ld block');

  html = replaceOrFail(html, '<div id="root"></div>', `<div id="root">${app}</div>`, 'root');

  const file = path.join(dist, page.out);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  const h1 = (app.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [, ''])[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  console.log(`prerendered ${page.out.padEnd(20)} lang=${meta.lang} ${(app.length / 1024).toFixed(0)} KB  h1="${h1.slice(0, 50)}"`);
}


// Real 404 for unknown URLs (vercel.json has no catch-all rewrite), so stray paths are not indexed as copies of the home page.
fs.writeFileSync(path.join(dist, '404.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>Page not found | Millionpixels</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f4ef; color: #1d1d1f; font: 16px/1.5 system-ui, -apple-system, Segoe UI, sans-serif; padding: 24px; box-sizing: border-box; }
  main { max-width: 440px; text-align: center; }
  h1 { font-size: 56px; margin: 0 0 8px; letter-spacing: -0.03em; }
  a { display: inline-block; margin-top: 20px; padding: 12px 22px; border-radius: 999px; background: #1d1d1f; color: #fff; text-decoration: none; }
</style>
</head>
<body>
<main>
  <h1>404</h1>
  <p>This page doesn't exist. Millionpixels builds affordable websites with SEO for London small businesses — live in 7 days.</p>
  <a href="/">Go to the home page</a>
</main>
</body>
</html>
`);
console.log('wrote 404.html');