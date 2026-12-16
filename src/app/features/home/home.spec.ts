import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { Home } from './home';

describe('Character introduction', () => {
  it('pauses the scene and resumes all animations when replaying', async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const art = element.querySelector('.hero-art') as HTMLElement;
    const animations = [
      { currentTime: 1400 },
      { currentTime: 5700 },
      { currentTime: 130, transitionProperty: 'translate' },
    ];
    Object.defineProperty(art, 'getAnimations', { value: vi.fn(() => animations) });
    const controls = element.querySelectorAll<HTMLButtonElement>('.arrival-controls button');
    controls[1].click();
    fixture.detectChanges();
    expect(art.classList.contains('motion-paused')).toBe(true);
    expect(controls[1].getAttribute('aria-label')).toBe('Retomar movimento');
    controls[0].click();
    fixture.detectChanges();
    expect(art.classList.contains('motion-paused')).toBe(false);
    expect(controls[1].getAttribute('aria-label')).toBe('Pausar movimento');
    expect(animations.map((a) => a.currentTime)).toEqual([0, 0, 130]);
    expect(art.getAnimations).toHaveBeenCalledWith({ subtree: true });
    controls[1].click();
    fixture.detectChanges();
    expect(art.classList.contains('motion-paused')).toBe(true);
  });

  it('responds to mouse movement only while the scene is playing', () => {
    TestBed.configureTestingModule({ imports: [Home], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    const scene: HTMLElement = fixture.nativeElement.querySelector('.hero-art');
    vi.spyOn(scene, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 20, 200, 100));
    const move = (pointerType: string) =>
      scene.dispatchEvent(
        new PointerEvent('pointermove', { pointerType, clientX: 160, clientY: 45 }),
      );

    move('touch');
    expect(scene.style.getPropertyValue('--x')).toBe('');
    move('mouse');
    expect(scene.style.getPropertyValue('--x')).toBe('4.5px');
    expect(scene.style.getPropertyValue('--y')).toBe('-3.5px');
    scene.dispatchEvent(new PointerEvent('pointerleave'));
    fixture.componentInstance.motionPaused.set(true);
    move('mouse');
    expect(scene.style.getPropertyValue('--x')).toBe('');
    expect(scene.style.getPropertyValue('--y')).toBe('');
  });
});
