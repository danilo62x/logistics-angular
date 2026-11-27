import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { DrawerComponent } from '../ui/drawer.component';
import { IconComponent } from '../ui/icon-base.component';
import { StatusPillComponent, ServiceBadgeComponent } from './status-pill.component';
import { EtaBadgeComponent } from './eta-badge.component';
import { TrackingTimelineComponent } from './tracking-timeline.component';
import { MapPanelComponent, type MapPin } from './map-panel.component';
import { OpsService } from '../../core/services/ops.service';
import { UiService } from '../../core/services/ui.service';
import { formatWeight, formatCurrency, formatDate } from '../../lib/format';
import type { Shipment, ShipmentStatus } from '../../data/types';

const NEXT_STATUS: Partial<Record<ShipmentStatus, ShipmentStatus>> = {
  criado: 'coletado',
  coletado: 'em_transito',
  em_transito: 'saiu_entrega',
  saiu_entrega: 'entregue',
};

@Component({
  selector: 'app-shipment-drawer',
  standalone: true,
  imports: [
    TranslocoModule,
    DrawerComponent,
    IconComponent,
    StatusPillComponent,
    ServiceBadgeComponent,
    EtaBadgeComponent,
    TrackingTimelineComponent,
    MapPanelComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer [open]="!!shipment" [title]="shipment?.code" width="max-w-lg" (closed)="closed.emit()">
      @if (shipment; as s) {
        <div class="space-y-5" *transloco="let t">
          <div class="flex flex-wrap items-center gap-2">
            <app-status-pill [status]="s.status" />
            <app-service-badge [service]="s.service" />
            <app-eta-badge [iso]="s.eta" [status]="s.status" />
          </div>

          <app-map-panel [pins]="pins()" [path]="[s.origin.coord, s.destination.coord]" [current]="s.currentCoord ?? null" [height]="200" />

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.origin') }}</p>
              <p class="text-sm font-medium text-heading">{{ s.origin.city }}</p>
            </div>
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.destination') }}</p>
              <p class="text-sm font-medium text-heading">{{ s.destination.city }}</p>
            </div>
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.recipient') }}</p>
              <p class="text-sm font-medium text-heading">{{ s.destination.name }}</p>
            </div>
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.address') }}</p>
              <p class="text-sm font-medium text-heading">{{ s.destination.address }}</p>
            </div>
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.weight') }}</p>
              <p class="text-sm font-medium text-heading">{{ weight(s.weight) }}</p>
            </div>
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.volumes') }}</p>
              <p class="text-sm font-medium text-heading">{{ s.volumes }}</p>
            </div>
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.freight') }}</p>
              <p class="text-sm font-medium text-heading">{{ currency(s.freight) }}</p>
            </div>
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.created') }}</p>
              <p class="text-sm font-medium text-heading">{{ date(s.createdAt) }}</p>
            </div>
          </div>

          @if (next(); as n) {
            <button
              type="button"
              (click)="advance()"
              class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring"
            >
              <app-icon name="check-circle" [size]="16" />
              {{ t('shipments.advanceTo', { status: t('shipmentStatus.' + n) }) }}
            </button>
          }

          <div>
            <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('shipments.timeline') }}</h4>
            <app-tracking-timeline [events]="s.events" />
          </div>
        </div>
      }
    </app-drawer>
  `,
})
export class ShipmentDrawerComponent {
  private ops = inject(OpsService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  @Input() set shipment(v: Shipment | null) {
    this._shipment.set(v);
  }
  get shipment() {
    return this._shipment();
  }
  private _shipment = signal<Shipment | null>(null);
  @Output() closed = new EventEmitter<void>();

  readonly pins = computed<MapPin[]>(() => {
    const s = this._shipment();
    if (!s) return [];
    return [
      { coord: s.origin.coord, kind: 'origin', color: 'gray', label: s.origin.city },
      { coord: s.destination.coord, kind: 'destination', color: 'success', label: s.destination.city },
    ];
  });

  readonly next = computed(() => {
    const s = this._shipment();
    return s ? NEXT_STATUS[s.status] : undefined;
  });

  getActiveLang = () => this.transloco.getActiveLang();
  weight(v: number) {
    return formatWeight(v, this.transloco.getActiveLang());
  }
  currency(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  date(v: string) {
    return formatDate(v, this.transloco.getActiveLang());
  }

  advance() {
    const s = this._shipment();
    const n = this.next();
    if (!s || !n) return;
    this.ops.setShipmentStatus(s.id, n);
    this.ui.notifySuccess(this.transloco.translate('shipments.statusUpdated', { status: this.transloco.translate('shipmentStatus.' + n) }));
  }
}
