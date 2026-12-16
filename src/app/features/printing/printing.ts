import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-printing',
  imports: [RouterLink],
  templateUrl: './printing.html',
  styleUrl: './printing.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Printing {}
