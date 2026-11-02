import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { CameraActionResponse, CameraVideoSettingsResponse, CameraVideoSettingsUpdate } from '@/features/cameras/schemas'
import {
  connectCamera,
  disconnectCamera,
  startCameraRecording,
  startCameraStream,
  stopCameraRecording,
  stopCameraStream,
  updateCameraVideoSettings,
} from '@/features/cameras/services'
import type { NormalizedError } from '@/lib/error-handler'

import { cameraKeys } from './queries'

type CameraCommand = { cameraId: string }

/**
 * The camera commands. Each one is a separate mutation so every button owns
 * its own pending state - connecting CAM 1 must not disable CAM 2.
 *
 * A successful command invalidates the camera catalogue, which carries the
 * connected / streaming / recording flags the UI renders (Q-13).
 */
export function useCameraControl() {
  const queryClient = useQueryClient()

  const invalidateCatalogue = () =>
    queryClient.invalidateQueries({ queryKey: cameraKeys.list() })

  const invalidateSettings = (cameraId: string) =>
    queryClient.invalidateQueries({ queryKey: cameraKeys.videoSettings(cameraId) })

  const connect = useMutation<CameraActionResponse, NormalizedError, CameraCommand>({
    mutationFn: ({ cameraId }) => connectCamera(cameraId),
    onSuccess: invalidateCatalogue,
  })

  const disconnect = useMutation<CameraActionResponse, NormalizedError, CameraCommand>({
    mutationFn: ({ cameraId }) => disconnectCamera(cameraId),
    onSuccess: invalidateCatalogue,
  })

  const startStream = useMutation<CameraActionResponse, NormalizedError, CameraCommand>({
    mutationFn: ({ cameraId }) => startCameraStream(cameraId),
    onSuccess: invalidateCatalogue,
  })

  const stopStream = useMutation<CameraActionResponse, NormalizedError, CameraCommand>({
    mutationFn: ({ cameraId }) => stopCameraStream(cameraId),
    onSuccess: invalidateCatalogue,
  })

  const startRecording = useMutation<CameraActionResponse, NormalizedError, CameraCommand>({
    mutationFn: ({ cameraId }) => startCameraRecording(cameraId),
    onSuccess: invalidateCatalogue,
  })

  const stopRecording = useMutation<CameraActionResponse, NormalizedError, CameraCommand>({
    mutationFn: ({ cameraId }) => stopCameraRecording(cameraId),
    onSuccess: invalidateCatalogue,
  })

  const saveSettings = useMutation<
    CameraVideoSettingsResponse,
    NormalizedError,
    { cameraId: string; update: CameraVideoSettingsUpdate }
  >({
    mutationFn: ({ cameraId, update }) => updateCameraVideoSettings(cameraId, update),
    onSuccess: (_result, variables) => invalidateSettings(variables.cameraId),
  })

  return {
    connect,
    disconnect,
    startStream,
    stopStream,
    startRecording,
    stopRecording,
    saveSettings,
  }
}
