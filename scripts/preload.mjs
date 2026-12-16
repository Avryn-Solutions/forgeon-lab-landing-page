import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// O Angular inclui o hash das fontes no nome dos arquivos durante o build.
const output = 'dist/forgeonlab/browser';
const media = readdirSync(`${output}/media`);
const manifest = JSON.parse(readFileSync('dist/forgeonlab/prerendered-routes.json', 'utf8'));
const fonts = ['nunito-latin-wght-normal', 'lilita-one-latin-400-normal'];
const fontHints = fonts.map((font) => {
  const file = media.find((name) => name.startsWith(font + '-') && name.endsWith('.woff2'));
  if (!file) throw new Error(`Fonte ausente no build: ${font}`);
  return `<link rel="preload" as="font" href="/media/${file}" type="font/woff2" crossorigin>`;
});
const portal =
  '<link rel="preload" as="image" type="image/svg+xml" href="/scenery/portal.svg" fetchpriority="high">';

const charset = '<meta charset="utf-8">';
for (const route of Object.keys(manifest.routes)) {
  const page = join(output, route, 'index.html');
  const html = readFileSync(page, 'utf8');
  if (!html.includes(charset)) throw new Error(`Charset ausente em ${route}`);
  const hints = route === '/' ? [portal, ...fontHints] : fontHints;
  const missing = hints.filter((hint) => !html.includes(hint));
  if (missing.length) {
    writeFileSync(page, html.replace(charset, [charset, ...missing].join('\n    ')));
  }
}
