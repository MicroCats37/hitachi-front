import type { CameraVideoSettingsUpdate } from '@/features/cameras/schemas'

/**
 * The values the NX can actually write. The GoPro rejects anything else, so
 * the UI offers exactly these (gopro_manager.py `SUPPORTED_*`).
 */
export const VIDEO_RESOLUTION_OPTIONS = ['5.3k', '5k', '4k', '2.7k', '1080'] as const
export const VIDEO_FPS_OPTIONS = [240, 120, 60, 30, 24] as const
export const VIDEO_LENS_OPTIONS = ['wide', 'linear', 'narrow', 'superview'] as const
export const VIDEO_HYPERSMOOTH_OPTIONS = [
  'off',
  'low',
  'standard',
  'high',
  'auto_boost',
  'boost',
] as const

export const VIDEO_RESOLUTION_LABELS: Record<string, string> = {
  '5.3k': '5.3K',
  '5k': '5K',
  '4k': '4K',
  '2.7k': '2.7K',
  '1080': '1080p',
}

export const VIDEO_LENS_LABELS: Record<string, string> = {
  wide: 'Wide',
  linear: 'Linear',
  narrow: 'Narrow',
  superview: 'Superview',
}

export const VIDEO_HYPERSMOOTH_LABELS: Record<string, string> = {
  off: 'Off',
  low: 'Low',
  standard: 'Standard',
  high: 'High',
  auto_boost: 'Auto Boost',
  boost: 'Boost',
}

export type VideoSettingsDraft = {
  resolution: string
  fps: number
  lens: string
  hypersmooth: string
  gps: boolean
}

/**
 * The camera may report a setting that the API cannot write - the HERO10
 * reports `linear_horizon_leveling`, which is outside the writable lens set.
 * The current value is normalized so a form that was not touched produces no
 * change at all.
 */
export function normalizeResolution(value: string | null | undefined): string {
  return value?.trim().toLowerCase() ?? ''
}

export function normalizeFps(value: number | string | null | undefined): number {
  if (typeof value === 'number') {
    return value
  }

  const parsed = Number(value)

  return Number.isFinite(parsed) ? parsed : 0
}

export function normalizeLens(value: string | null | undefined): string {
  return value?.trim().toLowerCase() ?? ''
}

export function normalizeHypersmooth(value: string | null | undefined): string {
  return value?.trim().toLowerCase() ?? ''
}

/**
 * Builds the **partial** update the NX expects: only the fields the operator
 * actually changed, and only the five fields the API accepts.
 */
export function buildSettingsUpdate(
  current: {
    resolution?: string | null
    fps?: number | string | null
    lens?: string | null
    hypersmooth?: string | null
    gps?: boolean | null
  },
  draft: VideoSettingsDraft,
): CameraVideoSettingsUpdate {
  const update: CameraVideoSettingsUpdate = {}

  const resolution = normalizeResolution(draft.resolution)
  if (resolution && resolution !== normalizeResolution(current.resolution)) {
    update.resolution = resolution
  }

  if (draft.fps > 0 && draft.fps !== normalizeFps(current.fps)) {
    update.fps = draft.fps
  }

  const lens = normalizeLens(draft.lens)
  if (lens && lens !== normalizeLens(current.lens)) {
    update.lens = lens
  }

  const hypersmooth = normalizeHypersmooth(draft.hypersmooth)
  if (hypersmooth && hypersmooth !== normalizeHypersmooth(current.hypersmooth)) {
    update.hypersmooth = hypersmooth
  }

  if (typeof current.gps === 'boolean' && draft.gps !== current.gps) {
    update.gps = draft.gps
  }

  return update
}
