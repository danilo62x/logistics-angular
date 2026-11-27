import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { OpsService } from '../../core/services/ops.service';
import { filterShipments, paginate, type ShipmentFilters } from '../../data/query';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { FilterBarComponent } from '../../components/lg/filter-bar.component';
import { StatusPillComponent, ServiceBadgeComponent } from '../../components/lg/status-pill.component';
import { EtaBadgeComponent } from '../../components/lg/eta-badge.component';
import { ShipmentDrawerComponent } from '../../components/lg/shipment-drawer.component';
import { PaginationComponent } from '../../components/ui/pagination.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import type { Crumb } from '../../components/ui/breadcrumb.component';
import { formatWeight } from '../../lib/format';
import type { Shipment } from '../../data/types';
import { usePageTitle } from '../../core/page-title';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-shipments-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    FilterBarComponent,
    StatusPillComponent,
    ServiceBadgeComponent,
    EtaBadgeComponent,
    ShipmentDrawerComponent,
    PaginationComponent,
    EmptyStateComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('shipments.title')" [subtitle]="t('shipments.subtitle')" [crumbs]="crumbs()" />

      <div class="space-y-5">
        <app-filter-bar [filters]="ops.filters()" (onChange)="onFilterChange($event)" (onReset)="onReset()" />

        <div class="surface-card overflow-hidden rounded-2xl border">
          @if (pageData().total === 0) {
            <app-empty-state icon="package" [title]="t('shipments.emptyTitle')" [description]="t('shipments.emptyDesc')" />
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                <thead>
                  <tr class="border-b border-themed text-muted">
                    <th class="px-5 py-3 font-medium">{{ t('shipments.columns.code') }}</th>
                    <th class="px-5 py-3 font-medium">{{ t('shipments.columns.route') }}</th>
                    <th class="px-5 py-3 font-medium">{{ t('shipments.columns.service') }}</th>
                    <th class="px-5 py-3 font-medium">{{ t('shipments.columns.weight') }}</th>
                    <th class="px-5 py-3 font-medium">{{ t('shipments.columns.status') }}</th>
                    <th class="px-5 py-3 font-medium">{{ t('shipments.columns.eta') }}</th>
                    <th class="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  @for (s of pageData().rows; track s.id) {
                    <tr (click)="selectedId.set(s.id)" class="cursor-pointer border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
                      <td class="px-5 py-3 font-medium text-brand-600 dark:text-brand-400">{{ s.code }}</td>
                      <td class="px-5 py-3 text-body">
                        <span class="flex items-center gap-1.5">
                          {{ s.origin.city.split(',')[0] }}
                          <app-icon name="arrow-right" [size]="12" class="text-muted" />
                          {{ s.destination.city.split(',')[0] }}
                        </span>
                      </td>
                      <td class="px-5 py-3"><app-service-badge [service]="s.service" /></td>
                      <td class="px-5 py-3 text-body">{{ weight(s.weight) }}</td>
                      <td class="px-5 py-3"><app-status-pill [status]="s.status" /></td>
                      <td class="px-5 py-3"><app-eta-badge [iso]="s.eta" [status]="s.status" /></td>
                      <td class="px-5 py-3 text-right">
                        <app-icon name="chevron-right" [size]="16" class="text-muted" />
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }

          @if (pageData().total > 0) {
            <div class="border-t border-themed p-4">
              <app-pagination
                [page]="pageData().page"
                [pageCount]="pageData().pageCount"
                [total]="pageData().total"
                [pageSize]="pageSize"
                (changed)="page.set($event)"
              />
            </div>
          }
        </div>
      </div>

      <app-shipment-drawer [shipment]="selected()" (closed)="selectedId.set(null)" />
    </ng-container>
  `,
})
export class ShipmentsPageComponent {
  ops = inject(OpsService);
  private transloco = inject(TranslocoService);

  readonly pageSize = PAGE_SIZE;
  readonly page = signal(1);
  readonly selectedId = signal<number | null>(null);

  readonly filtered = computed(() => filterShipments(this.ops.shipments(), this.ops.filters()));
  readonly pageData = computed(() => paginate(this.filtered(), this.page(), PAGE_SIZE));
  readonly selected = computed(() => this.ops.shipments().find((s) => s.id === this.selectedId()) ?? null);

  readonly crumbs = computed<Crumb[]>(() => {
    this.transloco.getActiveLang();
    return [
      { label: this.transloco.translate('appNav.dashboard'), href: '/app', icon: 'dashboard' },
      { label: this.transloco.translate('shipments.title') },
    ];
  });

  constructor() {
    usePageTitle('shipments.title');
  }

  onFilterChange(patch: Partial<ShipmentFilters>) {
    this.ops.setFilters(patch);
    this.page.set(1);
  }
  onReset() {
    this.ops.resetFilters();
    this.page.set(1);
  }
  weight(v: number) {
    return formatWeight(v, this.transloco.getActiveLang());
  }
}
