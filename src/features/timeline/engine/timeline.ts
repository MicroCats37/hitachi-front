import type { TimelineSample } from '@/features/timeline/domain/types'
// Imported from the module, not from the barrel, to keep this pure module free
// of import cycles.
import { compareUtcNs } from '@/shared/utils/utc-ns'

export const DEFAULT_MAX_GAP_SECONDS = 15

export type Bracket = {
  lower: TimelineSample
  upper: TimelineSample
}

export function sortSamples(samples: TimelineSample[]): TimelineSample[] {
  return [...samples].sort((a, b) => compareUtcNs(a.utcNs, b.utcNs))
}

/**
 * Two samples may share the same instant when the receiver publishes faster
 * than the UTC advances. The last one wins.
 */
export function dedupeSamples(samples: TimelineSample[]): TimelineSample[] {
  const byKey = new Map<string, TimelineSample>()

  for (const sample of samples) {
    byKey.set(sample.utcNs, sample)
  }

  return sortSamples([...byKey.values()])
}

export function findBracket(samples: TimelineSample[], utcNs: string): Bracket | null {
  if (samples.length === 0) {
    return null
  }

  let low = 0
  let high = samples.length - 1

  if (compareUtcNs(utcNs, samples[0].utcNs) <= 0) {
    return { lower: samples[0], upper: samples[0] }
  }

  if (compareUtcNs(utcNs, samples[high].utcNs) >= 0) {
    return { lower: samples[high], upper: samples[high] }
  }

  while (low <= high) {
    const mid = (low + high) >> 1
    const comparison = compareUtcNs(samples[mid].utcNs, utcNs)

    if (comparison === 0) {
      return { lower: samples[mid], upper: samples[mid] }
    }

    if (comparison < 0) {
      low = mid + 1
    } else {
      high = mid - 1
    }
  }

  const upper = samples[low]
  const lower = samples[Math.max(0, low - 1)]

  return lower === upper ? null : { lower, upper }
}

export function interpolateSample(
  lower: TimelineSample,
  upper: TimelineSample,
  utcNs: string,
  maxGapSeconds = DEFAULT_MAX_GAP_SECONDS,
): TimelineSample | null {
  const spanNs = toBigInt(upper.utcNs) - toBigInt(lower.utcNs)

  if (spanNs <= 0n) {
    return lower
  }

  if (gapSeconds(lower, upper) > maxGapSeconds) {
    return null
  }

  const ratio = Number(toBigInt(utcNs) - toBigInt(lower.utcNs)) / Number(spanNs)

  return {
    utcNs,
    utcIso: lower.utcIso ?? upper.utcIso,
    lat: lerpNullable(lower.lat, upper.lat, ratio),
    lon: lerpNullable(lower.lon, upper.lon, ratio),
    altM: lerpNullable(lower.altM, upper.altM, ratio),
    speedMps: lerpNullable(lower.speedMps, upper.speedMps, ratio),
    bearingDeg: lerpAngleNullable(lower.bearingDeg, upper.bearingDeg, ratio),
    accuracyM: lerpNullable(lower.accuracyM, upper.accuracyM, ratio),
    satellites: lower.satellites ?? upper.satellites,
    source: lower.source,
    deliveryMode: lower.deliveryMode,
  }
}

export function seekSample(
  samples: TimelineSample[],
  utcNs: string,
  maxGapSeconds = DEFAULT_MAX_GAP_SECONDS,
): { sample: TimelineSample | null; inGap: boolean } {
  const bracket = findBracket(samples, utcNs)

  if (!bracket) {
    return { sample: null, inGap: false }
  }

  if (bracket.lower === bracket.upper) {
    return { sample: bracket.lower, inGap: false }
  }

  if (gapSeconds(bracket.lower, bracket.upper) > maxGapSeconds) {
    return { sample: null, inGap: true }
  }

  const sample = interpolateSample(bracket.lower, bracket.upper, utcNs, maxGapSeconds)

  return { sample, inGap: false }
}

/** The sample whose instant is closest to the given millisecond offset. */
export function nearestSampleByMs(
  samples: TimelineSample[],
  milliseconds: number,
): TimelineSample | null {
  if (samples.length === 0) {
    return null
  }

  let best = samples[0]
  let bestDistance = Number.POSITIVE_INFINITY

  for (const sample of samples) {
    const distance = Math.abs(sampleToMs(sample.utcNs) - milliseconds)

    if (distance < bestDistance) {
      bestDistance = distance
      best = sample
    }
  }

  return best
}

export function sampleToMs(utcNs: string): number {
  return Number(toBigInt(utcNs) / 1_000_000n)
}

/** Distance travelled from the first sample up to the given instant. */
export function distanceTravelledMeters(
  samples: TimelineSample[],
  utcNs: string | null,
): number {
  if (utcNs === null || samples.length < 2) {
    return 0
  }

  let total = 0

  for (let index = 1; index < samples.length; index += 1) {
    if (compareUtcNs(samples[index].utcNs, utcNs) > 0) {
      break
    }

    total += haversineMeters(samples[index - 1], samples[index])
  }

  return total
}

function haversineMeters(a: TimelineSample, b: TimelineSample): number {
  const earthRadius = 6_371_000
  const toRadians = (value: number) => (value * Math.PI) / 180

  const dLat = toRadians((b.lat ?? 0) - (a.lat ?? 0))
  const dLon = toRadians((b.lon ?? 0) - (a.lon ?? 0))
  const lat1 = toRadians(a.lat ?? 0)
  const lat2 = toRadians(b.lat ?? 0)

  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2)

  return 2 * earthRadius * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function gapSeconds(a: TimelineSample, b: TimelineSample): number {
  const spanNs = toBigInt(b.utcNs) - toBigInt(a.utcNs)

  if (spanNs <= 0n) {
    return 0
  }

  return Number(spanNs) / 1_000_000_000
}

function toBigInt(value: string): bigint {
  try {
    return BigInt(value)
  } catch {
    return 0n
  }
}

function lerpNullable(a: number | null, b: number | null, ratio: number): number | null {
  if (a === null || a === undefined) {
    return b ?? null
  }

  if (b === null || b === undefined) {
    return a
  }

  return a + (b - a) * ratio
}

function lerpAngleNullable(a: number | null, b: number | null, ratio: number): number | null {
  if (a === null || a === undefined) {
    return b ?? null
  }

  if (b === null || b === undefined) {
    return a
  }

  const delta = ((b - a + 540) % 360) - 180

  return (a + delta * ratio + 360) % 360
}
