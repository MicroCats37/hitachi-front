import { z } from 'zod'

/**
 * Tolerant: the per-camera state reports the transport failure reason and
 * grows with the Open GoPro status codes.
 *
 * Source: GET http://100.105.57.2:8000/api/v1/cameras/{camera_id}/state
 */
export const CameraStateResponseSchema = z.object({
  camera_id: z.string().optional(),
  serial: z.string().nullable().optional(),
  connected: z.boolean().optional(),
  ip: z.string().nullable().optional(),
  ok: z.boolean().optional(),
  status: z.string().nullable().optional(),
  error: z.string().nullable().optional(),
  message: z.string().nullable().optional(),
  recording: z.boolean().optional(),
  gps_lock: z.boolean().optional(),
  video_duration_s: z.number().nullable().optional(),
  video_config_requested: z.unknown().nullable().optional(),
  streaming: z.boolean().optional(),
})

export type CameraStateResponse = z.infer<typeof CameraStateResponseSchema>
