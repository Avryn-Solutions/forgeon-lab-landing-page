import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { CatalogService } from './catalog.service';

const site = 'https://forgeonlab.com.br';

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

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'robots', content: noindex ? 'noindex, follow' : 'index, follow' });
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({
      property: 'og:image',
      content: site + (product?.images[0] ?? '/forgeonlab.webp'),
    });
    this.meta.updateTag({
      property: 'og:image:alt',
      content: product?.imageDescriptions?.[0] ?? 'ForgeonLab',
    });

    let canonical = this.document.querySelector<HTMLLinkElement>('head link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    canonical.href = url;
  }
}
