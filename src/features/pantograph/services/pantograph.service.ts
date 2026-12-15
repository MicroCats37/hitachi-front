import { apiUrl } from '@/config/environment'
import {
  PantographControlResponseSchema,
  PantographStatusSchema,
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

export async function startPantographWorker(cameraId: string) {
  const response = await httpClient.post<unknown>(
    apiUrl(`/api/v1/pantograph/${encodeURIComponent(cameraId)}/start`),
    undefined,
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
