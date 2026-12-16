import { TestBed } from '@angular/core/testing';
import { provideRouter, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it } from 'vitest';
import { routes } from '../../app.routes';
import { SeoService } from './seo.service';
import { Quote } from '../../features/quote/quote';

describe('SEO during browser navigation', () => {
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
    expect(document.title).toContain('impressão 3D');
    expect(canonical()).toBe('https://forgeonlab.com.br/impressao-3d');
    expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    expect(document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.content).toBe(
      document.title,
    );
  });
});
