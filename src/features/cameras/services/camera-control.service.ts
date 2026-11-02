import { apiUrl } from '@/config/environment'
import {
  CameraActionResponseSchema,
  CameraVideoSettingsResponseSchema,
  CameraVideoSettingsUpdateSchema,
} from '@/features/cameras/schemas'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'

/**
 * The camera commands. Every one of them has a hardware side effect, so the
 * caller must confirm with the operator before firing them (plan §6).
 */
async function postCameraAction(cameraId: string, action: string) {
  const response = await httpClient.post<unknown>(
    apiUrl(`/api/v1/cameras/${encodeURIComponent(cameraId)}/${action}`),
  )

  return parseWithSchema(CameraActionResponseSchema, response.data)
}

export function connectCamera(cameraId: string) {
  return postCameraAction(cameraId, 'connect')
}

export function disconnectCamera(cameraId: string) {
  return postCameraAction(cameraId, 'disconnect')
}

export function startCameraStream(cameraId: string) {
  return postCameraAction(cameraId, 'stream/start')
}

export function stopCameraStream(cameraId: string) {
  return postCameraAction(cameraId, 'stream/stop')
}

export function startCameraRecording(cameraId: string) {
  return postCameraAction(cameraId, 'record/start')
}

export function stopCameraRecording(cameraId: string) {
  return postCameraAction(cameraId, 'record/stop')
}

/**
 * Applies a **partial** change to the video settings. The NX merges it with
 * the real camera state and reads the configuration back, so the response is
 * the truth, not the request.
 */
export async function updateCameraVideoSettings(
  cameraId: string,
  update: unknown,
) {
  const payload = CameraVideoSettingsUpdateSchema.parse(update)

  const response = await httpClient.put<unknown>(
    apiUrl(`/api/v1/cameras/${encodeURIComponent(cameraId)}/settings/video`),
    payload,
  )

  return parseWithSchema(CameraVideoSettingsResponseSchema, response.data)
}
