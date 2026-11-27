const LOCALE_MAP: Record<string, { locale: string; currency: string }> = {
  'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
  en: { locale: 'en-US', currency: 'USD' },
  es: { locale: 'es-ES', currency: 'EUR' },
}

function cfg(lang: string) {
  return LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR']
}

/** Format a currency value (freight) respecting the active i18n language. */
export function formatCurrency(value: number, lang = 'pt-BR'): string {
  return new Intl.NumberFormat(cfg(lang).locale, {
    style: 'currency',
    currency: cfg(lang).currency,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value)
}

/** Compact number format, e.g. 1840 -> 1.8k */
export function formatCompact(value: number, lang = 'pt-BR'): string {
  return new Intl.NumberFormat(cfg(lang).locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

/** Locale-aware date (medium). */
export function formatDate(iso: string, lang = 'pt-BR'): string {
  return new Intl.DateTimeFormat(cfg(lang).locale, { dateStyle: 'medium' }).format(new Date(iso))
}

/** Locale-aware date + time. */
export function formatDateTime(iso: string, lang = 'pt-BR'): string {
  return new Intl.DateTimeFormat(cfg(lang).locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
}

/** Time only (HH:mm). */
export function formatTime(iso: string, lang = 'pt-BR'): string {
  return new Intl.DateTimeFormat(cfg(lang).locale, { timeStyle: 'short' }).format(new Date(iso))
}

/** Weight: kg under 1000, otherwise tonnes. */
export function formatWeight(kg: number, lang = 'pt-BR'): string {
  if (kg >= 1000) {
    return `${new Intl.NumberFormat(cfg(lang).locale, { maximumFractionDigits: 1 }).format(kg / 1000)} t`
  }
  return `${new Intl.NumberFormat(cfg(lang).locale, { maximumFractionDigits: 1 }).format(kg)} kg`
}

/** Distance in km. */
export function formatKm(km: number, lang = 'pt-BR'): string {
  return `${new Intl.NumberFormat(cfg(lang).locale, { maximumFractionDigits: 0 }).format(km)} km`
}

/** Duration in minutes -> "Xh Ym" / "Ym". */
export function formatDuration(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (h === 0) return `${m}min`
  return m === 0 ? `${h}h` : `${h}h ${m}min`
}

/**
 * ETA helper — returns the localized ETA timestamp plus whether it is already
 * overdue relative to "now". The caller decides how to render lateness.
 */
export function eta(iso: string, lang = 'pt-BR'): { label: string; overdue: boolean } {
  const target = new Date(iso).getTime()
  return { label: formatDateTime(iso, lang), overdue: target < Date.now() }
}

/** Relative time from an ISO timestamp (rough, mock-friendly). */
export function fromNow(iso: string, lang = 'pt-BR'): string {
  const rtf = new Intl.RelativeTimeFormat(cfg(lang).locale, { numeric: 'auto' })
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diff / 60000)
  if (Math.abs(mins) < 60) return rtf.format(-mins, 'minute')
  const hours = Math.round(mins / 60)
  if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return rtf.format(-days, 'day')
}
