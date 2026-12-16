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

function mascotSources(name: string) {
  const base = '/characters/' + name;
  return [384, 512, 768]
    .map((width) => `${base}-${width}.webp ${width}w`)
    .concat(`${base}.webp 1200w`)
    .join(', ');
}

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
  readonly mascots = ['disquete', 'guaru', 'pingy'] as const;
  readonly mascotSrcset = {
    guaru: mascotSources('guaru'),
    disquete: mascotSources('disquete'),
    pingy: mascotSources('pingy'),
  };

  readonly motionPaused = signal(false);
  private readonly scene = viewChild.required<ElementRef<HTMLElement>>('arrival');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const element = this.scene().nativeElement;
      this.bindParallax(element);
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

  // This visual effect only changes CSS. Avoid triggering Angular for every pointer event.
  private bindParallax(scene: HTMLElement): void {
    let frame: number | undefined;
    let cursorX = 0;
    let cursorY = 0;

    const draw = () => {
      frame = undefined;
      if (this.motionPaused()) return;
      const bounds = scene.getBoundingClientRect();
      const x = (cursorX - bounds.left) / bounds.width - 0.5;
      const y = (cursorY - bounds.top) / bounds.height - 0.5;
      scene.style.setProperty('--x', `${x * 18}px`);
      scene.style.setProperty('--y', `${y * 14}px`);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || this.motionPaused()) return;
      cursorX = event.clientX;
      cursorY = event.clientY;
      frame ??= requestAnimationFrame(draw);
    };
    const reset = () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
      scene.style.removeProperty('--x');
      scene.style.removeProperty('--y');
    };

    scene.addEventListener('pointermove', move, { passive: true });
    scene.addEventListener('pointerleave', reset);
    this.destroyRef.onDestroy(() => {
      reset();
      scene.removeEventListener('pointermove', move);
      scene.removeEventListener('pointerleave', reset);
    });
  }
}
