import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { CatalogService } from './catalog.service';

const site = 'https://forgeonlab.com.br';
const publisher = { '@id': site + '/#organization' };
const siteName = {
  '@type': 'WebSite',
  '@id': site + '/#website',
  name: 'ForgeonLab',
  url: site + '/',
  inLanguage: 'pt-BR',
  publisher,
};

// Run the same update during prerendering and on each client-side navigation.
@Injectable()
export class SeoService extends TitleStrategy {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly catalog = inject(CatalogService);

  override updateTitle(state: RouterStateSnapshot): void {
    const route = state.root.firstChild;
    if (!route) return;
    const slug = route.paramMap.get('slug');
    const product = slug ? this.catalog.getProductBySlug(slug) : undefined;
    const missing = slug !== null && !product;
    const noindex = route.data['noindex'] || missing;
    const title = this.buildTitle(state) ?? 'ForgeonLab';
    const description =
      product?.shortDescription ?? route.data['description'] ?? 'Peça não encontrada.';
    const url = site + '/' + route.url.map((segment) => encodeURIComponent(segment.path)).join('/');
    const guide = route.routeConfig?.path === 'impressao-3d';
    const photo = guide || route.routeConfig?.path === 'portfolio';
    const featured = photo ? this.catalog.getProductBySlug('pet-personalizado') : product;
    const image = site + (featured?.images[0] ?? '/forgeonlab.webp');

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'robots', content: noindex ? 'noindex, follow' : 'index, follow' });
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:type', content: guide ? 'article' : 'website' });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({
      property: 'og:image:alt',
      content: featured?.imageDescriptions?.[0] ?? 'ForgeonLab',
    });

    let canonical = this.document.querySelector<HTMLLinkElement>('head link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    canonical.href = url;

    if (guide) {
      this.setPageSchema({
        '@type': 'Article',
        headline: 'Como funciona a impressão 3D?',
        datePublished: '2026-12-16T14:53:42-03:00',
        author: { '@type': 'Organization', name: 'Equipe ForgeonLab', url: site + '/sobre' },
        publisher,
        mainEntityOfPage: url,
        inLanguage: 'pt-BR',
        image,
        description,
      });
    } else {
      this.setPageSchema(url === site + '/' ? siteName : null);
    }
  }

  private setPageSchema(schema: Record<string, unknown> | null): void {
    let script = this.document.querySelector<HTMLScriptElement>('head script[data-page-schema]');
    if (!schema) {
      script?.remove();
      return;
    }
    if (!script) {
      script = this.document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-page-schema', '');
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', ...schema }).replace(
      /</g,
      '\\u003c',
    );
  }
}
