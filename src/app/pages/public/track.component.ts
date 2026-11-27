import { ChangeDetectionStrategy, Component, Input, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../../components/ui/icon-base.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { StatusPillComponent, ServiceBadgeComponent } from '../../components/lg/status-pill.component';
import { EtaBadgeComponent } from '../../components/lg/eta-badge.component';
import { TrackingTimelineComponent } from '../../components/lg/tracking-timeline.component';
import { MapPanelComponent, type MapPin } from '../../components/lg/map-panel.component';
import { OpsService } from '../../core/services/ops.service';
import { TrackService } from '../../core/services/track.service';
import { findByCode } from '../../data/query';
import { formatWeight, formatDate } from '../../lib/format';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-track-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    IconComponent,
    EmptyStateComponent,
    StatusPillComponent,
    ServiceBadgeComponent,
    EtaBadgeComponent,
    TrackingTimelineComponent,
    MapPanelComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8" *transloco="let t">
      <div class="text-center">
        <h1 class="text-title-sm font-bold text-heading">{{ t('track.title') }}</h1>
        <p class="mt-2 text-muted">{{ t('track.subtitle') }}</p>
      </div>

      <form (ngSubmit)="handleSubmit()" class="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
        <div class="relative flex-1">
          <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
            <app-icon name="search" [size]="18" />
          </span>
          <input
            [(ngModel)]="code"
            name="code"
            [placeholder]="t('track.placeholder')"
            class="h-12 w-full rounded-xl border border-themed bg-card-bg pl-11 pr-3 text-sm text-body shadow-theme-xs surface-card focus-ring"
          />
        </div>
        <button type="submit" class="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="map-pin" [size]="16" /> {{ t('track.cta') }}
        </button>
      </form>

      @if (searched() && !shipment()) {
        <div class="mt-10 surface-card rounded-2xl border">
          <app-empty-state icon="package" [title]="t('track.notFoundTitle')" [description]="t('track.notFoundDesc')" />
        </div>
      }

      @if (shipment(); as s) {
        <div class="mt-10 grid gap-6 lg:grid-cols-5">
          <div class="lg:col-span-3 space-y-6">
            <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p class="text-xs text-muted">{{ t('track.code') }}</p>
                  <p class="text-lg font-bold text-heading">{{ s.code }}</p>
                </div>
                <app-status-pill [status]="s.status" />
              </div>
              <div class="mt-4 flex flex-wrap items-center gap-2">
                <app-service-badge [service]="s.service" />
                <app-eta-badge [iso]="s.eta" [status]="s.status" />
              </div>
              <div class="mt-5 grid grid-cols-2 gap-4 border-t border-themed pt-5 text-sm sm:grid-cols-4">
                <div>
                  <p class="text-xs text-muted">{{ t('shipments.fields.origin') }}</p>
                  <p class="font-medium text-heading">{{ s.origin.city }}</p>
                </div>
                <div>
                  <p class="text-xs text-muted">{{ t('shipments.fields.destination') }}</p>
                  <p class="font-medium text-heading">{{ s.destination.city }}</p>
                </div>
                <div>
                  <p class="text-xs text-muted">{{ t('shipments.fields.weight') }}</p>
                  <p class="font-medium text-heading">{{ weight(s.weight) }}</p>
                </div>
                <div>
                  <p class="text-xs text-muted">{{ t('shipments.fields.created') }}</p>
                  <p class="font-medium text-heading">{{ date(s.createdAt) }}</p>
                </div>
              </div>
            </div>

            <app-map-panel [pins]="pins()" [path]="[s.origin.coord, s.destination.coord]" [current]="s.currentCoord ?? null" [height]="300" />
          </div>

          <div class="lg:col-span-2">
            <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
              <h3 class="mb-4 text-base font-semibold text-heading">{{ t('shipments.timeline') }}</h3>
              <app-tracking-timeline [events]="s.events" />
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class TrackPageComponent implements OnInit {
  private ops = inject(OpsService);
  private track = inject(TrackService);
  private transloco = inject(TranslocoService);

  /** bound from ?code= query param (withComponentInputBinding) */
  @Input() set code(v: string) {
    this._code.set(v ?? '');
  }
  get code() {
    return this._code();
  }
  private _code = signal('');

  readonly searched = signal(false);

  readonly shipment = computed(() => {
    if (!this.searched()) return undefined;
    return findByCode(this.ops.shipments(), this._code());
  });

  readonly pins = computed<MapPin[]>(() => {
    const s = this.shipment();
    if (!s) return [];
    return [
      { coord: s.origin.coord, kind: 'origin', color: 'gray', label: s.origin.city },
      { coord: s.destination.coord, kind: 'destination', color: 'success', label: s.destination.city },
    ];
  });

  constructor() {
    usePageTitle('track.title');
  }

  ngOnInit() {
    const initial = this._code() || this.track.lastCode() || '';
    if (initial) {
      this._code.set(initial);
      this.searched.set(true);
      if (findByCode(this.ops.shipments(), initial)) this.track.setLastCode(initial);
    }
  }

  handleSubmit() {
    this.searched.set(true);
    if (findByCode(this.ops.shipments(), this._code())) this.track.setLastCode(this._code().trim());
  }

  weight(v: number) {
    return formatWeight(v, this.transloco.getActiveLang());
  }
  date(v: string) {
    return formatDate(v, this.transloco.getActiveLang());
  }
}
