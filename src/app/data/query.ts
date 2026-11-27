import type {
  DeliveryRoute,
  Driver,
  Shipment,
  ShipmentStatus,
  ServiceType,
  Vehicle,
} from './types'
import { TODAY } from './mock'

// ---- Shipment filtering / search / pagination ------------------------------

export interface ShipmentFilters {
  query: string
  status: ShipmentStatus | ''
  service: ServiceType | ''
  region: string
  period: 'all' | '7d' | '30d' | '90d'
}

export const EMPTY_SHIPMENT_FILTERS: ShipmentFilters = {
  query: '',
  status: '',
  service: '',
  region: '',
  period: 'all',
}

function withinPeriod(iso: string, period: ShipmentFilters['period']): boolean {
  if (period === 'all') return true
  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90
  const cutoff = new Date(`${TODAY}T23:59:59`).getTime() - days * 86400000
  return new Date(iso).getTime() >= cutoff
}

export function searchShipments(list: Shipment[], query: string): Shipment[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (s) =>
      s.code.toLowerCase().includes(q) ||
      s.destination.name.toLowerCase().includes(q) ||
      s.destination.city.toLowerCase().includes(q) ||
      s.origin.city.toLowerCase().includes(q) ||
      s.origin.name.toLowerCase().includes(q)
  )
}

export function filterShipments(list: Shipment[], f: ShipmentFilters): Shipment[] {
  let out = list
  if (f.query) out = searchShipments(out, f.query)
  if (f.status) out = out.filter((s) => s.status === f.status)
  if (f.service) out = out.filter((s) => s.service === f.service)
  if (f.region) out = out.filter((s) => s.region === f.region)
  if (f.period !== 'all') out = out.filter((s) => withinPeriod(s.createdAt, f.period))
  return out
}

export interface Page<T> {
  rows: T[]
  page: number
  pageCount: number
  total: number
  pageSize: number
}

export function paginate<T>(list: T[], page: number, pageSize: number): Page<T> {
  const total = list.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), pageCount)
  const start = (safePage - 1) * pageSize
  return { rows: list.slice(start, start + pageSize), page: safePage, pageCount, total, pageSize }
}

// ---- Tracking lookup -------------------------------------------------------

export function findByCode(list: Shipment[], code: string): Shipment | undefined {
  const c = code.trim().toLowerCase()
  if (!c) return undefined
  return list.find((s) => s.code.toLowerCase() === c)
}

// ---- Route helpers ---------------------------------------------------------

export function routeStops(route: DeliveryRoute, shipments: Shipment[]) {
  return route.stops.map((stop) => ({
    ...stop,
    shipment: shipments.find((s) => s.id === stop.shipmentId),
  }))
}

export function activeRoutes(routes: DeliveryRoute[]): DeliveryRoute[] {
  return routes.filter((r) => r.status === 'em_andamento')
}

export function driverName(drivers: Driver[], id: number): string {
  return drivers.find((d) => d.id === id)?.name ?? '—'
}

export function vehiclePlate(vehicles: Vehicle[], id: number): string {
  return vehicles.find((v) => v.id === id)?.plate ?? '—'
}

// ---- Dashboard metrics -----------------------------------------------------

function isToday(iso: string): boolean {
  return iso.slice(0, 10) === TODAY
}

export interface OpsMetrics {
  deliveriesToday: number
  inRoute: number
  late: number
  onTimeRate: number
}

const IN_ROUTE_STATUSES: ShipmentStatus[] = ['em_transito', 'saiu_entrega']

/** Aggregate KPI metrics from the shipment list. */
export function computeMetrics(shipments: Shipment[]): OpsMetrics {
  const deliveriesToday = shipments.filter((s) => s.status === 'entregue' && s.deliveredAt && isToday(s.deliveredAt)).length
  const inRoute = shipments.filter((s) => IN_ROUTE_STATUSES.includes(s.status)).length
  const nowTs = new Date(`${TODAY}T23:59:59`).getTime()
  const late = shipments.filter(
    (s) => s.status !== 'entregue' && s.status !== 'falha' && new Date(s.eta).getTime() < nowTs - 0
  ).length

  // SLA on-time = delivered on/before ETA over all delivered.
  const delivered = shipments.filter((s) => s.status === 'entregue' && s.deliveredAt)
  const onTime = delivered.filter((s) => new Date(s.deliveredAt!).getTime() <= new Date(s.eta).getTime())
  const onTimeRate = delivered.length === 0 ? 0 : Math.round((onTime.length / delivered.length) * 100)

  return { deliveriesToday, inRoute, late, onTimeRate }
}

/** Count of shipments per status (drives the donut + status breakdown). */
export function byStatus(shipments: Shipment[]): Record<ShipmentStatus, number> {
  const out: Record<ShipmentStatus, number> = {
    criado: 0,
    coletado: 0,
    em_transito: 0,
    saiu_entrega: 0,
    entregue: 0,
    falha: 0,
  }
  for (const s of shipments) out[s.status]++
  return out
}

/** Volume (count) of shipments per region. */
export function byRegion(shipments: Shipment[]): { region: string; count: number }[] {
  const map = new Map<string, number>()
  for (const s of shipments) map.set(s.region, (map.get(s.region) ?? 0) + 1)
  return [...map.entries()].map(([region, count]) => ({ region, count })).sort((a, b) => b.count - a.count)
}
