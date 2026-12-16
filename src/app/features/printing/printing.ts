import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LayerDemo } from './layer-demo';
import { PriceEstimate } from './price-estimate';

@Component({
  selector: 'app-printing',
  imports: [RouterLink, LayerDemo, PriceEstimate],
  templateUrl: './printing.html',
  styleUrl: './printing.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Printing {}
