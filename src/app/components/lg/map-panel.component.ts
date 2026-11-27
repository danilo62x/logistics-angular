import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import type { Coord } from '../../data/types';

export interface MapPin {
  coord: Coord;
  /** label shown on hover / under the pin */
  label?: string;
  /** pin color accent */
  color?: 'brand' | 'success' | 'warning' | 'error' | 'gray';
  /** numbered stop marker (route sequence) */
  seq?: number;
  /** mark as the origin / destination endpoints */
  kind?: 'origin' | 'destination' | 'stop' | 'vehicle';
  /** mark this pin selected (larger + ring) */
  selected?: boolean;
  /** click handler — when present, the pin is interactive */
  onClick?: () => void;
}

const PIN_COLOR: Record<NonNullable<MapPin['color']>, string> = {
  brand: '#465fff',
  success: '#12b76a',
  warning: '#f79009',
  error: '#f04438',
  gray: '#667085',
};

/**
 * Styled map panel — a pure SVG/CSS representation of a delivery map. NO external
 * map library or tiles: a subtle dotted grid + abstract "land" blobs form the
 * backdrop, while routes are drawn as polylines and stops/vehicles as pins, all
 * positioned from abstract 0–100 grid coordinates (see data/types Coord).
 *
 * Reused by: public tracking page, route detail, and the live map.
 */
@Component({
  selector: 'app-map-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="'relative overflow-hidden rounded-2xl border border-themed ' + className"
      [style.height]="heightStyle()"
      style="background: radial-gradient(circle at 30% 20%, rgba(70,95,255,0.08), transparent 45%), radial-gradient(circle at 75% 80%, rgba(18,183,106,0.08), transparent 45%), var(--tx-card-bg)"
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 h-full w-full">
        <defs>
          <pattern id="lg-grid" width="6.25" height="6.25" patternUnits="userSpaceOnUse">
            <circle cx="0.6" cy="0.6" r="0.4" fill="currentColor" class="text-gray-300 dark:text-gray-700" />
          </pattern>
          <linearGradient id="lg-route" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#465fff" />
            <stop offset="100%" stop-color="#12b76a" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill="url(#lg-grid)" />

        <g class="text-brand-500/5" fill="currentColor">
          <path d="M10 30 Q30 10 50 25 T90 30 Q80 55 55 50 T15 55 Z" opacity="0.5" />
          <ellipse cx="70" cy="78" rx="22" ry="14" opacity="0.4" />
        </g>
      </svg>

      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 h-full w-full overflow-visible">
        @if (polyPoints()) {
          <polyline
            [attr.points]="polyPoints()"
            fill="none"
            stroke="url(#lg-route)"
            stroke-width="0.9"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-dasharray="2.4 1.6"
            vector-effect="non-scaling-stroke"
            style="filter: drop-shadow(0 1px 2px rgba(70,95,255,0.25))"
          />
        }
      </svg>

      @for (pin of pins; track $index) {
        <button
          type="button"
          [disabled]="!pin.onClick"
          (click)="pin.onClick && pin.onClick()"
          [class]="'group absolute -translate-x-1/2 -translate-y-full ' + (pin.onClick ? 'cursor-pointer' : 'cursor-default')"
          [style.left]="pin.coord.x + '%'"
          [style.top]="pin.coord.y + '%'"
          [title]="pin.label ?? pin.coord.label"
        >
          <span
            [class]="
              'flex items-center justify-center rounded-full text-[10px] font-bold text-white shadow-theme-md transition-transform ' +
              (pin.selected ? 'h-7 w-7 ring-4 ring-white/60' : 'h-6 w-6 group-hover:scale-110')
            "
            [style.backgroundColor]="pinColor(pin)"
          >
            {{ pinGlyph(pin) }}
          </span>
          <span class="mx-auto block h-1.5 w-1.5 -translate-y-0.5 rotate-45" [style.backgroundColor]="pinColor(pin)"></span>
          @if (pin.label ?? pin.coord.label) {
            <span
              class="pointer-events-none absolute left-1/2 top-full z-10 mt-1 -translate-x-1/2 whitespace-nowrap rounded-md border border-themed bg-card-bg px-2 py-0.5 text-[10px] font-medium text-body opacity-0 shadow-theme-sm transition-opacity group-hover:opacity-100 surface-card"
              >{{ pin.label ?? pin.coord.label }}</span
            >
          }
        </button>
      }

      @if (current) {
        <span class="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2" [style.left]="current.x + '%'" [style.top]="current.y + '%'">
          <span class="relative flex h-4 w-4">
            <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75"></span>
            <span class="relative inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-brand-500 shadow-theme-md"></span>
          </span>
        </span>
      }
    </div>
  `,
})
export class MapPanelComponent {
  /** ordered polyline path drawn between these coords (origin → … → destination) */
  @Input() set path(v: Coord[] | undefined) {
    this._path.set(v ?? []);
  }
  private _path = signal<Coord[]>([]);
  @Input() pins: MapPin[] = [];
  /** current position marker (pulsing) */
  @Input() current: Coord | null = null;
  @Input() set height(v: number | string) {
    this._height.set(v);
  }
  private _height = signal<number | string>(360);
  @Input() className = '';

  readonly heightStyle = computed(() => {
    const h = this._height();
    return typeof h === 'number' ? `${h}px` : h;
  });

  readonly polyPoints = computed(() => {
    const p = this._path();
    return p.length > 1 ? p.map((c) => `${c.x},${c.y}`).join(' ') : '';
  });

  pinColor(pin: MapPin) {
    return PIN_COLOR[pin.color ?? 'brand'];
  }

  pinGlyph(pin: MapPin) {
    if (pin.seq != null) return String(pin.seq);
    if (pin.kind === 'vehicle') return '▲';
    if (pin.kind === 'origin') return 'A';
    if (pin.kind === 'destination') return 'B';
    return '';
  }
}
