import { readFileSync, writeFileSync } from 'node:fs';

const base = new URL('https://forgeonlab.com.br');
const manifest = JSON.parse(readFileSync('dist/forgeonlab/prerendered-routes.json', 'utf8'));
const paths = Object.keys(manifest.routes).filter(path => path !== '/carrinho');
const entries = paths.map(path => `  <url><loc>${new URL(path, base).href}</loc></url>`).join('\n');
writeFileSync('dist/forgeonlab/browser/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`);
writeFileSync('dist/forgeonlab/browser/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', base).href}\n`);
console.log(`Sitemap: ${paths.length} URLs geradas para ${base.origin}`);
