import { afterNextRender, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CartService } from './core/services/cart.service';
import { AnalyticsService } from './core/services/analytics.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrls: ['./app.scss', './consent.scss'],
})
export class App {
  protected readonly navigation = inject(Router).lastSuccessfulNavigation;
  readonly cart = inject(CartService);
  readonly analytics = inject(AnalyticsService);
  readonly menuOpen = signal(false);
  constructor() {
    afterNextRender(() => this.analytics.start());
  }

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
