import { z } from 'zod'

/**
 * Tolerant: the stream status describes the FFmpeg publisher and the
 * MediaMTX target it feeds.
 *
 * Source: GET http://100.105.57.2:8000/api/v1/cameras/{camera_id}/stream/status
 */
export const StreamStatusResponseSchema = z.object({
  camera_id: z.string().optional(),
  serial: z.string().nullable().optional(),
  connected: z.boolean().optional(),
  streaming: z.boolean().optional(),
  ffmpeg_running: z.boolean().optional(),
  udp_port: z.number().nullable().optional(),
  local_ip: z.string().nullable().optional(),
  mediamtx_path: z.string().nullable().optional(),
  rtsp_publish: z.string().nullable().optional(),
  mediamtx_api: z.string().nullable().optional(),
  webrtc_path: z.string().nullable().optional(),
  whep_path: z.string().nullable().optional(),
  error: z.string().nullable().optional(),
  message: z.string().nullable().optional(),
})

export type StreamStatusResponse = z.infer<typeof StreamStatusResponseSchema>
