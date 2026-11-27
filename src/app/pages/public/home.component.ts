import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../../components/ui/icon-base.component';
import { MapPanelComponent, type MapPin } from '../../components/lg/map-panel.component';
import { TrackService } from '../../core/services/track.service';
import { HUBS } from '../../data/mock';
import { usePageTitle } from '../../core/page-title';

const SERVICE_KEYS = ['expresso', 'economico', 'carga'] as const;
const SERVICE_ICON: Record<string, string> = { expresso: 'zap', economico: 'package', carga: 'box' };

const STATS = [
  { value: '98.4%', key: 'onTime' },
  { value: '2.1M', key: 'deliveries' },
  { value: '1.2k', key: 'cities' },
  { value: '380', key: 'vehicles' },
];

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, FormsModule, TranslocoModule, IconComponent, MapPanelComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <!-- Hero -->
      <section class="relative overflow-hidden">
        <div class="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-white dark:from-gray-900 dark:via-gray-dark dark:to-gray-900"></div>
        <div class="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <app-icon name="truck" [size]="14" /> {{ t('landing.badge') }}
            </span>
            <h1 class="mt-5 text-title-md font-bold leading-tight text-heading sm:text-title-lg">{{ t('landing.heroTitle') }}</h1>
            <p class="mt-5 max-w-lg text-base text-muted">{{ t('landing.heroSubtitle') }}</p>

            <form (ngSubmit)="handleTrack()" class="mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
              <div class="relative flex-1">
                <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                  <app-icon name="search" [size]="18" />
                </span>
                <input
                  [(ngModel)]="code"
                  name="code"
                  [placeholder]="t('landing.trackPlaceholder')"
                  class="h-12 w-full rounded-xl border border-themed bg-card-bg pl-11 pr-3 text-sm text-body shadow-theme-xs surface-card focus-ring"
                />
              </div>
              <button type="submit" class="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
                <app-icon name="map-pin" [size]="16" /> {{ t('landing.trackCta') }}
              </button>
            </form>
            <p class="mt-2 text-xs text-muted">{{ t('landing.trackHint') }}</p>

            <div class="mt-8 flex flex-wrap gap-3">
              <a routerLink="/cotacao" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
                {{ t('nav.getQuote') }} <app-icon name="arrow-right" [size]="16" />
              </a>
              <a routerLink="/servicos" class="flex h-11 items-center rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                {{ t('nav.services') }}
              </a>
            </div>
          </div>

          <div class="relative">
            <app-map-panel [pins]="heroPins" [path]="heroPath" [current]="{ x: 53, y: 50, label: '' }" [height]="400" className="shadow-theme-lg" />
          </div>
        </div>
      </section>

      <!-- Stats -->
      <section class="border-y border-themed surface-card">
        <div class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          @for (s of stats; track s.key) {
            <div class="text-center">
              <p class="text-title-sm font-bold text-brand-600 dark:text-brand-400">{{ s.value }}</p>
              <p class="mt-1 text-sm text-muted">{{ t('landing.stats.' + s.key) }}</p>
            </div>
          }
        </div>
      </section>

      <!-- Services -->
      <section id="features" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="text-title-sm font-bold text-heading">{{ t('landing.servicesTitle') }}</h2>
          <p class="mt-3 text-muted">{{ t('landing.servicesSubtitle') }}</p>
        </div>
        <div class="mt-10 grid gap-6 md:grid-cols-3">
          @for (key of serviceKeys; track key) {
            <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="serviceIcon[key]" [size]="24" />
              </span>
              <h3 class="mt-4 text-lg font-semibold text-heading">{{ t('service.' + key) }}</h3>
              <p class="mt-2 text-sm text-muted">{{ t('landing.serviceDesc.' + key) }}</p>
            </div>
          }
        </div>
      </section>

      <!-- CTA -->
      <section class="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div class="overflow-hidden rounded-3xl bg-brand-500 px-8 py-14 text-center text-white shadow-theme-lg">
          <h2 class="text-title-sm font-bold">{{ t('landing.ctaTitle') }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-brand-50">{{ t('landing.ctaSubtitle') }}</p>
          <a routerLink="/cotacao" class="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
            {{ t('nav.getQuote') }} <app-icon name="arrow-right" [size]="16" />
          </a>
        </div>
      </section>
    </ng-container>
  `,
})
export class HomePageComponent {
  private router = inject(Router);
  private track = inject(TrackService);

  readonly stats = STATS;
  readonly serviceKeys = SERVICE_KEYS;
  readonly serviceIcon = SERVICE_ICON;

  code = this.track.draft();

  readonly heroPins: MapPin[] = [
    { coord: HUBS['saoPaulo'], kind: 'origin', color: 'brand', label: HUBS['saoPaulo'].label },
    { coord: HUBS['brasilia'], kind: 'stop', color: 'gray', seq: 2 },
    { coord: HUBS['salvador'], kind: 'destination', color: 'success', label: HUBS['salvador'].label },
  ];
  readonly heroPath = [HUBS['saoPaulo'], HUBS['brasilia'], HUBS['salvador']];

  constructor() {
    usePageTitle();
  }

  handleTrack() {
    const code = this.code.trim();
    if (!code) return;
    this.track.setDraft(code);
    this.router.navigate(['/rastrear'], { queryParams: { code } });
  }
}
