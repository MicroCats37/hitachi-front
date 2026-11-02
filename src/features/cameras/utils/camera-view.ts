import { env } from '@/config/environment'
import type { CameraDescriptor } from '@/features/cameras/schemas'
import type { CameraView } from '@/features/cameras/types'
import type { ServiceState } from '@/shared/types'

/**
 * A camera that is reserved for the future is a **state**, not a failure. It
 * renders as DISABLED and its controls are inert (guide §5, §16).
 */
export function toCameraState(camera: CameraDescriptor): ServiceState {
  if (camera.enabled !== true) {
    return 'disabled'
  }

  if (camera.connected !== true) {
    return 'offline'
  }

  if (camera.streaming === true) {
    return 'online'
  }

  return 'degraded'
}

export function toCameraLabel(cameraId: string): string {
  const suffix = cameraId.replace(/^cam/i, '')

  return suffix === cameraId ? cameraId : `CAM ${suffix}`
}

/**
 * The MediaMTX path the camera publishes to. The API reports it per camera
 * (contract `F-29`); the configured paths are the fallback for a camera whose
 * descriptor does not carry one yet.
 */
export function resolveMediaPath(camera: CameraDescriptor, index: number): string | null {
  const reported = camera.stream?.mediamtx_path?.trim()

  if (reported) {
    return reported
  }

  return env.mediaPaths[index] ?? null
}

export function toCameraView(camera: CameraDescriptor, index: number): CameraView {
  const battery = camera.battery

  return {
    id: camera.camera_id,
    label: toCameraLabel(camera.camera_id),
    enabled: camera.enabled === true,
    model: camera.model ?? null,
    serial: camera.serial ?? null,
    fullSerial: camera.full_serial ?? null,
    firmware: camera.firmware ?? null,
    role: camera.role ?? null,
    notes: camera.notes ?? null,
    connected: camera.connected === true,
    recording: camera.recording === true,
    streaming: camera.streaming === true,
    nxOnline: camera.nx_online !== false,
    ip: camera.ip ?? null,
    batteryPercent: camera.battery_percent ?? battery?.battery_percent ?? null,
    charging: battery?.charging === true,
    overheating: battery?.overheating === true,
    mediaPath: resolveMediaPath(camera, index),
    state: toCameraState(camera),
  }
}
