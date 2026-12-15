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
 * The video mode the camera is in right now. The preview is published at 720p
 * whatever this says, so this is the mode a **recording** would use.
 */
export async function fetchCameraVideoSettings(cameraId: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(`/api/v1/cameras/${encodeURIComponent(cameraId)}/settings/video`),
  )

  return parseWithSchema(CameraVideoSettingsResponseSchema, response.data)
}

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
