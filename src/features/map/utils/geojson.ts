import type { TrailPoint } from '@/features/map/types'

export type GeoJsonLineString = {
  type: 'Feature'
  properties: Record<string, unknown>
  geometry: {
    type: 'LineString'
    coordinates: [number, number][]
  }
}

export type GeoJsonPoint = {
  type: 'Feature'
  properties: Record<string, unknown>
  geometry: {
    type: 'Point'
    coordinates: [number, number]
  }
}

/**
 * GeoJSON is `[longitude, latitude]`, in that order (M-03 territory: the
 * coordinate order is never swapped).
 */
export function trailToGeoJson(trail: TrailPoint[]): GeoJsonLineString {
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates: trail.map((point) => [point.lon, point.lat]),
    },
  }
}

export function positionToGeoJson(lon: number, lat: number): GeoJsonPoint {
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Point',
      coordinates: [lon, lat],
    },
  }
}
