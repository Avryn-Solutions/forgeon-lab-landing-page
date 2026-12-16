import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  signal,
  viewChildren,
} from '@angular/core';
import { Product } from '../../core/models/product';

@Component({
  selector: 'app-media-carousel',
  templateUrl: './media-carousel.html',
  styleUrl: './media-carousel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaCarousel {
  readonly product = input.required<Product>();
  readonly selected = signal(0);
  private readonly thumbnails = viewChildren<ElementRef<HTMLButtonElement>>('thumbnail');
  readonly slides = computed(() => {
    const product = this.product();
    return [
      ...(product.video
        ? [
            {
              type: 'video',
              src: product.video.src,
              thumbnail: product.video.poster,
              description: product.video.description,
            },
          ]
        : []),
      ...product.images.map((src, index) => ({
        type: 'image',
        src,
        thumbnail: product.thumbnailSources?.[index] ?? src,
        description:
          product.imageDescriptions?.[index] ||
          product.name + (product.imageType === 'photo' ? '' : ' — imagem conceitual'),
      })),
    ];
  });

  select(index: number): void {
    this.selected.set(index);
    const button = this.thumbnails()[index]?.nativeElement;
    const strip = button?.parentElement;
    if (!button || !strip || strip.scrollWidth <= strip.clientWidth) return;
    const left = button.offsetLeft;
    const right = left + button.offsetWidth;
    if (left < strip.scrollLeft) strip.scrollLeft = left;
    else if (right > strip.scrollLeft + strip.clientWidth)
      strip.scrollLeft = right - strip.clientWidth;
  }

  move(direction: number, event?: Event): void {
    event?.preventDefault();
    const thumbnails = this.thumbnails();
    const focused = thumbnails.findIndex((button) => button.nativeElement === event?.target);
    const current = focused === -1 ? this.selected() : focused;
    const count = this.slides().length;
    const next = (current + direction + count) % count;
    this.select(next);
    if (focused !== -1) thumbnails[next].nativeElement.focus();
  }
}
