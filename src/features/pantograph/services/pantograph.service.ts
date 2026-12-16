import { apiUrl } from '@/config/environment'
import {
  PantographCalibrationResponseSchema,
  PantographCameraListResponseSchema,
  PantographControlResponseSchema,
  PantographStatusSchema,
  type PantographCalibration,
} from '@/features/pantograph/schemas'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'

/**
 * The control plane of the pantograph worker.
 *
 * The browser never sends a RTSP URL and never manages a process: it asks
 * the AGX Core to start or stop the worker of one camera, and the AGX Core
 * resolves the camera against its own allowlist.
 */

export async function fetchPantographStatus(cameraId: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(`/api/v1/pantograph/${encodeURIComponent(cameraId)}/status`),
  )

  return parseWithSchema(PantographStatusSchema, response.data)
}

/**
 * The cameras the pantograph worker may process. This is its own catalog,
 * independent of the GoPro connection state.
 */
export async function fetchPantographCameras() {
  const response = await httpClient.get<unknown>(
    apiUrl('/api/v1/pantograph/cameras'),
  )

  return parseWithSchema(PantographCameraListResponseSchema, response.data)
}

/**
 * The saved calibration of a camera, or `null` if none has been saved yet.
 */
export async function fetchCalibration(cameraId: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(`/api/v1/pantograph/${encodeURIComponent(cameraId)}/calibration`),
  )

  return parseWithSchema(PantographCalibrationResponseSchema, response.data)
}

/**
 * Saves the calibration (ROI + work axis) the operator drew in the editor.
 */
export async function saveCalibration(
  cameraId: string,
  calibration: PantographCalibration,
) {
  const response = await httpClient.put<unknown>(
    apiUrl(`/api/v1/pantograph/${encodeURIComponent(cameraId)}/calibration`),
    calibration,
    { timeout: 30_000 },
  )

  return parseWithSchema(PantographCalibrationResponseSchema, response.data)
}

/**
 * Starts the pantograph worker of one camera.
 *
 * `sourceFile` makes the worker process a clip from the catalog instead of
 * the live RTSP stream. It is a path relative to the media root of the AGX,
 * e.g. `cam1/GX021085.MP4`.
 */
export async function startPantographWorker(
  cameraId: string,
  sourceFile?: string | null,
) {
  const response = await httpClient.post<unknown>(
    apiUrl(`/api/v1/pantograph/${encodeURIComponent(cameraId)}/start`),
    sourceFile ? { source_file: sourceFile } : undefined,
    { timeout: 30_000 },
  )

  return parseWithSchema(PantographControlResponseSchema, response.data)
}

export async function stopPantographWorker(cameraId: string) {
  const response = await httpClient.post<unknown>(
    apiUrl(`/api/v1/pantograph/${encodeURIComponent(cameraId)}/stop`),
    undefined,
    { timeout: 30_000 },
  )

  return parseWithSchema(PantographControlResponseSchema, response.data)
}

/**
 * The URL of the processed MJPEG feed.
 *
 * `revision` busts the browser cache when the worker restarts, so the tag
 * reconnects to the new stream instead of showing the last frame forever.
 */
export function pantographFeedUrl(cameraId: string, revision = 0): string {
  const base = apiUrl(
    `/api/v1/pantograph/${encodeURIComponent(cameraId)}/video_feed`,
  )

  return revision > 0 ? `${base}?v=${revision}` : base
}
