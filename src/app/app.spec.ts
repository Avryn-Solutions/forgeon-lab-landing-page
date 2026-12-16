import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { expect, it } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';

it('keeps the first page visible and animates subsequent navigation', async () => {
  TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] });
  const fixture = TestBed.createComponent(App);
  const router = TestBed.inject(Router);
  fixture.detectChanges();
  const main: HTMLElement = fixture.nativeElement.querySelector('main');

  await router.navigateByUrl('/impressao-3d');
  fixture.detectChanges();
  expect(main.querySelector('.feature-page')).toBeTruthy();
  expect(main.classList.contains('page-transitions')).toBe(false);

  await router.navigateByUrl('/orcamento?tipo=pet');
  fixture.detectChanges();
  expect(main.classList.contains('page-transitions')).toBe(true);
});
