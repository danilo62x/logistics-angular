import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { OpsService } from '../../core/services/ops.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { MapPanelComponent, type MapPin } from '../../components/lg/map-panel.component';
import { StatusPillComponent } from '../../components/lg/status-pill.component';
import { EtaBadgeComponent } from '../../components/lg/eta-badge.component';
import { ShipmentDrawerComponent } from '../../components/lg/shipment-drawer.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import type { Crumb } from '../../components/ui/breadcrumb.component';
import type { ShipmentStatus } from '../../data/types';
import { usePageTitle } from '../../core/page-title';

const LIVE_STATUSES: ShipmentStatus[] = ['em_transito', 'saiu_entrega'];

const STATUS_COLOR: Record<string, MapPin['color']> = {
  em_transito: 'brand',
  saiu_entrega: 'warning',
};

@Component({
  selector: 'app-live-map-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    MapPanelComponent,
    StatusPillComponent,
    EtaBadgeComponent,
    ShipmentDrawerComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('liveMap.title')" [subtitle]="t('liveMap.subtitle')" [crumbs]="crumbs()" [hasAction]="true">
        <select
          [(ngModel)]="statusFilter"
          class="h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring"
        >
          <option value="all">{{ t('liveMap.allStatuses') }}</option>
          @for (s of liveStatuses; track s) {
            <option [value]="s">{{ t('shipmentStatus.' + s) }}</option>
          }
        </select>
      </app-page-header>

      <div class="grid gap-5 lg:grid-cols-3">
        <div class="lg:col-span-2">
          <app-map-panel [pins]="pins()" [current]="null" [height]="560" />
          <div class="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
            <span class="inline-flex items-center gap-1.5"><span class="h-3 w-3 rounded-full bg-brand-500"></span> {{ t('shipmentStatus.em_transito') }}</span>
            <span class="inline-flex items-center gap-1.5"><span class="h-3 w-3 rounded-full bg-warning-500"></span> {{ t('shipmentStatus.saiu_entrega') }}</span>
            <span>{{ t('liveMap.vehiclesShown', { count: live().length }) }}</span>
          </div>
        </div>

        <div class="surface-card flex max-h-[600px] flex-col overflow-hidden rounded-2xl border">
          <div class="border-b border-themed px-4 py-3">
            <h3 class="text-sm font-semibold text-heading">{{ t('liveMap.activeList') }}</h3>
          </div>
          <ul class="flex-1 divide-y divide-themed overflow-y-auto">
            @for (s of live(); track s.id) {
              <li>
                <button
                  type="button"
                  (click)="selectedId.set(s.id)"
                  (dblclick)="drawerId.set(s.id)"
                  [class]="
                    'flex w-full flex-col gap-1.5 px-4 py-3 text-left transition hover:bg-gray-50 dark:hover:bg-white/5 ' +
                    (s.id === selectedId() ? 'bg-brand-50/60 dark:bg-brand-500/10' : '')
                  "
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-sm font-semibold text-brand-600 dark:text-brand-400">{{ s.code }}</span>
                    <app-status-pill [status]="s.status" />
                  </div>
                  <p class="flex items-center gap-1.5 text-xs text-muted">
                    <app-icon name="navigation" [size]="12" /> {{ s.destination.city }}
                  </p>
                  <app-eta-badge [iso]="s.eta" [status]="s.status" />
                  <span
                    role="button"
                    tabindex="0"
                    (click)="openDrawer($event, s.id)"
                    (keydown.enter)="openDrawer($event, s.id)"
                    class="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
                  >
                    {{ t('liveMap.details') }} <app-icon name="chevron-right" [size]="12" />
                  </span>
                </button>
              </li>
            }
            @if (live().length === 0) {
              <li class="px-4 py-10 text-center text-sm text-muted">{{ t('liveMap.empty') }}</li>
            }
          </ul>
        </div>
      </div>

      <app-shipment-drawer [shipment]="drawerShipment()" (closed)="drawerId.set(null)" />
    </ng-container>
  `,
})
export class LiveMapPageComponent {
  ops = inject(OpsService);
  private transloco = inject(TranslocoService);

  readonly liveStatuses = LIVE_STATUSES;

  private _statusFilter = signal<ShipmentStatus | 'all'>('all');
  get statusFilter() {
    return this._statusFilter();
  }
  set statusFilter(v: ShipmentStatus | 'all') {
    this._statusFilter.set(v);
  }

  readonly selectedId = signal<number | null>(null);
  readonly drawerId = signal<number | null>(null);

  readonly live = computed(() =>
    this.ops
      .shipments()
      .filter(
        (s) => LIVE_STATUSES.includes(s.status) && s.currentCoord && (this._statusFilter() === 'all' || s.status === this._statusFilter())
      )
  );

  readonly pins = computed<MapPin[]>(() =>
    this.live().map((s) => ({
      coord: s.currentCoord!,
      kind: 'vehicle',
      color: STATUS_COLOR[s.status] ?? 'brand',
      label: s.code,
      selected: s.id === this.selectedId(),
      onClick: () => this.selectedId.set(s.id),
    }))
  );

  readonly drawerShipment = computed(() => this.ops.shipments().find((s) => s.id === this.drawerId()) ?? null);

  readonly crumbs = computed<Crumb[]>(() => {
    this.transloco.getActiveLang();
    return [
      { label: this.transloco.translate('appNav.dashboard'), href: '/app', icon: 'dashboard' },
      { label: this.transloco.translate('liveMap.title') },
    ];
  });

  constructor() {
    usePageTitle('liveMap.title');
  }

  openDrawer(e: Event, id: number) {
    e.stopPropagation();
    this.drawerId.set(id);
  }
}
