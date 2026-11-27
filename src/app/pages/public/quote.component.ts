import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../../components/ui/icon-base.component';
import { formatCurrency } from '../../lib/format';
import type { ServiceType } from '../../data/types';
import { usePageTitle } from '../../core/page-title';

interface Estimate {
  freight: number;
  days: number;
  service: ServiceType;
}

const BASE: Record<ServiceType, { base: number; perKg: number; days: number }> = {
  expresso: { base: 35, perKg: 4.2, days: 1 },
  economico: { base: 18, perKg: 1.8, days: 5 },
  carga: { base: 120, perKg: 0.9, days: 4 },
};

@Component({
  selector: 'app-quote-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="text-center">
        <h1 class="text-title-sm font-bold text-heading">{{ t('quote.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('quote.subtitle') }}</p>
      </div>

      <div class="mt-10 grid gap-6 md:grid-cols-5">
        <form (ngSubmit)="handleSubmit()" class="surface-card space-y-4 rounded-2xl border p-6 shadow-theme-sm md:col-span-3">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('quote.origin') }}</label>
            <input [(ngModel)]="origin" name="origin" required placeholder="São Paulo, SP" [class]="inputClass" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('quote.destination') }}</label>
            <input [(ngModel)]="destination" name="destination" required placeholder="Recife, PE" [class]="inputClass" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('quote.weight') }}</label>
              <input [(ngModel)]="weight" name="weight" type="number" min="0.1" step="0.1" [class]="inputClass" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('quote.service') }}</label>
              <select [(ngModel)]="service" name="service" [class]="inputClass">
                <option value="expresso">{{ t('service.expresso') }}</option>
                <option value="economico">{{ t('service.economico') }}</option>
                <option value="carga">{{ t('service.carga') }}</option>
              </select>
            </div>
          </div>
          <button type="submit" class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">
            <app-icon name="gauge" [size]="16" /> {{ t('quote.cta') }}
          </button>
        </form>

        <div class="md:col-span-2">
          @if (estimate(); as e) {
            <div class="surface-card flex h-full flex-col justify-center rounded-2xl border border-brand-200 p-6 text-center shadow-theme-sm dark:border-brand-500/30">
              <p class="text-sm text-muted">{{ t('quote.estimateLabel') }}</p>
              <p class="mt-2 text-title-sm font-bold text-brand-600 dark:text-brand-400">{{ currency(e.freight) }}</p>
              <p class="mt-2 inline-flex items-center justify-center gap-1.5 text-sm text-muted">
                <app-icon name="clock" [size]="15" /> {{ t('quote.deliveryDays', { count: e.days }) }}
              </p>
              <p class="mt-4 text-xs text-muted">{{ t('quote.disclaimer') }}</p>
            </div>
          } @else {
            <div class="surface-card flex h-full flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center">
              <app-icon name="package" [size]="32" class="text-gray-300 dark:text-gray-600" />
              <p class="mt-3 text-sm text-muted">{{ t('quote.empty') }}</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class QuotePageComponent {
  private transloco = inject(TranslocoService);

  origin = '';
  destination = '';
  weight = '5';
  service: ServiceType = 'expresso';

  readonly estimate = signal<Estimate | null>(null);
  readonly inputClass = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring';

  constructor() {
    usePageTitle('nav.quote');
  }

  handleSubmit() {
    const w = Math.max(0.1, parseFloat(this.weight) || 0);
    const cfg = BASE[this.service];
    const distFactor = 1 + ((this.origin.length + this.destination.length) % 7) * 0.12;
    const freight = Math.round((cfg.base + w * cfg.perKg) * distFactor);
    this.estimate.set({ freight, days: cfg.days, service: this.service });
  }

  currency(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
}
