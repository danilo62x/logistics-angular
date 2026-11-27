import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { BadgeComponent } from '../ui/badge.component';
import { formatKm } from '../../lib/format';
import type { Vehicle, VehicleStatus } from '../../data/types';

const STATUS: Record<VehicleStatus, { color: 'success' | 'warning' | 'gray'; icon: string }> = {
  ativo: { color: 'success', icon: 'check' },
  manutencao: { color: 'warning', icon: 'settings' },
  inativo: { color: 'gray', icon: 'x' },
};

const TYPE_ICON: Record<Vehicle['type'], string> = {
  van: 'truck',
  truck: 'truck',
  carreta: 'truck',
  moto: 'navigation',
};

@Component({
  selector: 'app-vehicle-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-badge [color]="cfg.color" [icon]="cfg.icon">{{ t('vehicleStatus.' + status) }}</app-badge>
    </ng-container>
  `,
})
export class VehicleStatusPillComponent {
  @Input({ required: true }) status!: VehicleStatus;
  get cfg() {
    return STATUS[this.status];
  }
}

@Component({
  selector: 'tr[app-vehicle-row]',
  standalone: true,
  imports: [TranslocoModule, IconComponent, VehicleStatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5' },
  template: `
    <ng-container *transloco="let t">
      <td class="px-5 py-3">
        <div class="flex items-center gap-3">
          <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <app-icon [name]="typeIcon" [size]="18" />
          </span>
          <div>
            <p class="font-semibold text-heading">{{ vehicle.plate }}</p>
            <p class="text-xs text-muted">{{ vehicle.model }}</p>
          </div>
        </div>
      </td>
      <td class="px-5 py-3 text-body">{{ t('vehicleType.' + vehicle.type) }}</td>
      <td class="px-5 py-3 text-body">{{ capacity }}</td>
      <td class="px-5 py-3 text-body">{{ km }}</td>
      <td class="px-5 py-3">
        <div class="flex items-center gap-2">
          <div class="h-1.5 w-16 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div [class]="'h-full rounded-full ' + fuelClass" [style.width]="vehicle.fuel + '%'"></div>
          </div>
          <span class="text-xs text-muted">{{ vehicle.fuel }}%</span>
        </div>
      </td>
      <td class="px-5 py-3">
        <app-vehicle-status-pill [status]="vehicle.status" />
      </td>
    </ng-container>
  `,
})
export class VehicleRowComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) vehicle!: Vehicle;

  get typeIcon() {
    return TYPE_ICON[this.vehicle.type];
  }
  get capacity() {
    return this.vehicle.capacityKg >= 1000 ? `${(this.vehicle.capacityKg / 1000).toFixed(0)} t` : `${this.vehicle.capacityKg} kg`;
  }
  get km() {
    return formatKm(this.vehicle.km, this.transloco.getActiveLang());
  }
  get fuelClass() {
    return this.vehicle.fuel < 25 ? 'bg-error-500' : this.vehicle.fuel < 50 ? 'bg-warning-500' : 'bg-success-500';
  }
}
