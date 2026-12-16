import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { PriceEstimate } from './price-estimate';

registerLocaleData(localePt);

function render() {
  TestBed.configureTestingModule({
    imports: [PriceEstimate],
    providers: [provideRouter([]), { provide: LOCALE_ID, useValue: 'pt-BR' }],
  });
  const fixture = TestBed.createComponent(PriceEstimate);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  const input = root.querySelector('input')!;
  const [minus, plus] = root.querySelectorAll('button');
  const links = () => Array.from(root.querySelectorAll('a'), (a) => a.getAttribute('href'));
  const totals = () =>
    Array.from(root.querySelectorAll('strong'), (el) => el.textContent.replace(/\s+/g, ' ').trim());
  const edit = (value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const click = (button: HTMLButtonElement) => {
    button.click();
    fixture.detectChanges();
  };
  return { root, input, minus, plus, links, totals, edit, click };
}

describe('PriceEstimate', () => {
  it('renders active priced products with separate unit prices and clean links', () => {
    const { root, input, minus, links, totals } = render();
    expect(input.value).toBe('1');
    expect(minus.disabled).toBe(true);
    expect(links()).toEqual(['/produto/chaveiro-personalizado', '/produto/pet-personalizado']);
    expect(totals()).toEqual(['R$ 5,00', 'R$ 90,00']);
    const [fixed, starting] = root.querySelectorAll('li');
    expect(fixed.textContent).not.toContain('a partir de');
    expect(starting.textContent.replace(/\s+/g, ' ')).toContain('A partir de R$ 90,00 por unidade');
    expect(starting.textContent).toContain('Total a partir de');
  });

  it('updates each product independently and keeps quantity in its product link', () => {
    const { input, minus, plus, click, edit, links, totals } = render();
    click(plus);
    expect(input.value).toBe('2');
    expect(totals()).toEqual(['R$ 10,00', 'R$ 180,00']);
    click(minus);
    expect(links().every((href) => !href?.includes('?'))).toBe(true);
    edit('12');
    expect(totals()).toEqual(['R$ 60,00', 'R$ 1.080,00']);
    expect(links()).toEqual([
      '/produto/chaveiro-personalizado?quantidade=12',
      '/produto/pet-personalizado?quantidade=12',
    ]);
    edit('999');
    expect(plus.disabled).toBe(true);
  });

  it.each(['', '0', '-3', '1.5', '1000'])('rejects "%s" and accepts corrections', (value) => {
    const { root, input, edit, totals, links } = render();
    edit(value);
    expect(root.querySelector('[role="alert"]')).not.toBeNull();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(totals()).toEqual(['—', '—']);
    expect(links().every((href) => !href?.includes('?'))).toBe(true);
    edit('3');
    expect(root.querySelector('[role="alert"]')).toBeNull();
    expect(totals()).toEqual(['R$ 15,00', 'R$ 270,00']);
  });
});
