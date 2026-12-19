import type { VideoItem } from '@/features/videos/schemas'
import { formatDateTime, utcNsToIso } from '@/shared/utils'

const MISSING = '-'

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) {
    return MISSING
  }

  const total = Math.round(seconds)
  const minutes = Math.floor(total / 60)
  const rest = total % 60

  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

export function formatResolution(width: number | null | undefined, height: number | null | undefined): string {
  if (!width || !height) {
    return MISSING
  }

  if (width >= 3840) {
    return '4K'
  }

  if (width >= 2560) {
    return '2.7K'
  }

  if (width >= 1920) {
    return '1080p'
  }

  return `${width}x${height}`
}

export function formatVideoSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) {
    return MISSING
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

export function formatFrameRate(fps: number | null | undefined): string {
  if (fps === null || fps === undefined || !Number.isFinite(fps)) {
    return MISSING
  }

  return fps >= 100 ? `${fps.toFixed(0)} fps` : `${fps.toFixed(2)} fps`
}

/**
 * The acquisition time of the clip. The nanosecond timestamp is the
 * correlation key of the whole system, so it is read as a string (S-08). A
 * clip transferred from a GoPro card has no acquisition time at all.
 *
 * The stamp is kept in UTC and only the reading is converted, so the operator
 * sees the hour of the plant.
 */
export function formatVideoStart(video: VideoItem): string {
  if (!video.start_utc_ns) {
    return MISSING
  }

  try {
    const iso = utcNsToIso(video.start_utc_ns)

    return formatDateTime(iso, iso)
  } catch {
    return MISSING
  }
}
