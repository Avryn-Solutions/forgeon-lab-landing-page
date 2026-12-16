import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { products } from '../../data/products';
import { MediaCarousel } from './media-carousel';

describe('Pet media carousel', () => {
  let fixture: ComponentFixture<MediaCarousel>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MediaCarousel] }).compileComponents();
    fixture = TestBed.createComponent(MediaCarousel);
    fixture.componentRef.setInput('product', products[0]);
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  function press(target: HTMLElement, key: string): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  it('exposes original photos in HTML and uses thumbnails for the selectors', () => {
    const images = element.querySelectorAll<HTMLImageElement>('.thumbnails img[data-photo]');
    expect(images).toHaveLength(products[0].images.length);
    images.forEach((img, index) => {
      expect(img.getAttribute('src')).toBe(products[0].images[index]);
      expect(img.alt).toBe(products[0].imageDescriptions?.[index]);
      expect(img.closest('picture')?.querySelector('source')?.getAttribute('srcset')).toBe(
        products[0].thumbnailSources?.[index],
      );
    });
    expect(element.querySelector('.caption a')).toBeNull();
    fixture.componentInstance.move(-1);
    fixture.detectChanges();
    expect(element.querySelector('.caption a')?.getAttribute('href')).toBe(products[0].images[1]);
  });

  it('opens on the video, replaces it with photos and loops in both directions', () => {
    expect(element.querySelector('video source')?.getAttribute('src')).toBe(products[0].video?.src);
    (element.querySelector('[aria-label="Próxima mídia"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(element.querySelector('video')).toBeNull();
    expect(element.querySelector('.media-stage img')?.getAttribute('src')).toBe(
      products[0].images[0],
    );
    fixture.componentInstance.move(1);
    fixture.detectChanges();
    expect(element.querySelector('.media-stage img')?.getAttribute('src')).toBe(
      products[0].images[1],
    );
    fixture.componentInstance.move(1);
    fixture.detectChanges();
    expect(element.querySelector('video')).not.toBeNull();
    (element.querySelector('[aria-label="Mídia anterior"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(element.querySelector('.media-stage img')?.getAttribute('src')).toBe(
      products[0].images[1],
    );
  });

  it('shows the real keychains, links to full images and keeps all twelve slides reachable', () => {
    const keychain = products.find((item) => item.slug === 'chaveiro-personalizado')!;
    fixture.componentRef.setInput('product', keychain);
    fixture.detectChanges();
    expect(element.querySelector('.concept-badge')).toBeNull();
    expect(element.querySelector('.media-stage img')?.getAttribute('src')).toBe(
      keychain.galleryPreview,
    );
    const photos = element.querySelectorAll<HTMLImageElement>('.thumbnails img[data-photo]');
    expect(photos).toHaveLength(12);
    expect(new Set(keychain.images).size).toBe(12);
    photos.forEach((img, index) => {
      expect(img.alt.trim()).toBeTruthy();
      expect(img.getAttribute('src')).toBe(keychain.images[index]);
      expect(element.querySelector('.caption a')?.getAttribute('href')).toBe(
        keychain.images[index],
      );
      fixture.componentInstance.move(1);
      fixture.detectChanges();
    });
    expect(fixture.componentInstance.selected()).toBe(0);
  });

  it('keeps the video keyboard controls independent of gallery navigation', () => {
    const video = element.querySelector('video')!;
    expect(press(video, 'ArrowRight').defaultPrevented).toBe(false);
    expect(element.querySelector('video')).toBe(video);

    const next = element.querySelector<HTMLButtonElement>('[aria-label="Próxima mídia"]')!;
    next.focus();
    expect(press(next, 'ArrowRight').defaultPrevented).toBe(true);
    expect(element.querySelector('video')).toBeNull();
    expect(document.activeElement).toBe(next);
    expect(element.querySelector('[aria-live]')?.textContent).toContain('2 / 3 · Foto');
  });

  it('wraps keyboard focus and selection together on thumbnails', () => {
    const buttons = element.querySelectorAll<HTMLButtonElement>('.thumbnails button');
    buttons[0].focus();
    press(buttons[0], 'ArrowLeft');
    expect(document.activeElement).toBe(buttons[2]);
    expect(buttons[2].getAttribute('aria-pressed')).toBe('true');
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false');
    press(buttons[2], 'ArrowRight');
    expect(document.activeElement).toBe(buttons[0]);
    expect(element.querySelector('video')).not.toBeNull();
  });
});
