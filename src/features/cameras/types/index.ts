import type { ServiceState } from '@/shared/types'

export type CameraPlaybackState = 'idle' | 'connecting' | 'live' | 'no-stream' | 'error'

/**
 * The application-facing camera model. The wire format is snake_case and the
 * view model is camelCase; the mapper is the only conversion point (NM-07,
 * R-13).
 */
export type CameraView = {
  id: string
  label: string
  enabled: boolean
  model: string | null
  serial: string | null
  fullSerial: string | null
  firmware: string | null
  role: string | null
  notes: string | null
  connected: boolean
  recording: boolean
  streaming: boolean
  nxOnline: boolean
  ip: string | null
  batteryPercent: number | null
  charging: boolean
  overheating: boolean
  mediaPath: string | null
  state: ServiceState
}

export type CameraActionKind =
  | 'connect'
  | 'disconnect'
  | 'stream-start'
  | 'stream-stop'
  | 'record-start'
  | 'record-stop'
