import { apiUrl } from '@/config/environment'
import {
  CameraBatteryResponseSchema,
  CameraListResponseSchema,
  CameraStateResponseSchema,
  CameraVideoSettingsResponseSchema,
  StreamStatusResponseSchema,
} from '@/features/cameras/schemas'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'

/**
 * The camera catalogue. It is the single source of truth for which cameras
 * exist, which are enabled and what their current state is.
 */
export async function fetchCameras() {
  const response = await httpClient.get<unknown>(apiUrl('/api/v1/cameras'))

  return parseWithSchema(CameraListResponseSchema, response.data)
}

export async function fetchCameraState(cameraId: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(`/api/v1/cameras/${encodeURIComponent(cameraId)}/state`),
  )

  return parseWithSchema(CameraStateResponseSchema, response.data)
}

export async function fetchCameraBattery(cameraId: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(`/api/v1/cameras/${encodeURIComponent(cameraId)}/battery`),
  )

  return parseWithSchema(CameraBatteryResponseSchema, response.data)
}

export async function fetchStreamStatus(cameraId: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(`/api/v1/cameras/${encodeURIComponent(cameraId)}/stream/status`),
  )

  return parseWithSchema(StreamStatusResponseSchema, response.data)
}

export async function fetchCameraVideoSettings(cameraId: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(`/api/v1/cameras/${encodeURIComponent(cameraId)}/settings/video`),
  )

  return parseWithSchema(CameraVideoSettingsResponseSchema, response.data)
}
