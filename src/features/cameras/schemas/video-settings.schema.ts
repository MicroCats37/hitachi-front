import { z } from 'zod'

/**
 * Tolerant: the GoPro settings are read from the camera itself, so a field can
 * be missing while a setting is still being applied. `raw` keeps the Open
 * GoPro enum names and `setting_ids` the protocol identifiers.
 *
 * Source: GET http://100.105.57.2:8000/api/v1/cameras/{camera_id}/settings/video
 */
export const CameraVideoSettingsResponseSchema = z.object({
  ok: z.boolean().optional(),
  camera_id: z.string().optional(),
  camera_ip: z.string().nullable().optional(),
  resolution: z.string().nullable().optional(),
  fps: z.union([z.number(), z.string()]).nullable().optional(),
  lens: z.string().nullable().optional(),
  hypersmooth: z.string().nullable().optional(),
  gps: z.boolean().nullable().optional(),
  aspect_ratio: z.string().nullable().optional(),
  raw: z.record(z.string(), z.unknown()).nullable().optional(),
  setting_ids: z.record(z.string(), z.number()).nullable().optional(),
  status: z
    .object({
      encoding: z.boolean().optional(),
      gps_lock: z.boolean().optional(),
      video_duration: z.number().optional(),
    })
    .nullable()
    .optional(),
})

/**
 * The update body is a **partial** change. The NX rejects unknown keys, so
 * the payload carries only the five writable fields and only the ones the
 * operator actually changed.
 */
export const CameraVideoSettingsUpdateSchema = z
  .object({
    resolution: z.string().min(1).optional(),
    fps: z.number().int().positive().optional(),
    lens: z.string().min(1).optional(),
    hypersmooth: z.string().min(1).optional(),
    gps: z.boolean().optional(),
  })
  .strict()

export type CameraVideoSettingsResponse = z.infer<typeof CameraVideoSettingsResponseSchema>
export type CameraVideoSettingsUpdate = z.infer<typeof CameraVideoSettingsUpdateSchema>
