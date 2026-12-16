import { CurrencyPipe } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MediaCarousel } from '../../shared/media-carousel/media-carousel';
import { CatalogService } from '../../core/services/catalog.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, CurrencyPipe, MediaCarousel],
  templateUrl: './home.html',
  styleUrls: ['./home.scss', './home-hero.scss', './home-scenery.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly catalog = inject(CatalogService);
  readonly featured = this.catalog.getFeaturedProducts();
  readonly pet = this.catalog.getProductBySlug('pet-personalizado');

  readonly motionPaused = signal(false);
  private readonly scene = viewChild.required<ElementRef<HTMLElement>>('arrival');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const element = this.scene().nativeElement;
      if (typeof IntersectionObserver === 'undefined') return;

      const observer = new IntersectionObserver(([entry]) => {
        element.classList.toggle('offscreen', !entry.isIntersecting);
      });
      observer.observe(element);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  replay(): void {
    this.motionPaused.set(false);
    // Seeking keeps animation-play-state in CSS in charge of subsequent pauses.
    const element = this.scene().nativeElement;
    element.getAnimations({ subtree: true }).forEach((animation) => {
      if (!('transitionProperty' in animation)) animation.currentTime = 0;
    });
  }

  followPointer(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || this.motionPaused()) return;
    const scene = this.scene().nativeElement;
    const bounds = scene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    scene.style.setProperty('--x', `${x * 18}px`);
    scene.style.setProperty('--y', `${y * 14}px`);
  }

  centerScene(): void {
    const scene = this.scene().nativeElement;
    scene.style.removeProperty('--x');
    scene.style.removeProperty('--y');
  }
}
