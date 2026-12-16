import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';

const dist = 'dist/forgeonlab';
const origin = 'https://forgeonlab.com.br';
const read = (file) => readFileSync(dist + '/' + file, 'utf8');
const manifest = JSON.parse(read('prerendered-routes.json'));
const routes = Object.keys(manifest.routes);
const indexable = routes.filter((route) => route !== '/carrinho');
const errors = [];
const titles = new Map();
const links = new Map();

if (!routes.includes('/')) errors.push('Página inicial ausente do manifesto');
const robots = read('browser/robots.txt').replace(/#.*$/gm, '');
if (/^\s*Disallow:\s*\/\*?\s*$/im.test(robots)) errors.push('robots.txt bloqueia a raiz');
if (robots.match(/^\s*Sitemap:\s*(\S+)/im)?.[1] !== origin + '/sitemap.xml') {
  errors.push('robots.txt sem referência ao sitemap oficial');
}

const sitemap = new JSDOM(read('browser/sitemap.xml'), { contentType: 'application/xml' });
const imageNs = 'http://www.google.com/schemas/sitemap-image/1.1';
const entries = [...sitemap.window.document.querySelectorAll('urlset > url')];
const photos = new Map();
const expected = new Set(indexable.map((route) => origin + route));
for (const entry of entries) {
  const url = entry.querySelector('loc')?.textContent.trim();
  if (!expected.delete(url)) errors.push('URL inesperada ou duplicada no sitemap: ' + url);
  const images = Array.from(entry.getElementsByTagNameNS(imageNs, 'loc'), (loc) =>
    loc.textContent.trim(),
  );
  if (images.length !== new Set(images).size) errors.push('Fotos repetidas no sitemap: ' + url);
  photos.set(url, images);
}
for (const url of expected) errors.push('URL ausente do sitemap: ' + url);

function hasProfile(node) {
  if (Array.isArray(node)) return node.some(hasProfile);
  if (!node || typeof node !== 'object') return false;
  if (node['@graph']) return hasProfile(node['@graph']);
  const types = [node['@type']].flat();
  const profiles = [node.sameAs].flat();
  return (
    (types.includes('Organization') || types.includes('LocalBusiness')) &&
    profiles.some((url) => /^https:\/\/(www\.)?instagram\.com\/forgeonlab\/?$/i.test(url))
  );
}

for (const route of routes) {
  const url = origin + route;
  const html = read(join('browser', route, 'index.html'));
  // Os scripts ficam desativados para avaliar apenas o HTML entregue na primeira resposta.
  const { document } = new JSDOM(html, { url }).window;
  const fail = (message) => errors.push(route + ' — ' + message);

  const title = document.title.toLowerCase();
  if (!title || document.querySelectorAll('head title').length !== 1)
    fail('título ausente ou múltiplo');
  if (titles.has(title)) fail('mesmo título de ' + titles.get(title));
  titles.set(title, route);

  const canonicals = document.querySelectorAll('head link[rel~="canonical"]');
  if (canonicals.length !== 1 || canonicals[0].getAttribute('href') !== url) {
    fail('canonical esperado: ' + url);
  }
  const directives = Array.from(
    document.querySelectorAll('head meta[name="robots" i], head meta[name="googlebot" i]'),
    (meta) => meta.content,
  ).join(',');
  if (/\b(noindex|none)\b/i.test(directives) !== (route === '/carrinho')) {
    fail('apenas o carrinho deve ter noindex');
  }
  for (const image of document.querySelectorAll('img:not([alt])')) {
    fail('imagem sem atributo alt: ' + image.getAttribute('src'));
  }
  const originals = new Set();
  for (const img of document.querySelectorAll('main img[data-photo]')) {
    const src = new URL(img.src || '/', origin);
    if (!img.alt.trim() || !img.getAttribute('src')) fail('foto sem descrição ou endereço');
    if (src.origin !== origin || !existsSync(join(dist, 'browser', src.pathname))) {
      fail('foto original indisponível: ' + src.href);
    }
    originals.add(src.href);
  }
  for (const image of photos.get(url) ?? []) {
    if (!originals.delete(image)) fail('imagem do sitemap ausente na página: ' + image);
  }
  if (indexable.includes(route) && originals.size) fail('foto original ausente do sitemap');

  const data = [];
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      data.push(JSON.parse(script.textContent));
    } catch {
      fail('JSON-LD inválido');
    }
  }
  if (route === '/' && !hasProfile(data)) fail('organização sem sameAs do Instagram oficial');

  document.querySelectorAll('script, style, template, [hidden]').forEach((node) => node.remove());
  if (!document.querySelector('main')?.textContent.trim())
    fail('sem conteúdo principal pré-renderizado');

  const targets = new Set();
  for (const anchor of document.querySelectorAll('a[href]')) {
    if (anchor.origin !== origin) continue;
    if (/^#!?\//.test(anchor.hash)) fail('rota com fragmento: ' + anchor.href);
    if (routes.includes(anchor.pathname)) {
      targets.add(anchor.pathname);
    } else if (!existsSync(join(dist, 'browser', anchor.pathname))) {
      fail('link interno sem destino: ' + anchor.href);
    }
  }
  links.set(route, targets);
}

// A iteração do Set visita também as rotas descobertas durante o percurso.
const reachable = new Set(['/']);
for (const route of reachable) {
  for (const target of links.get(route) ?? []) reachable.add(target);
}
for (const route of indexable) {
  if (!reachable.has(route)) errors.push('Sem caminho de links desde a página inicial: ' + route);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(
    'SEO válido em %d rotas, com %d URLs e %d fotos distintas no sitemap.',
    routes.length,
    indexable.length,
    new Set([...photos.values()].flat()).size,
  );
}
