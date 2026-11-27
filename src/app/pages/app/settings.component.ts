import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent } from '../../components/ui/tabs.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import type { Crumb } from '../../components/ui/breadcrumb.component';
import { usePageTitle } from '../../core/page-title';

const ZONES = ['Sudeste', 'Sul', 'Nordeste', 'Centro-Oeste', 'Norte'];
const NOTIF_KEYS = ['delivered', 'late', 'routeStart', 'maintenance'];

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, PageHeaderComponent, TabsComponent, SwitchToggleComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" [crumbs]="crumbs()" />

      <app-tabs
        [tabs]="[
          { label: t('settings.tabs.profile'), icon: 'user' },
          { label: t('settings.tabs.operation'), icon: 'route' },
          { label: t('settings.tabs.notifications'), icon: 'bell' }
        ]"
        [value]="tab()"
        (onChange)="tab.set($event)"
      >
        @switch (tab()) {
          @case (0) {
            <div class="surface-card max-w-xl space-y-4 rounded-2xl border p-6">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
                <input [(ngModel)]="name" [class]="inputClass" />
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
                <input [(ngModel)]="email" type="email" [class]="inputClass" />
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.company') }}</label>
                <input [(ngModel)]="company" [class]="inputClass" />
              </div>
              <button
                type="button"
                (click)="saveProfile()"
                class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <app-icon name="check" [size]="16" /> {{ t('settings.save') }}
              </button>
            </div>
          }
          @case (1) {
            <div class="surface-card max-w-xl rounded-2xl border p-6">
              <h3 class="text-sm font-semibold text-heading">{{ t('settings.operation.zonesTitle') }}</h3>
              <p class="mt-1 text-xs text-muted">{{ t('settings.operation.zonesDesc') }}</p>
              <ul class="mt-4 divide-y divide-themed">
                @for (z of zones; track z) {
                  <li class="flex items-center justify-between py-3">
                    <span class="flex items-center gap-2 text-sm text-body">
                      <app-icon name="map-pin" [size]="16" class="text-muted" /> {{ z }}
                    </span>
                    <app-switch-toggle [checked]="zoneState()[z]" (changed)="setZone(z, $event)" />
                  </li>
                }
              </ul>
            </div>
          }
          @case (2) {
            <div class="surface-card max-w-xl rounded-2xl border p-6">
              <ul class="divide-y divide-themed">
                @for (k of notifKeys; track k) {
                  <li class="flex items-center justify-between py-3">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ t('settings.notifications.' + k + '.title') }}</p>
                      <p class="text-xs text-muted">{{ t('settings.notifications.' + k + '.desc') }}</p>
                    </div>
                    <app-switch-toggle [checked]="notifState()[k]" (changed)="setNotif(k, $event)" />
                  </li>
                }
              </ul>
            </div>
          }
        }
      </app-tabs>
    </ng-container>
  `,
})
export class SettingsPageComponent {
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly tab = signal(0);
  readonly inputClass = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring';

  name = this.auth.user()?.name ?? '';
  email = this.auth.user()?.email ?? '';
  company = this.auth.user()?.company ?? '';

  readonly zones = ZONES;
  readonly notifKeys = NOTIF_KEYS;

  readonly zoneState = signal<Record<string, boolean>>({ Sudeste: true, Sul: true, Nordeste: true, 'Centro-Oeste': false, Norte: false });
  readonly notifState = signal<Record<string, boolean>>({ delivered: true, late: true, routeStart: false, maintenance: true });

  readonly crumbs = computed<Crumb[]>(() => {
    this.transloco.getActiveLang();
    return [
      { label: this.transloco.translate('appNav.dashboard'), href: '/app', icon: 'dashboard' },
      { label: this.transloco.translate('settings.title') },
    ];
  });

  constructor() {
    usePageTitle('settings.title');
  }

  setZone(z: string, v: boolean) {
    this.zoneState.update((s) => ({ ...s, [z]: v }));
  }
  setNotif(k: string, v: boolean) {
    this.notifState.update((s) => ({ ...s, [k]: v }));
  }
  saveProfile() {
    this.auth.updateProfile({ name: this.name, email: this.email, company: this.company });
    this.ui.notifySuccess(this.transloco.translate('settings.saved'));
  }
}
