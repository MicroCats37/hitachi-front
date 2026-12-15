import type { CameraMediaItem } from '@/features/cameras/schemas'

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * How far the clock of the camera is from the clock of the console.
 *
 * The GoPro stamps the files it writes with its **own** clock. When the
 * camera has been off without a battery, that clock stays where it was, and
 * every new file is sealed with an old date. The skew is derived from the
 * newest file, so it is the drift the operator actually sees.
 *
 * A positive value means the camera is behind.
 */
export function cameraClockSkewMs(items: CameraMediaItem[]): number | null {
  const dates = items
    .map((item) => item.created_at ?? null)
    .filter((value): value is string => typeof value === 'string' && value.length > 0)
    .map((value) => new Date(value).getTime())
    .filter((value) => Number.isFinite(value))

  if (dates.length === 0) {
    return null
  }

  const newest = Math.max(...dates)

  return Date.now() - newest
}

/** The skew in whole days, for the message. */
export function skewInDays(skewMs: number): number {
  return Math.round(skewMs / DAY_MS)
}
