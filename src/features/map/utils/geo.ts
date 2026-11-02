import type { GnssHistoryItem } from '@/shared/schemas'

import type { TrailPoint } from '../types'

/**
 * Turns the recorded GNSS series into trail points. Samples without a
 * position are dropped instead of being drawn at the origin.
 */
export function toTrailPoints(items: GnssHistoryItem[]): TrailPoint[] {
  const points: TrailPoint[] = []

  for (const item of items) {
    const { lat, lon } = item.fields

    if (lat === null || lat === undefined || lon === null || lon === undefined) {
      continue
    }

    points.push({
      utcNs: item.source_utc_ns,
      lat,
      lon,
      accuracyM: item.fields.h_acc_m ?? null,
      speedMps: item.fields.speed_mps ?? null,
      headingDeg: item.fields.heading_deg ?? null,
      satellites: item.fields.num_sv ?? null,
      source: item.tags?.source ?? null,
      valid: item.fields.valid === 1,
    })
  }

  return points
}

/** Great-circle distance in metres, used for the trail length summary. */
export function trailLengthMeters(points: TrailPoint[]): number {
  let total = 0

  for (let index = 1; index < points.length; index += 1) {
    total += haversineMeters(points[index - 1], points[index])
  }

  return total
}

function haversineMeters(a: TrailPoint, b: TrailPoint): number {
  const earthRadius = 6_371_000
  const toRadians = (value: number) => (value * Math.PI) / 180

  const dLat = toRadians(b.lat - a.lat)
  const dLon = toRadians(b.lon - a.lon)
  const lat1 = toRadians(a.lat)
  const lat2 = toRadians(b.lat)

  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2)

  return 2 * earthRadius * Math.asin(Math.min(1, Math.sqrt(h)))
}
