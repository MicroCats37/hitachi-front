/**
 * Display formatting of the instants the operator reads.
 *
 * The plant runs on UTC-5 (America/Lima) all year, so every date the console
 * shows is rendered in Lima. The machine helpers (`utcNsToIso`) keep working
 * in UTC: the nanosecond stamp is the correlation key of the whole system and
 * it must never be shifted.
 *
 * This module is the only place that knows the display timezone.
 */

const LIMA_TIME_ZONE = 'America/Lima'

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('es-PE', {
  timeZone: LIMA_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

type DateInput = string | number | Date | null | undefined

function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === '') {
    return null
  }

  const date = value instanceof Date ? value : new Date(value)

  return Number.isNaN(date.getTime()) ? null : date
}

/**
 * The numeric parts of an instant, read in Lima. The parts are taken one by
 * one instead of using the joined string of the formatter, because the order
 * and the separators of that string depend on the locale.
 */
function limaParts(value: DateInput): Record<string, string> | null {
  const date = toDate(value)

  if (!date) {
    return null
  }

  const parts: Record<string, string> = {}

  for (const part of DATE_TIME_FORMATTER.formatToParts(date)) {
    if (part.type !== 'literal') {
      parts[part.type] = part.value
    }
  }

  return parts
}

/**
 * The clock of the instant in Lima: `18:04:24`.
 *
 * Some ICU builds answer `24` for midnight instead of `00`, so the hour is
 * normalised to keep the 24-hour clock.
 */
function clockOf(parts: Record<string, string>): string {
  const hour = parts.hour === '24' ? '00' : parts.hour

  return `${hour}:${parts.minute}:${parts.second}`
}

/**
 * The instant as the operator reads it: `2026-12-15 18:04:24` in Lima.
 *
 * A missing or unreadable value returns the fallback, so every caller keeps
 * the wording it had before.
 */
export function formatDateTime(value: DateInput, fallback = ''): string {
  const parts = limaParts(value)

  if (!parts) {
    return fallback
  }

  return `${parts.year}-${parts.month}-${parts.day} ${clockOf(parts)}`
}

/**
 * Only the clock of the instant, in Lima: `18:04:24`.
 *
 * It is the axis label of a chart, where the date is already stated.
 */
export function formatTime(value: DateInput, fallback = ''): string {
  const parts = limaParts(value)

  if (!parts) {
    return fallback
  }

  return clockOf(parts)
}
