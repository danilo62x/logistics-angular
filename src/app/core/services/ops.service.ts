import { Injectable, effect, signal } from '@angular/core';
import { DRIVERS, ROUTES, SHIPMENTS, VEHICLES } from '../../data/mock';
import { EMPTY_SHIPMENT_FILTERS, type ShipmentFilters } from '../../data/query';
import type {
  Coord,
  DeliveryRoute,
  Driver,
  RouteStatus,
  RouteStop,
  Shipment,
  ShipmentStatus,
  Vehicle,
} from '../../data/types';

// Default location label for a manually-appended tracking event.
const STATUS_LABEL: Record<ShipmentStatus, string> = {
  criado: 'Pedido registrado',
  coletado: 'Coleta realizada',
  em_transito: 'Em trânsito',
  saiu_entrega: 'Saiu para entrega',
  entregue: 'Entregue ao destinatário',
  falha: 'Tentativa de entrega falhou',
};

const STORAGE_KEY = 'lg-ops';

interface Persisted {
  shipments: Shipment[];
  routes: DeliveryRoute[];
  filters: ShipmentFilters;
}

function load(): Persisted {
  const fallback: Persisted = { shipments: SHIPMENTS, routes: ROUTES, filters: EMPTY_SHIPMENT_FILTERS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { ...fallback, ...s };
    }
  } catch {}
  return fallback;
}

let routeSeq = ROUTES.length;

@Injectable({ providedIn: 'root' })
export class OpsService {
  private initial = load();

  readonly shipments = signal<Shipment[]>(this.initial.shipments);
  readonly routes = signal<DeliveryRoute[]>(this.initial.routes);
  readonly drivers = signal<Driver[]>(DRIVERS);
  readonly vehicles = signal<Vehicle[]>(VEHICLES);

  readonly filters = signal<ShipmentFilters>(this.initial.filters);

  constructor() {
    // Persist the working dataset + filters so demo edits + filters survive reloads.
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ shipments: this.shipments(), routes: this.routes(), filters: this.filters() })
        );
      } catch {}
    });
  }

  setFilters(patch: Partial<ShipmentFilters>) {
    this.filters.update((f) => ({ ...f, ...patch }));
  }
  resetFilters() {
    this.filters.set(EMPTY_SHIPMENT_FILTERS);
  }

  /** Advance a shipment to a new status, appending a tracking event timeline entry. */
  setShipmentStatus(id: number, status: ShipmentStatus, location?: string) {
    const now = new Date().toISOString();
    this.shipments.update((arr) =>
      arr.map((s) => {
        if (s.id !== id) return s;
        const event = { at: now, status, location: location ?? STATUS_LABEL[status] };
        return {
          ...s,
          status,
          deliveredAt: status === 'entregue' ? now : s.deliveredAt,
          events: [...s.events, event],
        };
      })
    );
  }

  /** Create a new route from a driver/vehicle + ordered shipment ids. */
  createRoute(input: { driverId: number; vehicleId: number; date: string; shipmentIds: number[] }): DeliveryRoute {
    const id = ++routeSeq;
    const shipments = this.shipments();
    const stops: RouteStop[] = input.shipmentIds.map((sid, i) => {
      const shp = shipments.find((s) => s.id === sid);
      const coord: Coord = shp?.destination.coord ?? { x: 50, y: 50, label: '—' };
      return { seq: i + 1, shipmentId: sid, coord, done: false, window: `${String(8 + i).padStart(2, '0')}:00` };
    });
    // mock distance from consecutive stop coords
    let distanceKm = 0;
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1].coord;
      const b = stops[i].coord;
      distanceKm += Math.round(Math.hypot(b.x - a.x, b.y - a.y) * 9);
    }
    distanceKm = Math.max(12, distanceKm);
    const route: DeliveryRoute = {
      id,
      code: `ROT-${String(id).padStart(3, '0')}`,
      driverId: input.driverId,
      vehicleId: input.vehicleId,
      date: input.date,
      status: 'planejada',
      stops,
      distanceKm,
      durationMin: Math.max(40, Math.round((distanceKm / 38) * 60)),
    };
    this.routes.update((arr) => [route, ...arr]);
    return route;
  }

  setRouteStatus(id: number, status: RouteStatus) {
    this.routes.update((arr) =>
      arr.map((r) =>
        r.id === id
          ? { ...r, status, stops: status === 'concluida' ? r.stops.map((s) => ({ ...s, done: true })) : r.stops }
          : r
      )
    );
  }

  /** Reassign the driver of a route. */
  assignDriver(routeId: number, driverId: number) {
    this.routes.update((arr) => arr.map((r) => (r.id === routeId ? { ...r, driverId } : r)));
  }

  reset() {
    this.shipments.set(SHIPMENTS);
    this.routes.set(ROUTES);
    this.drivers.set(DRIVERS);
    this.vehicles.set(VEHICLES);
    this.filters.set(EMPTY_SHIPMENT_FILTERS);
  }
}
