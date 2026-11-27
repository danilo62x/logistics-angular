import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { AvatarComponent } from '../ui/avatar.component';
import { RouteStatusPillComponent } from './status-pill.component';
import { formatKm, formatDuration, formatDate } from '../../lib/format';
import { driverName, vehiclePlate } from '../../data/query';
import type { DeliveryRoute, Driver, Vehicle } from '../../data/types';

@Component({
  selector: 'app-route-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent, AvatarComponent, RouteStatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      *transloco="let t"
      type="button"
      (click)="clicked.emit()"
      [class]="
        'surface-card w-full rounded-2xl border p-4 text-left shadow-theme-sm transition hover:border-brand-300 ' +
        (selected ? 'border-brand-500 ring-2 ring-brand-500/15' : '')
      "
    >
      <div class="flex items-center justify-between">
        <span class="text-sm font-bold text-heading">{{ route.code }}</span>
        <app-route-status-pill [status]="route.status" />
      </div>

      <div class="mt-3 flex items-center gap-2">
        <app-avatar [src]="driver?.photo" [name]="driver?.name" size="xs" />
        <span class="text-sm text-body">{{ driverName(drivers, route.driverId) }}</span>
        <span class="ml-auto inline-flex items-center gap-1 text-xs text-muted">
          <app-icon name="truck" [size]="13" /> {{ vehiclePlate(vehicles, route.vehicleId) }}
        </span>
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span class="inline-flex items-center gap-1">
          <app-icon name="map-pin" [size]="13" /> {{ t('routes.stopsCount', { count: route.stops.length }) }}
        </span>
        <span class="inline-flex items-center gap-1">
          <app-icon name="route" [size]="13" /> {{ km(route.distanceKm) }}
        </span>
        <span class="inline-flex items-center gap-1">
          <app-icon name="clock" [size]="13" /> {{ duration(route.durationMin) }}
        </span>
        <span class="inline-flex items-center gap-1">
          <app-icon name="calendar" [size]="13" /> {{ date(route.date) }}
        </span>
      </div>

      @if (route.status !== 'planejada') {
        <div class="mt-3">
          <div class="flex items-center justify-between text-xs text-muted">
            <span>{{ t('routes.progress') }}</span>
            <span class="font-medium text-body">{{ doneCount }}/{{ route.stops.length }}</span>
          </div>
          <div class="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div class="h-full rounded-full bg-brand-500 transition-all" [style.width]="progress + '%'"></div>
          </div>
        </div>
      }
    </button>
  `,
})
export class RouteCardComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) route!: DeliveryRoute;
  @Input({ required: true }) drivers!: Driver[];
  @Input({ required: true }) vehicles!: Vehicle[];
  @Input() selected = false;
  @Output() clicked = new EventEmitter<void>();

  driverName = driverName;
  vehiclePlate = vehiclePlate;

  get driver() {
    return this.drivers.find((d) => d.id === this.route.driverId);
  }
  get doneCount() {
    return this.route.stops.filter((s) => s.done).length;
  }
  get progress() {
    return this.route.stops.length === 0 ? 0 : Math.round((this.doneCount / this.route.stops.length) * 100);
  }
  km(v: number) {
    return formatKm(v, this.transloco.getActiveLang());
  }
  duration(v: number) {
    return formatDuration(v);
  }
  date(v: string) {
    return formatDate(v, this.transloco.getActiveLang());
  }
}
