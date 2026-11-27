import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { OpsService } from '../../core/services/ops.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent } from '../../components/ui/tabs.component';
import { DriverCardComponent } from '../../components/lg/driver-card.component';
import { VehicleRowComponent } from '../../components/lg/vehicle-row.component';
import type { Crumb } from '../../components/ui/breadcrumb.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-drivers-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, TabsComponent, DriverCardComponent, VehicleRowComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('drivers.title')" [subtitle]="t('drivers.subtitle')" [crumbs]="crumbs()" />

      <app-tabs
        [tabs]="[
          { label: t('drivers.tabDrivers'), icon: 'wheel' },
          { label: t('drivers.tabFleet'), icon: 'truck' }
        ]"
        [value]="tab()"
        (onChange)="tab.set($event)"
      >
        @switch (tab()) {
          @case (0) {
            <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              @for (d of ops.drivers(); track d.id) {
                <app-driver-card [driver]="d" />
              }
            </div>
          }
          @case (1) {
            <div class="surface-card overflow-hidden rounded-2xl border">
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead>
                    <tr class="border-b border-themed text-muted">
                      <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.plate') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.type') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.capacity') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.km') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.fuel') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.status') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (v of ops.vehicles(); track v.id) {
                      <tr app-vehicle-row [vehicle]="v"></tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }
        }
      </app-tabs>
    </ng-container>
  `,
})
export class DriversPageComponent {
  ops = inject(OpsService);
  private transloco = inject(TranslocoService);

  readonly tab = signal(0);

  readonly crumbs = computed<Crumb[]>(() => {
    this.transloco.getActiveLang();
    return [
      { label: this.transloco.translate('appNav.dashboard'), href: '/app', icon: 'dashboard' },
      { label: this.transloco.translate('drivers.title') },
    ];
  });

  constructor() {
    usePageTitle('drivers.title');
  }
}
