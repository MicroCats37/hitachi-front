import { apiUrl } from '@/config/environment'
import {
  TelemetryProcessResponseSchema,
  TelemetryStatusResponseSchema,
} from '@/features/videos/schemas'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'

/**
 * The telemetry of a clip: what the GoPro wrote in its GPMF track, extracted
 * per frame and aligned with the GNSS time.
 *
 * The processing takes a while - a 2 minute clip at 120 fps holds thousands of
 * frames - so the command carries a generous budget.
 */
const PROCESS_TIMEOUT_MS = 900_000

export async function fetchTelemetryStatus(cameraId: string, filename: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(
      `/api/v1/media/${encodeURIComponent(cameraId)}/${encodeURIComponent(filename)}/telemetry/status`,
    ),
  )

  return parseWithSchema(TelemetryStatusResponseSchema, response.data)
}

export async function fetchTimeAlignment(cameraId: string, filename: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(
      `/api/v1/media/${encodeURIComponent(cameraId)}/${encodeURIComponent(filename)}/time-alignment`,
    ),
  )

  return parseWithSchema(TelemetryStatusResponseSchema, response.data)
}

/**
 * Extracts the telemetry of a clip. Until this has run, the per-frame
 * telemetry and the time alignment answer 404 for the clip.
 */
export async function processTelemetry(cameraId: string, filename: string) {
  const response = await httpClient.post<unknown>(
    apiUrl(
      `/api/v1/media/${encodeURIComponent(cameraId)}/${encodeURIComponent(filename)}/telemetry/process`,
    ),
    undefined,
    { timeout: PROCESS_TIMEOUT_MS },
  )

  return parseWithSchema(TelemetryProcessResponseSchema, response.data)
}
