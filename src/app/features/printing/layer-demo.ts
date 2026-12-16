import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-layer-demo',
  templateUrl: './layer-demo.html',
  styleUrl: './layer-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayerDemo {
  readonly base = [1, 2, 3, 4, 5, 6];
  readonly star = [7, 8, 9, 10];
  readonly layer = signal(10);
  readonly stage = computed(() => {
    if (this.layer() <= 6) return 'Base com furo para a argola';
    if (this.layer() < 10) return 'Estrela em relevo';
    return 'Chaveiro completo';
  });
}
