import type { TimelineSample } from '@/features/timeline/domain/types'

export type SimulationOptions = {
  samples?: number
  intervalMs?: number
  speedMps?: number
  originLat?: number
  originLon?: number
}

const METERS_PER_DEGREE = 111_320

/**
 * Builds a synthetic series for development and for when the device is
 * unreachable. It follows a gentle curve with a changing heading, so the
 * map, the timeline and the train can be validated without the backend.
 *
 * The samples are always labelled as simulated by the caller; they must never
 * be presented as real measurements.
 */
export function buildSimulatedSamples(options: SimulationOptions = {}): TimelineSample[] {
  const samples = options.samples ?? 400
  const intervalMs = options.intervalMs ?? 100
  const speedMps = options.speedMps ?? 3
  let lat = options.originLat ?? -12.0898
  let lon = options.originLon ?? -76.9932

  const startNs = BigInt(Date.now()) * 1_000_000n - BigInt(samples * intervalMs) * 1_000_000n
  const stepMeters = (speedMps * intervalMs) / 1000

  const result: TimelineSample[] = []

  for (let index = 0; index < samples; index += 1) {
    const seconds = (index * intervalMs) / 1000
    const headingDeg = 235 + 18 * Math.sin(seconds / 12)
    const headingRad = (headingDeg * Math.PI) / 180

    const east = Math.sin(headingRad) * stepMeters
    const north = -Math.cos(headingRad) * stepMeters

    lon += east / (METERS_PER_DEGREE * Math.cos((lat * Math.PI) / 180))
    lat += north / METERS_PER_DEGREE

    result.push({
      utcNs: (startNs + BigInt(index * intervalMs) * 1_000_000n).toString(),
      utcIso: new Date(Date.now() - (samples - index) * intervalMs).toISOString(),
      lat,
      lon,
      altM: 199.1,
      speedMps,
      bearingDeg: headingDeg,
      accuracyM: 3.1,
      satellites: 21,
      source: 'simulated',
      deliveryMode: null,
    })
  }

  return result
}
