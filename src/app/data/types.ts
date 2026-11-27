// Domain model for the Logistics / fleet & delivery template. Human-readable
// labels (statuses, service types, event kinds) render via i18n keys; raw values
// (codes, names, addresses, coordinates, numbers) live in the mock data + stores.

/** Mock projected coordinate in an abstract 0–100 grid space (NOT real lat/lng tiles). */
export interface Coord {
  /** 0–100, left→right */
  x: number
  /** 0–100, top→bottom */
  y: number
  /** human label for the place (city / neighbourhood) */
  label: string
}

export type ServiceType = 'expresso' | 'economico' | 'carga'

export type ShipmentStatus =
  | 'criado'
  | 'coletado'
  | 'em_transito'
  | 'saiu_entrega'
  | 'entregue'
  | 'falha'

export interface TrackingEvent {
  /** ISO date-time */
  at: string
  /** the status reached at this event */
  status: ShipmentStatus
  /** location label where the event happened */
  location: string
  /** optional free note (i18n-independent, mock) */
  note?: string
}

export interface Party {
  name: string
  /** full street address line */
  address: string
  city: string
  /** abstract grid coordinate (see Coord) */
  coord: Coord
  phone?: string
}

export interface Shipment {
  id: number
  /** tracking code, e.g. LG2024BR0001 */
  code: string
  origin: Party
  destination: Party
  service: ServiceType
  status: ShipmentStatus
  /** kg */
  weight: number
  /** number of volumes / packages */
  volumes: number
  /** freight value (BRL) */
  freight: number
  /** ISO date the order was created */
  createdAt: string
  /** ISO date-time of the estimated delivery (ETA) */
  eta: string
  /** ISO date-time delivered (only when status === 'entregue') */
  deliveredAt?: string
  /** region bucket for analytics: Sudeste / Sul / Nordeste / ... */
  region: string
  /** current vehicle position along the route (abstract grid) — drives the live map */
  currentCoord?: Coord
  events: TrackingEvent[]
}

export type RouteStatus = 'planejada' | 'em_andamento' | 'concluida'

export interface RouteStop {
  /** 1-based ordinal sequence on the route */
  seq: number
  shipmentId: number
  coord: Coord
  /** has this stop been completed? */
  done: boolean
  /** estimated time window label, e.g. "09:30" */
  window: string
}

export interface DeliveryRoute {
  id: number
  code: string
  driverId: number
  vehicleId: number
  /** ISO date the route runs */
  date: string
  status: RouteStatus
  stops: RouteStop[]
  /** mock distance in km */
  distanceKm: number
  /** mock duration in minutes */
  durationMin: number
  /** vehicle live position along the route */
  currentCoord?: Coord
}

export type DriverStatus = 'disponivel' | 'em_rota' | 'folga'

export interface Driver {
  id: number
  name: string
  photo: string
  /** driver licence number (CNH) */
  cnh: string
  /** licence category */
  cnhCategory: 'B' | 'C' | 'D' | 'E'
  phone: string
  status: DriverStatus
  /** deliveries completed this month */
  deliveries: number
  /** on-time rate % */
  onTimeRate: number
}

export type VehicleType = 'van' | 'truck' | 'moto' | 'carreta'
export type VehicleStatus = 'ativo' | 'manutencao' | 'inativo'

export interface Vehicle {
  id: number
  /** licence plate */
  plate: string
  type: VehicleType
  /** capacity in kg */
  capacityKg: number
  status: VehicleStatus
  /** odometer km */
  km: number
  /** fuel level % (mock) */
  fuel: number
  /** model / make label */
  model: string
}

export interface Series {
  categories: string[]
  /** delivered per period */
  delivered: number[]
  /** collected/dispatched per period */
  dispatched: number[]
}

export interface RegionVolume {
  region: string
  volume: number
}
