import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models/product';
import { CatalogService } from '../../core/services/catalog.service';

@Component({
  selector: 'app-price-estimate',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './price-estimate.html',
  styleUrl: './price-estimate.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PriceEstimate {
  readonly products = inject(CatalogService)
    .getProducts()
    .filter(
      (item): item is Product & { price: number } =>
        item.active && item.priceType !== 'QUOTE' && Number.isFinite(item.price),
    )
    .sort((a, b) => a.price - b.price);

  readonly input = signal('1');
  readonly quantity = computed(() => {
    const value = this.input();
    return /^\d{1,3}$/.test(value) && Number(value) >= 1 ? Number(value) : null;
  });

  step(delta: -1 | 1): void {
    const next = (this.quantity() ?? 0) + delta;
    if (next >= 1 && next <= 999) this.input.set(String(next));
  }
}
