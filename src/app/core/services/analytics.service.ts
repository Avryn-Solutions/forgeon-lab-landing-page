import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, InjectionToken, PLATFORM_ID, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { fromEvent } from 'rxjs';
import { Product } from '../models/product';
import { CatalogService } from './catalog.service';

const origin = 'https://forgeonlab.com.br';
const preferenceKey = 'forgeonlab_analytics_v1';
type Choice = 'granted' | 'denied';
type ContactOrigin = 'produto' | 'carrinho' | 'orcamento' | 'rodape';

// Apenas o domínio oficial pode alimentar os relatórios. O ID de medição é público.
export const MEASUREMENT_ID = new InjectionToken<string>('GA4', {
  providedIn: 'root',
  factory: () => {
    const doc = inject(DOCUMENT);
    if (!isPlatformBrowser(inject(PLATFORM_ID)) || doc.defaultView?.location.origin !== origin)
      return '';
    const id = doc.querySelector<HTMLMetaElement>('meta[name="ga-measurement-id"]')?.content ?? '';
    return /^G-[A-Z0-9]+$/.test(id) ? id : '';
  },
});

type TagWindow = Window & {
  dataLayer?: IArguments[];
  [key: `ga-disable-${string}`]: boolean | undefined;
};

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly id = inject(MEASUREMENT_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly browser = this.doc.defaultView as TagWindow | null;
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogService);
  readonly preferencesOpen = signal(false);
  readonly available = signal(false);
  readonly choice = signal<Choice | null>(null);
  private loaded = false;
  private previousPage = '';

  constructor() {
    if (!this.id || !this.browser) return;
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      // O Angular só aplica o novo título depois de NavigationEnd.
      if (event instanceof NavigationEnd) queueMicrotask(() => this.page());
    });
    fromEvent<StorageEvent>(this.browser, 'storage')
      .pipe(takeUntilDestroyed())
      .subscribe(({ key, newValue }) => {
        if (key !== preferenceKey && key !== null) return;
        const known = newValue === 'granted' || newValue === 'denied';
        this.apply(known ? newValue : 'denied');
        this.preferencesOpen.set(!known);
      });
  }

  start(): void {
    if (!this.id || !this.browser) return;
    this.available.set(true);
    let choice: string | null = null;
    try {
      choice = this.browser.localStorage.getItem(preferenceKey);
    } catch {
      // Se o navegador bloquear o armazenamento, a escolha vale só para esta aba.
    }
    if (choice === 'granted' || choice === 'denied') this.apply(choice);
    else this.preferencesOpen.set(true);
  }

  choose(choice: Choice): void {
    this.preferencesOpen.set(false);
    if (!this.id || !this.browser) return;
    try {
      this.browser.localStorage.setItem(preferenceKey, choice);
    } catch {
      // A navegação e a compra funcionam mesmo sem armazenamento local.
    }
    this.apply(choice);
  }

  private apply(choice: Choice): void {
    if (!this.browser || choice === this.choice()) return;
    this.choice.set(choice);
    this.browser[`ga-disable-${this.id}`] = choice === 'denied';
    if (choice === 'denied') {
      this.previousPage = '';
      for (const name of ['_ga', '_ga_' + this.id.slice(2)]) {
        for (const domain of ['', '; Domain=forgeonlab.com.br']) {
          try {
            this.doc.cookie = name + '=; Path=/; Max-Age=0' + domain;
          } catch {
            // O bloqueio da tag independe do acesso aos cookies.
          }
        }
      }
      return;
    }

    if (!this.loaded) {
      this.loaded = true;
      this.tag('consent', 'default', {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_personalization: 'denied',
        ad_user_data: 'denied',
      });
      const settings = {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      };
      // A inicialização da tag pode gerar uma visualização antes de processar
      // o config. Desative também no escopo global, antes do primeiro comando js.
      this.tag('set', settings);
      this.tag('js', new Date());
      this.tag('config', this.id, settings);
      const script = this.doc.createElement('script');
      script.async = true;
      script.referrerPolicy = 'origin';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + this.id;
      this.doc.head.appendChild(script);
    }
    this.page();
  }

  // A fila do Google usa o objeto arguments, assim como a função gtag oficial.
  private tag(..._args: unknown[]): void {
    if (this.choice() !== 'granted' || !this.browser || !this.id) return;
    (this.browser.dataLayer ??= []).push(arguments);
  }

  private page(): void {
    if (this.choice() !== 'granted') return;
    const route = this.router.routerState.snapshot.root.firstChild;
    if (!route?.routeConfig || !route.title) return;
    const slug = route.paramMap.get('slug');
    const product = slug ? this.catalog.getProductBySlug(slug) : undefined;
    if (slug !== null && !product) return;
    const path = product ? 'produto/' + product.slug : route.routeConfig.path;
    if (path === undefined || path.includes(':') || path === '**') return;
    const location = origin + '/' + path;
    if (location === this.previousPage) return;

    // Nunca copiar a URL inteira, campos do orçamento ou o texto do WhatsApp.
    const context = {
      page_location: location,
      page_title: route.title,
      page_referrer: this.previousPage || this.referrer(),
    };
    if (!this.previousPage) {
      // Apenas identificadores conhecidos das campanhas. Não enviar parâmetros livres.
      const source = route.queryParamMap.get('utm_source')?.toLowerCase() ?? '';
      const medium = route.queryParamMap.get('utm_medium')?.toLowerCase() ?? '';
      const campaign = route.queryParamMap.get('utm_campaign')?.toLowerCase() ?? '';
      if (['instagram', 'facebook', 'whatsapp', 'google', 'tiktok'].includes(source)) {
        this.tag('set', {
          campaign_source: source,
          ...(['social', 'organic', 'paid_social', 'cpc', 'referral'].includes(medium)
            ? { campaign_medium: medium }
            : {}),
          ...(['chaveiros', 'pets', 'brindes', 'orcamento', 'impressao-3d'].includes(campaign)
            ? { campaign_name: campaign }
            : {}),
        });
      }
    }
    this.previousPage = location;
    this.tag('set', context);
    this.tag('event', 'page_view', context);
    if (product) this.item('view_item', product, 1);
  }

  private referrer(): string {
    try {
      const ref = new URL(this.doc.referrer);
      return /^https?:$/.test(ref.protocol) ? ref.origin + '/' : '';
    } catch {
      return '';
    }
  }

  addToCart(product: Product, quantity: number): void {
    this.item('add_to_cart', product, quantity);
  }

  private item(event: 'view_item' | 'add_to_cart', product: Product, quantity: number): void {
    if (this.choice() !== 'granted') return;
    const { id, name, category } = product;
    this.tag('event', event, {
      items: [{ item_id: id, item_name: name, item_category: category, quantity }],
    });
  }

  whatsapp(origin: ContactOrigin): void {
    this.tag('event', 'whatsapp_click', { contact_origin: origin });
  }
}
