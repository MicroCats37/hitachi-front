import { apiUrl, env } from '@/config/environment'
import {
  CameraMediaInfoResponseSchema,
  CameraMediaLatestResponseSchema,
  CameraMediaListResponseSchema,
  CameraMediaTransferRequestSchema,
  CameraMediaTransferResponseSchema,
} from '@/features/cameras/schemas'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'

/**
 * The media that still lives **on the GoPro**. Accessing it requires the
 * camera to be out of streaming mode, so the list is unavailable while the
 * camera streams - the backend answers 409 and the UI explains why.
 *
 * The GoPro media API walks the card over USB and answers in 15-30 s, well
 * past the default API timeout, so these calls carry their own budget.
 */
export async function fetchCameraMedia(cameraId: string, type = 'all') {
  const response = await httpClient.get<unknown>(
    apiUrl(
      `/api/v1/cameras/${encodeURIComponent(cameraId)}/media?type=${encodeURIComponent(type)}`,
    ),
    { timeout: env.mediaListTimeoutMs },
  )

  return parseWithSchema(CameraMediaListResponseSchema, response.data)
}

export async function fetchLatestCameraMedia(cameraId: string, type = 'video') {
  const response = await httpClient.get<unknown>(
    apiUrl(
      `/api/v1/cameras/${encodeURIComponent(cameraId)}/media/latest?type=${encodeURIComponent(type)}`,
    ),
    { timeout: env.mediaListTimeoutMs },
  )

  return parseWithSchema(CameraMediaLatestResponseSchema, response.data)
}

export async function fetchCameraMediaInfo(cameraId: string, path: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(
      `/api/v1/cameras/${encodeURIComponent(cameraId)}/media/info?path=${encodeURIComponent(path)}`,
    ),
    { timeout: env.mediaListTimeoutMs },
  )

  return parseWithSchema(CameraMediaInfoResponseSchema, response.data)
}

/**
 * Streams a file from the camera to the AGX. The NX relays the chunks and
 * never stores a copy, so the call lasts as long as the file takes.
 */
export async function transferCameraMedia(cameraId: string, path: string, createdAt?: string | null) {
  const payload = CameraMediaTransferRequestSchema.parse({
    path,
    ...(createdAt ? { created_at: createdAt } : {}),
  })

  const response = await httpClient.post<unknown>(
    apiUrl(`/api/v1/cameras/${encodeURIComponent(cameraId)}/media/transfer`),
    payload,
    { timeout: env.mediaTransferTimeoutMs },
  )

  return parseWithSchema(CameraMediaTransferResponseSchema, response.data)
}
