export type TelemetrySource = 'gps' | 'backup_gps' | 'unavailable' | 'simulated'

export type DeliveryMode = 'live' | 'replay' | null

export type PlaybackRate = 0.5 | 1 | 2 | 4

export type TimelineMode = 'live' | 'history'

export type TimelineSample = {
  /** Correlation key. A nanosecond string, never a number (M-03). */
  utcNs: string
  utcIso: string | null
  lat: number | null
  lon: number | null
  altM: number | null
  speedMps: number | null
  bearingDeg: number | null
  accuracyM: number | null
  satellites: number | null
  source: TelemetrySource
  deliveryMode: DeliveryMode
}

export type TimelineState = {
  /** Current position on the timeline, as a nanosecond string. */
  currentNs: string | null
  isPlaying: boolean
  playbackRate: PlaybackRate
  mode: TimelineMode
}

export type TimelineSeekResult = {
  sample: TimelineSample | null
  /** True when the requested instant falls inside a continuity gap. */
  inGap: boolean
}
