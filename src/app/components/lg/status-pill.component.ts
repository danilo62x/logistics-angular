import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { BadgeComponent } from '../ui/badge.component';
import type { ShipmentStatus, ServiceType, RouteStatus } from '../../data/types';

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray';

const MAP: Record<ShipmentStatus, { color: Color; icon: string }> = {
  criado: { color: 'gray', icon: 'package' },
  coletado: { color: 'brand', icon: 'box' },
  em_transito: { color: 'brand', icon: 'truck' },
  saiu_entrega: { color: 'warning', icon: 'navigation' },
  entregue: { color: 'success', icon: 'check' },
  falha: { color: 'error', icon: 'alert-triangle' },
};

@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-badge [color]="cfg.color" [icon]="cfg.icon">{{ t('shipmentStatus.' + status) }}</app-badge>
    </ng-container>
  `,
})
export class StatusPillComponent {
  @Input({ required: true }) status!: ShipmentStatus;
  get cfg() {
    return MAP[this.status];
  }
}

@Component({
  selector: 'app-service-badge',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-badge [color]="color" [icon]="icon" variant="soft">{{ t('service.' + service) }}</app-badge>
    </ng-container>
  `,
})
export class ServiceBadgeComponent {
  @Input({ required: true }) service!: ServiceType;
  get color(): Color {
    return this.service === 'expresso' ? 'brand' : this.service === 'carga' ? 'warning' : 'gray';
  }
  get icon() {
    return this.service === 'expresso' ? 'zap' : this.service === 'carga' ? 'box' : 'package';
  }
}

const ROUTE_CFG: Record<RouteStatus, { color: Color; icon: string }> = {
  planejada: { color: 'gray', icon: 'calendar' },
  em_andamento: { color: 'brand', icon: 'truck' },
  concluida: { color: 'success', icon: 'check' },
};

@Component({
  selector: 'app-route-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-badge [color]="cfg.color" [icon]="cfg.icon">{{ t('routeStatus.' + status) }}</app-badge>
    </ng-container>
  `,
})
export class RouteStatusPillComponent {
  @Input({ required: true }) status!: RouteStatus;
  get cfg() {
    return ROUTE_CFG[this.status];
  }
}
