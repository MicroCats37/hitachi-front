import { z } from 'zod'

import { CameraVideoSettingsSchema } from './video-settings.schema'

/**
 * Tolerant: the preset answers with the whole video configuration of the
 * camera - what was asked, what was there before, what the GoPro confirmed and
 * the identity of the device.
 *
 * Sources:
 *   POST /api/v1/cameras/{camera_id}/presets/stream
 *   POST /api/v1/cameras/{camera_id}/presets/recording
 *   POST /api/v1/cameras/{camera_id}/presets/recording/4k120
 */
export const CameraPresetMismatchSchema = z.object({
  requested: z.unknown().optional(),
  applied: z.unknown().optional(),
})

export const CameraIdentitySchema = z.object({
  model_name: z.string().nullable().optional(),
  model_number: z.union([z.string(), z.number()]).nullable().optional(),
  firmware_version: z.string().nullable().optional(),
  serial_number: z.union([z.string(), z.number()]).nullable().optional(),
})

/**
 * The profile a preset applied: what was asked, what was there before, what
 * the GoPro confirmed and what changed.
 */
export const CameraPresetPayloadSchema = z.object({
  ok: z.boolean().optional(),
  camera_id: z.string().optional(),
  requested: CameraVideoSettingsSchema.optional(),
  previous: CameraVideoSettingsSchema.optional(),
  applied: CameraVideoSettingsSchema.optional(),
  /** What the preset asked for, in the display form. */
  target: CameraVideoSettingsSchema.optional(),
  changed: z.array(z.string()).optional(),
  mismatches: z.record(z.string(), CameraPresetMismatchSchema).optional(),
  results: z.record(z.string(), z.string()).optional(),
  camera: CameraIdentitySchema.optional(),
  notes: z.array(z.string()).optional(),
})

/**
 * Tolerant: the three preset endpoints do not answer with the same shape.
 *
 * `presets/recording` and `presets/recording/4k120` answer with the profile
 * at the root, while `presets/stream` answers with the action it performed
 * (it applies the profile **and** starts publishing) and nests the profile
 * under `preset`.
 */
export const CameraPresetResponseSchema = z.object({
  ok: z.boolean().optional(),
  camera_id: z.string().optional(),
  message: z.string().nullable().optional(),
  /** `presets/stream` answers with the state of the stream. */
  streaming: z.boolean().optional(),
  recording: z.boolean().optional(),
  udp_port: z.number().nullable().optional(),
  rtsp_url: z.string().nullable().optional(),
  mediamtx: z
    .object({
      path: z.string().nullable().optional(),
      rtsp_publish: z.string().nullable().optional(),
      mediamtx_api: z.string().nullable().optional(),
      webrtc_path: z.string().nullable().optional(),
      whep_path: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  /** The profile: nested by `presets/stream`, flat by the recording ones. */
  preset: z.union([z.string(), CameraPresetPayloadSchema]).optional(),
  requested: CameraVideoSettingsSchema.optional(),
  previous: CameraVideoSettingsSchema.optional(),
  applied: CameraVideoSettingsSchema.optional(),
  target: CameraVideoSettingsSchema.optional(),
  changed: z.array(z.string()).optional(),
  mismatches: z.record(z.string(), CameraPresetMismatchSchema).optional(),
  results: z.record(z.string(), z.string()).optional(),
  camera: CameraIdentitySchema.optional(),
  notes: z.array(z.string()).optional(),
})

export type CameraVideoSettings = z.infer<typeof CameraVideoSettingsSchema>
export type CameraPresetPayload = z.infer<typeof CameraPresetPayloadSchema>
export type CameraPresetResponse = z.infer<typeof CameraPresetResponseSchema>
