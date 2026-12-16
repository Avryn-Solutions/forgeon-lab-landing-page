import { TestBed } from '@angular/core/testing';
import { provideRouter, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it } from 'vitest';
import { routes } from '../../app.routes';
import { SeoService } from './seo.service';
import { Quote } from '../../features/quote/quote';
import { Product } from '../../features/product/product';

describe('SEO during browser navigation', () => {
  it('replaces page-specific markup without carrying it into unrelated routes', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: TitleStrategy, useClass: SeoService }],
    });
    const router = await RouterTestingHarness.create();
    const schema = () =>
      JSON.parse(document.head.querySelector('[data-page-schema]')?.textContent || 'null');
    await router.navigateByUrl('/');
    expect(schema()).toMatchObject({
      '@type': 'WebSite',
      name: 'ForgeonLab',
      url: 'https://forgeonlab.com.br/',
    });
    await router.navigateByUrl('/impressao-3d');
    expect(document.head.querySelectorAll('[data-page-schema]')).toHaveLength(1);
    expect(schema()).toMatchObject({
      '@type': 'Article',
      headline: router.routeNativeElement?.querySelector('h1')?.textContent,
      image: 'https://forgeonlab.com.br/products/pets/vida-loka.webp',
    });
    await router.navigateByUrl('/portfolio');
    expect(schema()).toBeNull();
    expect(document.querySelector<HTMLMetaElement>('meta[property="og:type"]')?.content).toBe(
      'website',
    );
  });

  it.each([
    ['24', 24],
    ['-2', 1],
    ['1.2', 1],
    ['1000', 1],
  ] as const)(
    'opens an estimate for quantity %s with a clean product canonical',
    async (value, count) => {
      TestBed.configureTestingModule({
        providers: [provideRouter(routes), { provide: TitleStrategy, useClass: SeoService }],
      });
      const router = await RouterTestingHarness.create();
      const path = '/produto/chaveiro-personalizado';
      const product = await router.navigateByUrl(path + '?quantidade=' + value, Product);
      expect(product.quantity()).toBe(count);
      expect(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe(
        'https://forgeonlab.com.br' + path,
      );
    },
  );

  it('canonicalizes prefilled quotes and restores indexing after leaving the cart', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: TitleStrategy, useClass: SeoService }],
    });
    const router = await RouterTestingHarness.create();
    const meta = (name: string) =>
      document.querySelector<HTMLMetaElement>('meta[name="' + name + '"]')?.content;
    const canonical = () => document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;

    const quote = await router.navigateByUrl('/orcamento?tipo=arquivo&utm_source=guia', Quote);
    expect(quote.request.projectType).toBe('Impressão de arquivo pronto');
    expect(quote.request.hasFile).toBe(true);
    expect(canonical()).toBe('https://forgeonlab.com.br/orcamento');
    await router.navigateByUrl('/carrinho');
    expect(meta('robots')).toContain('noindex');
    await router.navigateByUrl('/impressao-3d');
    expect(meta('robots')).toBe('index, follow');
    expect(document.title).toMatch(/impressão 3d/i);
    expect(canonical()).toBe('https://forgeonlab.com.br/impressao-3d');
    expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    expect(document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.content).toBe(
      document.title,
    );
  });
});
