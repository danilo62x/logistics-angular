import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { OpsService } from '../../core/services/ops.service';
import { UiService } from '../../core/services/ui.service';
import { routeStops, driverName, vehiclePlate } from '../../data/query';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { RouteCardComponent } from '../../components/lg/route-card.component';
import { StopListComponent } from '../../components/lg/stop-list.component';
import { MapPanelComponent, type MapPin } from '../../components/lg/map-panel.component';
import { RouteStatusPillComponent } from '../../components/lg/status-pill.component';
import { ShipmentDrawerComponent } from '../../components/lg/shipment-drawer.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import type { Crumb } from '../../components/ui/breadcrumb.component';
import { formatKm, formatDuration } from '../../lib/format';
import { TODAY } from '../../data/mock';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-routes-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    RouteCardComponent,
    StopListComponent,
    MapPanelComponent,
    RouteStatusPillComponent,
    ShipmentDrawerComponent,
    ModalComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('routes.title')" [subtitle]="t('routes.subtitle')" [crumbs]="crumbs()" [hasAction]="true">
        <button
          type="button"
          (click)="modalOpen.set(true)"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <app-icon name="plus" [size]="16" /> {{ t('routes.create') }}
        </button>
      </app-page-header>

      <div class="grid gap-5 lg:grid-cols-5">
        <div class="space-y-3 lg:col-span-2">
          @for (r of ops.routes(); track r.id) {
            <app-route-card
              [route]="r"
              [drivers]="ops.drivers()"
              [vehicles]="ops.vehicles()"
              [selected]="r.id === activeRouteId()"
              (clicked)="selectedRouteId.set(r.id)"
            />
          }
        </div>

        <div class="lg:col-span-3">
          @if (route(); as r) {
            <div class="space-y-5">
              <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 class="text-lg font-bold text-heading">{{ r.code }}</h3>
                    <p class="text-sm text-muted">{{ driverName(ops.drivers(), r.driverId) }} · {{ vehiclePlate(ops.vehicles(), r.vehicleId) }}</p>
                  </div>
                  <app-route-status-pill [status]="r.status" />
                </div>
                <div class="mt-4 flex flex-wrap gap-4 text-sm text-muted">
                  <span class="inline-flex items-center gap-1.5"><app-icon name="route" [size]="15" /> {{ km(r.distanceKm) }}</span>
                  <span class="inline-flex items-center gap-1.5"><app-icon name="clock" [size]="15" /> {{ duration(r.durationMin) }}</span>
                  <span class="inline-flex items-center gap-1.5"><app-icon name="map-pin" [size]="15" /> {{ t('routes.stopsCount', { count: r.stops.length }) }}</span>
                </div>
                @if (r.status !== 'concluida') {
                  <div class="mt-4 flex gap-2">
                    @if (r.status === 'planejada') {
                      <button
                        type="button"
                        (click)="start(r.id)"
                        class="flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600"
                      >
                        <app-icon name="truck" [size]="15" /> {{ t('routes.start') }}
                      </button>
                    }
                    @if (r.status === 'em_andamento') {
                      <button
                        type="button"
                        (click)="complete(r.id)"
                        class="flex h-9 items-center gap-1.5 rounded-lg bg-success-500 px-3 text-sm font-medium text-white transition hover:bg-success-600"
                      >
                        <app-icon name="check" [size]="15" /> {{ t('routes.complete') }}
                      </button>
                    }
                  </div>
                }
              </div>

              <app-map-panel [pins]="pins()" [path]="routePath()" [current]="r.currentCoord ?? null" [height]="300" />

              <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
                <h4 class="mb-4 text-sm font-semibold text-heading">{{ t('routes.stopsTitle') }}</h4>
                <app-stop-list [route]="r" [shipments]="ops.shipments()" (onSelectShipment)="shipmentId.set($event)" />
              </div>
            </div>
          } @else {
            <p class="text-muted">{{ t('routes.selectPrompt') }}</p>
          }
        </div>
      </div>

      <app-modal
        [open]="modalOpen()"
        [title]="t('routes.create')"
        [subtitle]="t('routes.createDesc')"
        [hasFooter]="true"
        (closed)="modalOpen.set(false)"
      >
        <div class="space-y-4">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('routes.driver') }}</label>
            <select [(ngModel)]="formDriverId" class="h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring">
              @for (d of ops.drivers(); track d.id) { <option [value]="d.id">{{ d.name }}</option> }
            </select>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('routes.vehicle') }}</label>
            <select [(ngModel)]="formVehicleId" class="h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring">
              @for (v of ops.vehicles(); track v.id) { <option [value]="v.id">{{ v.plate }} — {{ v.model }}</option> }
            </select>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('routes.stopsField') }}</label>
            <input type="number" min="1" max="8" [(ngModel)]="formCount" class="h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring" />
          </div>
        </div>

        <ng-container modalFooter>
          <button type="button" (click)="modalOpen.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {{ t('common.cancel') }}
          </button>
          <button type="button" (click)="handleCreate()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
            {{ t('routes.create') }}
          </button>
        </ng-container>
      </app-modal>

      <app-shipment-drawer [shipment]="selectedShipment()" (closed)="shipmentId.set(null)" />
    </ng-container>
  `,
})
export class RoutesPageComponent {
  ops = inject(OpsService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  driverName = driverName;
  vehiclePlate = vehiclePlate;

  readonly selectedRouteId = signal<number | null>(this.ops.routes()[0]?.id ?? null);
  readonly shipmentId = signal<number | null>(null);
  readonly modalOpen = signal(false);

  formDriverId = this.ops.drivers()[0]?.id ?? 1;
  formVehicleId = this.ops.vehicles()[0]?.id ?? 1;
  formCount = 3;

  readonly route = computed(() => this.ops.routes().find((r) => r.id === this.selectedRouteId()) ?? this.ops.routes()[0] ?? null);
  readonly activeRouteId = computed(() => this.route()?.id ?? -1);
  readonly selectedShipment = computed(() => this.ops.shipments().find((s) => s.id === this.shipmentId()) ?? null);

  readonly pins = computed<MapPin[]>(() => {
    const r = this.route();
    if (!r) return [];
    return routeStops(r, this.ops.shipments()).map((stop) => ({
      coord: stop.coord,
      seq: stop.seq,
      color: stop.done ? 'success' : 'brand',
      label: stop.shipment?.destination.name,
      onClick: () => stop.shipment && this.shipmentId.set(stop.shipment.id),
    }));
  });
  readonly routePath = computed(() => this.route()?.stops.map((s) => s.coord) ?? []);

  readonly crumbs = computed<Crumb[]>(() => {
    this.transloco.getActiveLang();
    return [
      { label: this.transloco.translate('appNav.dashboard'), href: '/app', icon: 'dashboard' },
      { label: this.transloco.translate('routes.title') },
    ];
  });

  constructor() {
    usePageTitle('routes.title');
  }

  km(v: number) {
    return formatKm(v, this.transloco.getActiveLang());
  }
  duration(v: number) {
    return formatDuration(v);
  }

  start(id: number) {
    this.ops.setRouteStatus(id, 'em_andamento');
    this.ui.notifySuccess(this.transloco.translate('routes.started'));
  }
  complete(id: number) {
    this.ops.setRouteStatus(id, 'concluida');
    this.ui.notifySuccess(this.transloco.translate('routes.completed'));
  }

  handleCreate() {
    const ids = this.ops.shipments().slice(0, Number(this.formCount)).map((s) => s.id);
    const created = this.ops.createRoute({
      driverId: Number(this.formDriverId),
      vehicleId: Number(this.formVehicleId),
      date: TODAY,
      shipmentIds: ids,
    });
    this.selectedRouteId.set(created.id);
    this.modalOpen.set(false);
    this.ui.notifySuccess(this.transloco.translate('routes.created', { code: created.code }));
  }
}
