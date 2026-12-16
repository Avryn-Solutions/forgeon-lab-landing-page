import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';

const base = new URL('https://forgeonlab.com.br');
const dist = 'dist/forgeonlab/browser';
const manifest = JSON.parse(readFileSync('dist/forgeonlab/prerendered-routes.json', 'utf8'));
const paths = Object.keys(manifest.routes).filter((path) => path !== '/carrinho');

// O atributo data-photo identifica fotos de peças produzidas, inclusive as da galeria.
function photos(path) {
  const html = readFileSync(join(dist, path, 'index.html'), 'utf8');
  if (!html.includes('data-photo')) return [];
  const { document } = new JSDOM(html, { url: new URL(path, base).href }).window;
  return new Set(Array.from(document.querySelectorAll('main img[data-photo]'), (img) => img.src));
}

function xml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

const entries = paths.map((path) => {
  const lines = ['  <url>', `    <loc>${xml(new URL(path, base).href)}</loc>`];
  for (const src of photos(path)) {
    lines.push(`    <image:image><image:loc>${xml(src)}</image:loc></image:image>`);
  }
  return [...lines, '  </url>'].join('\n');
});
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>
`,
);
writeFileSync(
  join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', base).href}\n`,
);
console.log(`Sitemap: ${paths.length} URLs geradas para ${base.origin}`);
