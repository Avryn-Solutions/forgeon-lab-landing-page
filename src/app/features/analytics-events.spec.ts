import { TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../app.routes';
import { AnalyticsService } from '../core/services/analytics.service';
import { Product } from './product/product';

describe('Order analytics', () => {
  const analytics = { addToCart: vi.fn(), whatsapp: vi.fn() };
  let router: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: AnalyticsService, useValue: analytics }],
    });
    router = await RouterTestingHarness.create();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    localStorage.removeItem('forgeonlab_cart');
  });

  it('tracks valid actions once, without including notes or the WhatsApp link', async () => {
    const product = await router.navigateByUrl('/produto/pet-personalizado?quantidade=2', Product);
    const actions = router.routeDebugElement!.query(By.css('.actions'));
    const add = () => actions.query(By.css('button')).triggerEventHandler('click');
    const order = () =>
      actions.query(By.css('a')).triggerEventHandler('click', new MouseEvent('click'));
    add();
    order();
    expect(analytics.addToCart).not.toHaveBeenCalled();
    expect(analytics.whatsapp).not.toHaveBeenCalled();

    product.selectOption('Tamanho', '10 cm');
    product.notes.set('Observação privada');
    add();
    order();
    await router.navigateByUrl('/carrinho');
    router.detectChanges();
    expect(analytics.addToCart.mock.calls).toEqual([[product.product, 2]]);
    expect(analytics.whatsapp.mock.calls).toEqual([['produto']]);
    router.routeDebugElement!.query(By.css('.summary a')).triggerEventHandler('click');
    expect(analytics.whatsapp.mock.calls).toEqual([['produto'], ['carrinho']]);
  });

  it('only reports the origin when the quote passes validation', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    await router.navigateByUrl('/orcamento?tipo=brinde');
    await router.fixture.whenStable();
    const form = router.routeDebugElement!.query(By.directive(NgForm)).injector.get(NgForm);
    form.onSubmit(new Event('submit'));
    expect(open).not.toHaveBeenCalled();
    expect(analytics.whatsapp).not.toHaveBeenCalled();

    form.control.patchValue({ name: 'Teste', description: 'Projeto privado' });
    form.onSubmit(new Event('submit'));
    expect(open).toHaveBeenCalledOnce();
    expect(analytics.whatsapp.mock.calls).toEqual([['orcamento']]);
  });
});
