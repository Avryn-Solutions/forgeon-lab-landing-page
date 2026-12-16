import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../../app.routes';
import { AnalyticsService, MEASUREMENT_ID } from './analytics.service';
import { CatalogService } from './catalog.service';

const tag = 'G-TEST123456';
const storageKey = 'forgeonlab_analytics_v1';
const browser = window as Window & {
  dataLayer?: IArguments[];
  'ga-disable-G-TEST123456'?: boolean;
};
const commands = () => (browser.dataLayer ?? []).map((entry) => Array.from(entry));
const events = () => commands().filter(([command]) => command === 'event');
const scripts = () => document.querySelectorAll('script[src*="googletagmanager.com"]');

async function setup(id = tag) {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: MEASUREMENT_ID, useValue: id }],
  });
  const analytics = TestBed.inject(AnalyticsService);
  const router = await RouterTestingHarness.create('/impressao-3d');
  analytics.start();
  return { analytics, router };
}

afterEach(() => {
  vi.restoreAllMocks();
  scripts().forEach((script) => script.remove());
  localStorage.removeItem(storageKey);
  delete browser.dataLayer;
  delete browser['ga-disable-G-TEST123456'];
});

describe('ForgeonLab analytics', () => {
  it('keeps the tag absent in previews', async () => {
    const { analytics } = await setup('');
    analytics.choose('granted');
    analytics.whatsapp('rodape');
    expect(scripts()).toHaveLength(0);
    expect(commands()).toEqual([]);
  });

  it('never starts tracking before a decision or after refusal', async () => {
    const { analytics, router } = await setup();
    expect(analytics.preferencesOpen()).toBe(true);
    analytics.whatsapp('rodape');
    analytics.choose('denied');
    await router.navigateByUrl('/loja');
    analytics.whatsapp('carrinho');
    expect(analytics.preferencesOpen()).toBe(false);
    expect(localStorage.getItem(storageKey)).toBe('denied');
    expect(commands()).toEqual([]);
    expect(scripts()).toHaveLength(0);
  });

  it('stops tracking when another tab revokes consent', async () => {
    const { analytics } = await setup();
    analytics.choose('granted');
    window.dispatchEvent(new StorageEvent('storage', { key: storageKey, newValue: 'denied' }));
    analytics.whatsapp('rodape');
    expect(analytics.choice()).toBe('denied');
    expect(events()).toHaveLength(1);
  });

  it('disables automatic views before the tag initializes on a product landing page', async () => {
    const { analytics, router } = await setup();
    await router.navigateByUrl('/produto/chaveiro-personalizado?extra=privado');
    analytics.choose('granted');
    const init = commands().slice(0, 4);
    expect(init.map(([command]) => command)).toEqual(['consent', 'set', 'js', 'config']);
    expect(init[1][1]).toMatchObject({
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    expect(init[3]).toEqual(['config', tag, init[1][1]]);
    expect(events().map(([, name]) => name)).toEqual(['page_view', 'view_item']);
    expect(events()[0][2].page_location).toBe(
      'https://forgeonlab.com.br/produto/chaveiro-personalizado',
    );
    expect(JSON.stringify(commands())).not.toContain('privado');
  });

  it('accepts only known campaign labels from a marketing link', async () => {
    const { analytics, router } = await setup();
    await router.navigateByUrl(
      '/loja?utm_source=instagram&utm_medium=social&utm_campaign=chaveiros&utm_content=privado',
    );
    analytics.choose('granted');
    expect(commands()).toContainEqual([
      'set',
      {
        campaign_source: 'instagram',
        campaign_medium: 'social',
        campaign_name: 'chaveiros',
      },
    ]);
    expect(JSON.stringify(commands())).not.toContain('privado');
  });

  it('works without persistent storage and does not report arbitrary campaign text', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const { analytics, router } = await setup();
    await router.navigateByUrl('/loja?utm_source=privado&utm_medium=privado&utm_campaign=privado');
    analytics.choose('granted');
    expect(events()).toHaveLength(1);
    expect(JSON.stringify(commands())).not.toContain('privado');
  });

  it('counts one clean page per navigation and ignores URL fragments and query changes', async () => {
    vi.spyOn(document, 'referrer', 'get').mockReturnValue(
      'https://l.instagram.com/path?dados=privado',
    );
    const { analytics, router } = await setup();
    analytics.choose('granted');
    expect(scripts()).toHaveLength(1);
    expect(commands()).toContainEqual([
      'config',
      tag,
      expect.objectContaining({
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      }),
    ]);
    await router.navigateByUrl('/impressao-3d#precos');
    await router.navigateByUrl('/orcamento?tipo=pet&nome=privado');
    await router.navigateByUrl('/orcamento?tipo=arquivo&descricao=privado');
    await router.navigateByUrl('/impressao-3d');
    const pages = events().filter(([, event]) => event === 'page_view');
    expect(pages.map(([, , p]) => p.page_location)).toEqual([
      'https://forgeonlab.com.br/impressao-3d',
      'https://forgeonlab.com.br/orcamento',
      'https://forgeonlab.com.br/impressao-3d',
    ]);
    expect(pages[0][2].page_referrer).toBe('https://l.instagram.com/');
    expect(pages[1][2].page_referrer).toBe(pages[0][2].page_location);
    expect(JSON.stringify(commands())).not.toContain('privado');
  });

  it('counts product interest and WhatsApp clicks without recording a sale or order contents', async () => {
    localStorage.setItem(storageKey, 'granted');
    const { analytics, router } = await setup();
    expect(analytics.preferencesOpen()).toBe(false);
    await router.navigateByUrl('/produto/chaveiro-personalizado?quantidade=12');
    const keychain = TestBed.inject(CatalogService).getProductBySlug('chaveiro-personalizado')!;
    analytics.addToCart(keychain, 12);
    analytics.whatsapp('produto');
    expect(events().map(([, name]) => name)).toEqual([
      'page_view',
      'page_view',
      'view_item',
      'add_to_cart',
      'whatsapp_click',
    ]);
    expect(events()[3][2]).toEqual({
      items: [
        {
          item_id: keychain.id,
          item_name: keychain.name,
          item_category: keychain.category,
          quantity: 12,
        },
      ],
    });
    expect(events()[4][2]).toEqual({ contact_origin: 'produto' });
    expect(JSON.stringify(events())).not.toMatch(
      /wa\.me|quantity=|quantidade=|purchase|receita|notes/,
    );
  });

  it('respects revocation, removes Analytics cookies, and never inserts two scripts', async () => {
    const { analytics, router } = await setup();
    analytics.choose('granted');
    document.cookie = '_ga=old; path=/';
    document.cookie = '_ga_TEST123456=old; path=/';
    analytics.choose('denied');
    expect(browser['ga-disable-G-TEST123456']).toBe(true);
    expect(document.cookie).not.toContain('_ga');
    await router.navigateByUrl('/loja');
    analytics.whatsapp('rodape');
    expect(events()).toHaveLength(1);
    analytics.choose('granted');
    expect(scripts()).toHaveLength(1);
    expect(events()).toHaveLength(2);
    expect(browser['ga-disable-G-TEST123456']).toBe(false);
  });
});
