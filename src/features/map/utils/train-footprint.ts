export type TrainFootprint = {
  type: 'Feature'
  properties: Record<string, unknown>
  geometry: {
    type: 'Polygon'
    coordinates: [number, number][][]
  }
}

/** Metres in one degree of longitude at the equator. */
const METERS_PER_DEGREE = 111_320
const TRAIN_LENGTH_M = 18
const TRAIN_WIDTH_M = 2.8

/**
 * A real train is 18 m long, which is about five pixels at the zoom where the
 * route is legible. The body is therefore drawn larger than life so it can be
 * seen and clicked. This is a display aid, not the physical size (M-05).
 */
export const TRAIN_VISUAL_SCALE = 4

/**
 * The train footprint as a GeoJSON polygon, oriented by its heading.
 *
 * The map performs the projection, so the train stays glued to the ground at
 * any pitch, bearing or zoom, and the extrusion gives it real height. GeoJSON
 * is `[longitude, latitude]` and the mercator scale is isotropic at the local
 * latitude, so a single factor converts metres to mercator units.
 */
export function trainFootprint(
  lon: number,
  lat: number,
  bearingDeg: number | null,
): TrainFootprint {
  const bearing = ((bearingDeg ?? 0) * Math.PI) / 180
  const metersToMercator = 1 / (METERS_PER_DEGREE * Math.cos((lat * Math.PI) / 180))

  const forwardEast = Math.sin(bearing)
  const forwardNorth = -Math.cos(bearing)
  const rightEast = Math.cos(bearing)
  const rightNorth = Math.sin(bearing)

  const halfLength = (TRAIN_LENGTH_M / 2) * metersToMercator * TRAIN_VISUAL_SCALE
  const halfWidth = (TRAIN_WIDTH_M / 2) * metersToMercator * TRAIN_VISUAL_SCALE

  const corner = (lengthFactor: number, widthFactor: number): [number, number] => [
    lon + forwardEast * lengthFactor * halfLength + rightEast * widthFactor * halfWidth,
    lat + forwardNorth * lengthFactor * halfLength + rightNorth * widthFactor * halfWidth,
  ]

  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      // The exterior ring must be counter-clockwise (RFC 7946).
      coordinates: [[
        corner(-1, -1),
        corner(1, -1),
        corner(1, 1),
        corner(-1, 1),
        corner(-1, -1),
      ]],
    },
  }
}
