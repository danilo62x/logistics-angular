import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { AvatarComponent } from '../ui/avatar.component';
import type { Driver, DriverStatus } from '../../data/types';

const DOT: Record<DriverStatus, string> = {
  disponivel: 'bg-success-500',
  em_rota: 'bg-brand-500',
  folga: 'bg-gray-400',
};

const TEXT: Record<DriverStatus, string> = {
  disponivel: 'text-success-600',
  em_rota: 'text-brand-600 dark:text-brand-400',
  folga: 'text-muted',
};

@Component({
  selector: 'app-presence-dot',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center gap-1.5" *transloco="let t">
      <span [class]="'h-2.5 w-2.5 rounded-full ' + dot()"></span>
      @if (withLabel) { <span [class]="'text-xs font-medium ' + text()">{{ t('driverStatus.' + status) }}</span> }
    </span>
  `,
})
export class PresenceDotComponent {
  @Input({ required: true }) status!: DriverStatus;
  @Input() withLabel = false;
  dot() {
    return DOT[this.status];
  }
  text() {
    return TEXT[this.status];
  }
}

@Component({
  selector: 'app-driver-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent, AvatarComponent, PresenceDotComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex items-center gap-4 rounded-2xl border p-4 shadow-theme-sm" *transloco="let t">
      <app-avatar [src]="driver.photo" [name]="driver.name" size="lg" />
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <p class="truncate text-sm font-semibold text-heading">{{ driver.name }}</p>
          <app-presence-dot [status]="driver.status" />
        </div>
        <p class="text-xs text-muted">CNH {{ driver.cnhCategory }} · {{ driver.cnh }}</p>
        <div class="mt-1 flex items-center gap-3 text-xs text-muted">
          <span class="inline-flex items-center gap-1">
            <app-icon name="package" [size]="13" /> {{ t('drivers.deliveries', { count: driver.deliveries }) }}
          </span>
          <span class="inline-flex items-center gap-1">
            <app-icon name="check-circle" [size]="13" /> {{ driver.onTimeRate }}%
          </span>
        </div>
      </div>
    </div>
  `,
})
export class DriverCardComponent {
  @Input({ required: true }) driver!: Driver;
}
