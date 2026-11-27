import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { EMPTY_SHIPMENT_FILTERS, type ShipmentFilters } from '../../data/query';
import type { ShipmentStatus, ServiceType } from '../../data/types';

const STATUSES: ShipmentStatus[] = ['criado', 'coletado', 'em_transito', 'saiu_entrega', 'entregue', 'falha'];
const SERVICES: ServiceType[] = ['expresso', 'economico', 'carga'];
const REGIONS = ['Sudeste', 'Sul', 'Nordeste', 'Centro-Oeste', 'Norte'];

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card rounded-2xl border p-4" *transloco="let t">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div class="relative flex-1">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <app-icon name="search" [size]="16" />
          </span>
          <input
            [ngModel]="filters.query"
            (ngModelChange)="onChange.emit({ query: $event })"
            [placeholder]="t('shipments.searchPlaceholder')"
            class="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body"
          />
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <select [class]="selectClass" [ngModel]="filters.status" (ngModelChange)="onChange.emit({ status: $event })">
            <option value="">{{ t('shipments.filters.allStatuses') }}</option>
            @for (s of statuses; track s) {
              <option [value]="s">{{ t('shipmentStatus.' + s) }}</option>
            }
          </select>

          <select [class]="selectClass" [ngModel]="filters.service" (ngModelChange)="onChange.emit({ service: $event })">
            <option value="">{{ t('shipments.filters.allServices') }}</option>
            @for (s of services; track s) {
              <option [value]="s">{{ t('service.' + s) }}</option>
            }
          </select>

          <select [class]="selectClass" [ngModel]="filters.region" (ngModelChange)="onChange.emit({ region: $event })">
            <option value="">{{ t('shipments.filters.allRegions') }}</option>
            @for (r of regions; track r) {
              <option [value]="r">{{ r }}</option>
            }
          </select>

          <select [class]="selectClass" [ngModel]="filters.period" (ngModelChange)="onChange.emit({ period: $event })">
            <option value="all">{{ t('shipments.filters.allPeriods') }}</option>
            <option value="7d">{{ t('shipments.filters.last7') }}</option>
            <option value="30d">{{ t('shipments.filters.last30') }}</option>
            <option value="90d">{{ t('shipments.filters.last90') }}</option>
          </select>

          @if (hasFilters) {
            <button
              type="button"
              (click)="onReset.emit()"
              class="flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <app-icon name="x" [size]="15" /> {{ t('shipments.filters.clear') }}
            </button>
          }
        </div>
      </div>
    </div>
  `,
})
export class FilterBarComponent {
  @Input({ required: true }) filters!: ShipmentFilters;
  @Output() onChange = new EventEmitter<Partial<ShipmentFilters>>();
  @Output() onReset = new EventEmitter<void>();

  readonly statuses = STATUSES;
  readonly services = SERVICES;
  readonly regions = REGIONS;
  readonly selectClass = 'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring';

  get hasFilters() {
    return JSON.stringify(this.filters) !== JSON.stringify(EMPTY_SHIPMENT_FILTERS);
  }
}
