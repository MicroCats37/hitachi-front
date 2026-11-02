import { apiUrl } from '@/config/environment'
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
 */
export async function fetchCameraMedia(cameraId: string, type = 'all') {
  const response = await httpClient.get<unknown>(
    apiUrl(
      `/api/v1/cameras/${encodeURIComponent(cameraId)}/media?type=${encodeURIComponent(type)}`,
    ),
  )

  return parseWithSchema(CameraMediaListResponseSchema, response.data)
}

export async function fetchLatestCameraMedia(cameraId: string, type = 'video') {
  const response = await httpClient.get<unknown>(
    apiUrl(
      `/api/v1/cameras/${encodeURIComponent(cameraId)}/media/latest?type=${encodeURIComponent(type)}`,
    ),
  )

  return parseWithSchema(CameraMediaLatestResponseSchema, response.data)
}

export async function fetchCameraMediaInfo(cameraId: string, path: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(
      `/api/v1/cameras/${encodeURIComponent(cameraId)}/media/info?path=${encodeURIComponent(path)}`,
    ),
  )

  return parseWithSchema(CameraMediaInfoResponseSchema, response.data)
}

/**
 * Streams a file from the camera to the AGX. The NX relays the chunks and
 * never stores a copy.
 */
export async function transferCameraMedia(cameraId: string, path: string) {
  const payload = CameraMediaTransferRequestSchema.parse({ path })

  const response = await httpClient.post<unknown>(
    apiUrl(`/api/v1/cameras/${encodeURIComponent(cameraId)}/media/transfer`),
    payload,
  )

  return parseWithSchema(CameraMediaTransferResponseSchema, response.data)
}
