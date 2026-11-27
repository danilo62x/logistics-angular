import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { formatDateTime } from '../../lib/format';
import type { TrackingEvent, ShipmentStatus } from '../../data/types';

const ICON: Record<ShipmentStatus, string> = {
  criado: 'package',
  coletado: 'box',
  em_transito: 'truck',
  saiu_entrega: 'navigation',
  entregue: 'check-circle',
  falha: 'alert-triangle',
};

const ACCENT: Record<ShipmentStatus, string> = {
  criado: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  coletado: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15',
  em_transito: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15',
  saiu_entrega: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
  entregue: 'bg-success-50 text-success-600 dark:bg-success-500/15',
  falha: 'bg-error-50 text-error-500 dark:bg-error-500/15',
};

/** Vertical timeline of tracking events, newest at the top. */
@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="relative space-y-0" *transloco="let t">
      @for (ev of ordered(); track $index; let i = $index) {
        <li class="relative flex gap-4 pb-6 last:pb-0">
          @if (i !== ordered().length - 1) {
            <span class="absolute left-[18px] top-9 h-[calc(100%-1.5rem)] w-px" style="background-color: var(--tx-border)"></span>
          }
          <span
            [class]="
              'relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ' +
              accent(ev.status) +
              (i === 0 ? ' ring-4 ring-brand-500/10' : '')
            "
          >
            <app-icon [name]="icon(ev.status)" [size]="16" />
          </span>
          <div class="flex-1 pt-0.5">
            <p [class]="'text-sm font-medium ' + (i === 0 ? 'text-heading' : 'text-body')">{{ t('shipmentStatus.' + ev.status) }}</p>
            <p class="text-xs text-muted">{{ ev.location }}</p>
            @if (ev.note) { <p class="mt-0.5 text-xs text-error-500">{{ ev.note }}</p> }
            <p class="mt-0.5 text-xs text-muted">{{ fmt(ev.at) }}</p>
          </div>
        </li>
      }
    </ol>
  `,
})
export class TrackingTimelineComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) set events(v: TrackingEvent[]) {
    this._events.set(v ?? []);
  }
  private _events = signal<TrackingEvent[]>([]);

  readonly ordered = computed(() => [...this._events()].reverse());

  icon(s: ShipmentStatus) {
    return ICON[s];
  }
  accent(s: ShipmentStatus) {
    return ACCENT[s];
  }
  fmt(at: string) {
    return formatDateTime(at, this.transloco.getActiveLang());
  }
}
