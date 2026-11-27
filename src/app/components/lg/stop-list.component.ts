import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { StatusPillComponent } from './status-pill.component';
import { routeStops } from '../../data/query';
import type { DeliveryRoute, Shipment } from '../../data/types';

/** Ordered list of stops on a route, with sequence connectors. */
@Component({
  selector: 'app-stop-list',
  standalone: true,
  imports: [TranslocoModule, IconComponent, StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="space-y-0" *transloco="let t">
      @for (stop of stops(); track stop.seq; let i = $index) {
        <li class="relative flex gap-3 pb-5 last:pb-0">
          @if (i !== stops().length - 1) {
            <span class="absolute left-[15px] top-8 h-[calc(100%-1.25rem)] w-px" style="background-color: var(--tx-border)"></span>
          }
          <span
            [class]="
              'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ' +
              (stop.done
                ? 'bg-success-500 text-white'
                : 'border-2 border-brand-500 bg-card-bg text-brand-600 surface-card dark:text-brand-400')
            "
          >
            @if (stop.done) { <app-icon name="check" [size]="15" /> } @else { {{ stop.seq }} }
          </span>
          <button
            type="button"
            (click)="stop.shipment && onSelectShipment.emit(stop.shipment.id)"
            [class]="'flex-1 rounded-lg p-2 text-left transition ' + (selectable ? 'hover:bg-gray-50 dark:hover:bg-white/5' : '')"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="text-sm font-medium text-heading">{{ stop.shipment?.destination?.name ?? '—' }}</p>
              <span class="text-xs text-muted">{{ stop.window }}</span>
            </div>
            <p class="text-xs text-muted">{{ stop.shipment?.destination?.address }}</p>
            <div class="mt-1 flex items-center gap-2">
              <span class="text-xs font-medium text-brand-600 dark:text-brand-400">{{ stop.shipment?.code }}</span>
              @if (stop.shipment) { <app-status-pill [status]="stop.shipment.status" /> }
            </div>
          </button>
        </li>
      }
      @if (stops().length === 0) {
        <li class="py-4 text-center text-sm text-muted">{{ t('routes.noStops') }}</li>
      }
    </ol>
  `,
})
export class StopListComponent {
  @Input({ required: true }) set route(v: DeliveryRoute) {
    this._route.set(v);
  }
  private _route = signal<DeliveryRoute | null>(null);
  @Input({ required: true }) set shipments(v: Shipment[]) {
    this._shipments.set(v);
  }
  private _shipments = signal<Shipment[]>([]);
  /** when true, rows are clickable */
  @Input() selectable = true;
  @Output() onSelectShipment = new EventEmitter<number>();

  readonly stops = computed(() => {
    const r = this._route();
    return r ? routeStops(r, this._shipments()) : [];
  });
}
