import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { AuthService } from '../../core/services/auth.service';
import { OpsService } from '../../core/services/ops.service';
import { DELIVERY_SERIES } from '../../data/mock';
import { computeMetrics, byStatus, byRegion, activeRoutes, driverName, vehiclePlate } from '../../data/query';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { KpiCardComponent } from '../../components/lg/kpi-card.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { StatusPillComponent, RouteStatusPillComponent } from '../../components/lg/status-pill.component';
import { EtaBadgeComponent } from '../../components/lg/eta-badge.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import type { ShipmentStatus } from '../../data/types';
import { usePageTitle } from '../../core/page-title';

const STATUS_KEYS: ShipmentStatus[] = ['criado', 'coletado', 'em_transito', 'saiu_entrega', 'entregue', 'falha'];
const STATUS_COLORS = ['#667085', '#9cb9ff', '#465fff', '#f79009', '#12b76a', '#f04438'];

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    KpiCardComponent,
    ApexChartComponent,
    StatusPillComponent,
    RouteStatusPillComponent,
    EtaBadgeComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-kpi-card [title]="t('dashboard.kpis.deliveriesToday')" [value]="m().deliveriesToday" icon="package" accent="brand" trend="up" trendValue="8%" />
        <app-kpi-card [title]="t('dashboard.kpis.inRoute')" [value]="m().inRoute" icon="truck" accent="info" />
        <app-kpi-card [title]="t('dashboard.kpis.late')" [value]="m().late" icon="alert-triangle" [accent]="m().late > 0 ? 'error' : 'success'" />
        <app-kpi-card [title]="t('dashboard.kpis.onTime')" [value]="m().onTimeRate + '%'" icon="check-circle" accent="success" trend="up" trendValue="2%" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.deliveryTrend') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="area" [height]="300" [series]="deliverySeries()" [options]="deliveryOptions" />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.byStatus') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="donut" [height]="300" [series]="statusSeries()" [options]="statusDonutOptions()" />
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.byRegion') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="bar" [height]="300" [series]="regionSeries()" [options]="regionOptions()" />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentDeliveries') }}</h3>
            <a routerLink="/app/pedidos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          <div class="mt-4 overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-themed text-muted">
                  <th class="pb-2 pr-4 font-medium">{{ t('shipments.columns.code') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('shipments.columns.destination') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('shipments.columns.status') }}</th>
                  <th class="pb-2 font-medium">{{ t('shipments.columns.eta') }}</th>
                </tr>
              </thead>
              <tbody>
                @for (s of recent(); track s.id) {
                  <tr class="border-b border-themed last:border-0">
                    <td class="py-3 pr-4 font-medium text-brand-600 dark:text-brand-400">{{ s.code }}</td>
                    <td class="py-3 pr-4 text-body">{{ s.destination.city }}</td>
                    <td class="py-3 pr-4"><app-status-pill [status]="s.status" /></td>
                    <td class="py-3"><app-eta-badge [iso]="s.eta" [status]="s.status" /></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="mt-5 surface-card rounded-2xl border p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.activeRoutes') }}</h3>
          <a routerLink="/app/rotas" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
        </div>
        <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (r of active(); track r.id) {
            <a routerLink="/app/rotas" class="rounded-xl border border-themed p-4 transition hover:border-brand-300">
              <div class="flex items-center justify-between">
                <span class="font-semibold text-heading">{{ r.code }}</span>
                <app-route-status-pill [status]="r.status" />
              </div>
              <p class="mt-2 flex items-center gap-1.5 text-sm text-body">
                <app-icon name="wheel" [size]="14" /> {{ driverName(ops.drivers(), r.driverId) }}
              </p>
              <p class="mt-1 flex items-center gap-1.5 text-xs text-muted">
                <app-icon name="truck" [size]="13" /> {{ vehiclePlate(ops.vehicles(), r.vehicleId) }} · {{ doneCount(r) }}/{{ r.stops.length }} {{ t('routes.stops') }}
              </p>
            </a>
          }
        </div>
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  auth = inject(AuthService);
  ops = inject(OpsService);
  private transloco = inject(TranslocoService);

  driverName = driverName;
  vehiclePlate = vehiclePlate;

  readonly m = computed(() => computeMetrics(this.ops.shipments()));
  readonly statusCounts = computed(() => byStatus(this.ops.shipments()));
  readonly regions = computed(() => byRegion(this.ops.shipments()));
  readonly active = computed(() => activeRoutes(this.ops.routes()));
  readonly recent = computed(() =>
    [...this.ops.shipments()]
      .filter((s) => s.status === 'entregue' || s.status === 'saiu_entrega' || s.status === 'em_transito')
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
      .slice(0, 6)
  );

  readonly deliverySeries = computed(() => {
    this.transloco.getActiveLang();
    return [
      { name: this.transloco.translate('dashboard.legend.delivered'), data: DELIVERY_SERIES.delivered },
      { name: this.transloco.translate('dashboard.legend.dispatched'), data: DELIVERY_SERIES.dispatched },
    ];
  });

  readonly statusSeries = computed(() => STATUS_KEYS.map((s) => this.statusCounts()[s]));
  readonly regionSeries = computed(() => {
    this.transloco.getActiveLang();
    return [{ name: this.transloco.translate('dashboard.shipments'), data: this.regions().map((r) => r.count) }];
  });

  readonly deliveryOptions: ApexOptions = {
    chart: { stacked: false },
    xaxis: { categories: DELIVERY_SERIES.categories },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#12b76a', '#465fff'],
  };

  readonly statusDonutOptions = computed<ApexOptions>(() => {
    this.transloco.getActiveLang();
    return {
      labels: STATUS_KEYS.map((s) => this.transloco.translate('shipmentStatus.' + s)),
      colors: STATUS_COLORS,
      legend: { position: 'bottom' },
      plotOptions: { pie: { donut: { size: '68%' } } },
      stroke: { width: 0 },
    };
  });

  readonly regionOptions = computed<ApexOptions>(() => ({
    chart: { type: 'bar' },
    plotOptions: { bar: { horizontal: true, borderRadius: 4, distributed: true, barHeight: '60%' } },
    xaxis: { categories: this.regions().map((r) => r.region) },
    colors: ['#465fff', '#0ba5ec', '#12b76a', '#f79009', '#7592ff'],
    legend: { show: false },
    dataLabels: { enabled: true },
  }));

  constructor() {
    usePageTitle('dashboard.title');
  }

  doneCount(r: { stops: { done: boolean }[] }) {
    return r.stops.filter((s) => s.done).length;
  }
}
