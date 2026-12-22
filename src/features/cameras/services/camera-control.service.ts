import { apiUrl, env } from '@/config/environment'
import {
  CameraActionResponseSchema,
  CameraPresetResponseSchema,
} from '@/features/cameras/schemas'
import type {
  CameraActionResponse,
  CameraPresetPayload,
  CameraPresetResponse,
} from '@/features/cameras/schemas'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'

export type StreamStartResult = {
  /** The stream profile that was applied, or null when it was refused. */
  preset: CameraPresetPayload | null
  /** Why the profile could not be applied. */
  presetError: string | null
  command: CameraActionResponse
}

/**
 * The camera commands. Every one of them has a hardware side effect, and
 * every one of them writes to the GoPro over USB, which takes more seconds
 * than the regular API budget.
 */
async function postCameraAction(cameraId: string, action: string, title?: string) {
  const response = await httpClient.post<unknown>(
    apiUrl(`/api/v1/cameras/${encodeURIComponent(cameraId)}/${action}`),
    title ? { title } : undefined,
    { timeout: env.cameraCommandTimeoutMs },
  )

  return parseWithSchema(CameraActionResponseSchema, response.data)
}

/**
 * Applies a fixed video profile to the camera.
 *
 * The preset takes **no body**: the backend owns the profile - it picks Wide
 * when the HERO10 supports it and keeps the current HyperSmooth and GPS so it
 * never forces an incompatible mode. The endpoint answers 400 if a body is
 * sent.
 *
 * The three endpoints do not answer with the same shape: the recording ones
 * return the profile at the root, while `presets/stream` returns the action it
 * performed and nests the profile under `preset`. Both are normalized here.
 */
async function postCameraPreset(cameraId: string, preset: string, title?: string) {
  const response = await httpClient.post<unknown>(
    apiUrl(`/api/v1/cameras/${encodeURIComponent(cameraId)}/presets/${preset}`),
    title ? { title } : undefined,
    { timeout: env.cameraCommandTimeoutMs },
  )

  const parsed = parseWithSchema(CameraPresetResponseSchema, response.data)
  const nested = typeof parsed.preset === 'object' ? parsed.preset : null

  return {
    preset: nested ?? toPresetPayload(parsed),
    command: parseWithSchema(CameraActionResponseSchema, response.data),
  }
}

function toPresetPayload(parsed: CameraPresetResponse): CameraPresetPayload {
  return {
    ok: parsed.ok,
    camera_id: parsed.camera_id,
    requested: parsed.requested,
    previous: parsed.previous,
    applied: parsed.applied,
    target: parsed.target,
    changed: parsed.changed,
    mismatches: parsed.mismatches,
    results: parsed.results,
    camera: parsed.camera,
    notes: parsed.notes,
  }
}

/**
 * Starts publishing the live preview at the stream profile.
 *
 * The camera goes to 1080p/30 first: that is the mode the USB link was
 * validated with, and the preview drops when the camera is left in a heavy
 * recording mode. The endpoint applies the profile **and** starts publishing.
 *
 * If the camera refuses the profile, the preview is started anyway and the
 * reason is returned: a preview in another mode is still worth having, and
 * the operator has to know the profile was not applied.
 */
export async function startCameraStreamWithPreset(
  cameraId: string,
  title?: string,
): Promise<StreamStartResult> {
  let preset: CameraPresetPayload | null = null
  let presetError: string | null = null
  let command: CameraActionResponse

  try {
    const result = await postCameraPreset(cameraId, 'stream', title)

    preset = result.preset
    command = result.command
  } catch (error) {
    presetError =
      error instanceof Error
        ? error.message
        : 'The camera did not accept the video profile.'
    command = await startCameraStream(cameraId, title)
  }

  return { preset, presetError, command }
}

export function connectCamera(cameraId: string) {
  return postCameraAction(cameraId, 'connect')
}

export function disconnectCamera(cameraId: string) {
  return postCameraAction(cameraId, 'disconnect')
}

/**
 * Starts publishing the live preview.
 *
 * The preview is published at 720p/30 over the USB link **whatever the
 * recording mode of the camera is** - measured on the hardware: with the
 * camera at 2.7K/120 the published source is still 1280x720 29.97.
 *
 * So the stream does **not** apply a preset: doing so would lower the
 * recording mode of the camera to 1080p/30 for the next take and restart the
 * USB gadget, which drops the preview it was meant to prepare.
 */
export function startCameraStream(cameraId: string, title?: string) {
  return postCameraAction(cameraId, 'stream/start', title)
}

export function stopCameraStream(cameraId: string) {
  return postCameraAction(cameraId, 'stream/stop')
}

export function startCameraRecording(cameraId: string, title?: string) {
  return postCameraAction(cameraId, 'record/start', title)
}

export function stopCameraRecording(cameraId: string) {
  return postCameraAction(cameraId, 'record/stop')
}

/** 1080p / 30 FPS. */
export function applyStreamPreset(cameraId: string): Promise<CameraPresetPayload> {
  return postCameraPreset(cameraId, 'stream').then((result) => result.preset)
}

/** 2.7K / 120 FPS. */
export function applyRecordingPreset(cameraId: string): Promise<CameraPresetPayload> {
  return postCameraPreset(cameraId, 'recording').then((result) => result.preset)
}

/** 4K / 120 FPS. */
export function applyRecording4k120Preset(cameraId: string): Promise<CameraPresetPayload> {
  return postCameraPreset(cameraId, 'recording/4k120').then((result) => result.preset)
}
