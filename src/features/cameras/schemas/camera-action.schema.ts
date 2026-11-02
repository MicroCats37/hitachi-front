import { z } from 'zod'

/**
 * Tolerant: every camera command answers with its own envelope - connect
 * reports the IP, stream start reports the source it published, record start
 * reports the shutter state. The fields the UI renders are modelled; the rest
 * is stripped.
 *
 * Sources: POST /api/v1/cameras/{camera_id}/{connect,disconnect,stream/*,record/*}
 */
export const CameraActionResponseSchema = z.object({
  ok: z.boolean().optional(),
  message: z.string().nullable().optional(),
  error: z.string().nullable().optional(),
  camera_id: z.string().optional(),
  serial: z.string().nullable().optional(),
  connected: z.boolean().optional(),
  ip: z.string().nullable().optional(),
  streaming: z.boolean().optional(),
  recording: z.boolean().optional(),
  video_duration_s: z.number().nullable().optional(),
  source: z
    .object({
      transport: z.string().nullable().optional(),
      container: z.string().nullable().optional(),
      video: z.string().nullable().optional(),
      resolution: z.string().nullable().optional(),
      fps: z.number().nullable().optional(),
      udp_port: z.number().nullable().optional(),
    })
    .nullable()
    .optional(),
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
})

export type CameraActionResponse = z.infer<typeof CameraActionResponseSchema>
