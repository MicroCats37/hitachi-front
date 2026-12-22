import { useMutation, useQueryClient } from '@tanstack/react-query'

import type {
  CameraActionResponse,
  CameraPresetPayload,
} from '@/features/cameras/schemas'
import type { StreamStartResult } from '@/features/cameras/services'
import {
  applyRecording4k120Preset,
  applyRecordingPreset,
  connectCamera,
  disconnectCamera,
  startCameraRecording,
  startCameraStreamWithPreset,
  stopCameraRecording,
  stopCameraStream,
} from '@/features/cameras/services'
import type { NormalizedError } from '@/lib/error-handler'

import { videoModeKey } from './useCameraVideoMode'

import { cameraKeys } from './queries'

type CameraCommand = { cameraId: string; title?: string }

/**
 * The answer of a command that first applies a profile and then starts the
 * stream or the recording.
 */
export type CameraPresetCommand = {
  preset: CameraPresetPayload
  command: CameraActionResponse
}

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

  // A preset changes the mode of the camera, so the card must not keep
  // showing the previous one.
  const invalidateVideoMode = (cameraId: string) =>
    queryClient.invalidateQueries({ queryKey: videoModeKey(cameraId) })

  const connect = useMutation<CameraActionResponse, NormalizedError, CameraCommand>({
    mutationFn: ({ cameraId }) => connectCamera(cameraId),
    onSettled: invalidateCatalogue,
  })

  const disconnect = useMutation<CameraActionResponse, NormalizedError, CameraCommand>({
    mutationFn: ({ cameraId }) => disconnectCamera(cameraId),
    onSettled: invalidateCatalogue,
  })

  const stopStream = useMutation<CameraActionResponse, NormalizedError, CameraCommand>({
    mutationFn: ({ cameraId }) => stopCameraStream(cameraId),
    onSettled: invalidateCatalogue,
  })

  const stopRecording = useMutation<CameraActionResponse, NormalizedError, CameraCommand>({
    mutationFn: ({ cameraId }) => stopCameraRecording(cameraId),
    onSettled: invalidateCatalogue,
  })

  /**
   * The profile and the command that follows it travel together: the
   * operator presses one button and the camera ends up in the mode it was
   * asked for, streaming or recording.
   *
   * The catalogue is invalidated on settled, not on success: the command
   * may well have been carried out even when the answer cannot be parsed,
   * and a stale card would invite the operator to repeat it.
   */
  const startStream = useMutation<StreamStartResult, NormalizedError, CameraCommand>({
    mutationFn: ({ cameraId, title }) => startCameraStreamWithPreset(cameraId, title),
    onSettled: (_result, _error, variables) => {
      invalidateCatalogue()
      invalidateVideoMode(variables.cameraId)
    },
  })

  const startRecording = useMutation<CameraPresetCommand, NormalizedError, CameraCommand>({
    mutationFn: async ({ cameraId, title }) => {
      const preset = await applyRecordingPreset(cameraId)
      const command = await startCameraRecording(cameraId, title)

      return { preset, command }
    },
    onSettled: (_result, _error, variables) => {
      invalidateCatalogue()
      invalidateVideoMode(variables.cameraId)
    },
  })

  const start4kRecording = useMutation<CameraPresetCommand, NormalizedError, CameraCommand>({
    mutationFn: async ({ cameraId, title }) => {
      const preset = await applyRecording4k120Preset(cameraId)
      const command = await startCameraRecording(cameraId, title)

      return { preset, command }
    },
    onSettled: (_result, _error, variables) => {
      invalidateCatalogue()
      invalidateVideoMode(variables.cameraId)
    },
  })

  return {
    connect,
    disconnect,
    stopStream,
    stopRecording,
    startStream,
    startRecording,
    start4kRecording,
  }
}
