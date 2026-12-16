import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { QuoteRequest } from '../../core/models/quote';
import { AnalyticsService } from '../../core/services/analytics.service';
import { WhatsAppService } from '../../core/services/whatsapp.service';

@Component({
  selector: 'app-quote',
  imports: [FormsModule, RouterLink],
  templateUrl: './quote.html',
  styleUrl: './quote.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Quote {
  private readonly analytics = inject(AnalyticsService);
  private readonly whatsApp = inject(WhatsAppService);
  private readonly preset = inject(ActivatedRoute).snapshot.queryParamMap.get('tipo');
  private readonly initialType = new Map([
    ['arquivo', 'Impressão de arquivo pronto'],
    ['pet', 'Pet personalizado'],
    ['brinde', 'Brinde'],
  ]).get(this.preset ?? '');
  readonly projectTypes = [
    'Impressão de arquivo pronto',
    'Produto personalizado',
    'Pet personalizado',
    'Miniatura',
    'Brinde',
    'Projeto para empresa',
    'Outro',
  ];
  readonly fileTypes = ['STL', '3MF', 'OBJ', 'STEP', 'ZIP', 'PNG', 'JPG', 'PDF', 'Outro'];
  request: QuoteRequest = {
    name: '',
    projectType: this.initialType ?? '',
    description: '',
    quantity: 1,
    dimensions: '',
    color: '',
    deadline: '',
    hasFile: this.preset === 'arquivo',
    fileType: '',
  };

  submit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    window.open(this.whatsApp.quoteUrl(this.request), '_blank', 'noopener,noreferrer');
    this.analytics.whatsapp('orcamento');
  }
}
