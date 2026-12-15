import { z } from 'zod'

/**
 * Tolerant: the settings are read from the camera itself, so a field can be
 * missing while a setting is still being applied. The values the UI plots are
 * validated; the rest is stripped.
 *
 * Source: GET http://<AGX-LAN-IP>:8000/api/v1/cameras/{camera_id}/settings/video
 */
export const CameraVideoSettingsSchema = z.object({
  resolution: z.string().nullable().optional(),
  fps: z.union([z.number(), z.string()]).nullable().optional(),
  lens: z.string().nullable().optional(),
  hypersmooth: z.string().nullable().optional(),
  gps: z.boolean().nullable().optional(),
  aspect_ratio: z.string().nullable().optional(),
})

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

export type CameraVideoSettings = z.infer<typeof CameraVideoSettingsSchema>
export type CameraVideoSettingsResponse = z.infer<typeof CameraVideoSettingsResponseSchema>
