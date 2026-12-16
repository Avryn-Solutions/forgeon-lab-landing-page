import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Home } from './home';

describe('Character introduction', () => {
  afterEach(() => vi.restoreAllMocks());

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

  it('applies the latest mouse position once per frame and ignores touches and pauses', () => {
    TestBed.configureTestingModule({ imports: [Home], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    const scene: HTMLElement = fixture.nativeElement.querySelector('.hero-art');
    const bounds = vi
      .spyOn(scene, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(10, 20, 200, 100));
    const schedule = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(55);
    const cancel = vi.spyOn(window, 'cancelAnimationFrame');
    const move = (pointerType: string, clientX = 160) =>
      scene.dispatchEvent(new PointerEvent('pointermove', { pointerType, clientX, clientY: 45 }));

    move('touch');
    expect(schedule).not.toHaveBeenCalled();
    move('mouse', 110);
    move('mouse');
    expect(schedule).toHaveBeenCalledOnce();
    expect(bounds).not.toHaveBeenCalled();
    schedule.mock.calls[0][0](100);
    expect(bounds).toHaveBeenCalledOnce();
    expect(scene.style.getPropertyValue('--x')).toBe('4.5px');
    expect(scene.style.getPropertyValue('--y')).toBe('-3.5px');
    move('mouse');
    expect(schedule).toHaveBeenCalledTimes(2);
    scene.dispatchEvent(new PointerEvent('pointerleave'));
    expect(cancel).toHaveBeenCalledWith(55);
    fixture.componentInstance.motionPaused.set(true);
    schedule.mockClear();
    move('mouse');
    expect(schedule).not.toHaveBeenCalled();
    expect(scene.style.getPropertyValue('--x')).toBe('');
    expect(scene.style.getPropertyValue('--y')).toBe('');
  });
});
