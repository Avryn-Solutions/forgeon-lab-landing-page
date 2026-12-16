import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CartService } from './core/services/cart.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly navigation = inject(Router).lastSuccessfulNavigation;
  readonly cart = inject(CartService);
  readonly menuOpen = signal(false);
  closeMenu() {
    this.menuOpen.set(false);
  }

  dismissMenu(toggle: HTMLButtonElement) {
    if (!this.menuOpen()) return;
    this.closeMenu();
    toggle.focus();
  }

  onFocusOut(event: FocusEvent) {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) {
      this.closeMenu();
    }
  }
}
