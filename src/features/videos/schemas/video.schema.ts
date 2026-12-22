import { z } from 'zod'

/**
 * Tolerant: a catalog item is written by the media pipeline and can be
 * missing the telemetry or the probe metadata.
 *
 * Source: GET http://<AGX-LAN-IP>:8000/api/v1/videos
 */
export const VideoItemSchema = z.object({
  video_id: z.string(),
  camera_id: z.string(),
  title: z.string().nullable().optional(),
  filename: z.string().nullable().optional(),
  relative_path: z.string().nullable().optional(),
  size_bytes: z.number().nullable().optional(),
  sha256: z.string().nullable().optional(),
  /**
   * Where the clip comes from: `gopro_native` is a recording the GoPro wrote
   * to its own card, `mediamtx_stream` is a capture of the live preview that
   * the AGX recorded. They are not the same footage and the operator has to
   * be able to tell them apart.
   */
  source: z.string().nullable().optional(),
  session_id: z.string().nullable().optional(),
  // A clip that was transferred from a GoPro card carries no acquisition
  // time: the AGX never recorded it. That is *no data*, not an error.
  start_utc_ns: z
    .union([z.string(), z.number()])
    .transform(String)
    .nullable()
    .optional(),
  end_utc_ns: z
    .union([z.string(), z.number()])
    .transform(String)
    .nullable()
    .optional(),
  duration_s: z.number().nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
  fps: z.number().nullable().optional(),
  codec: z.string().nullable().optional(),
  telemetry_processed: z.boolean().optional(),
  created_at: z.string().nullable().optional(),
  updated_at: z.string().nullable().optional(),
  playback_url: z.string().nullable().optional(),
})

/**
 * The catalog answers an envelope, not a bare array.
 */
export const VideoListResponseSchema = z.object({
  ok: z.boolean().optional(),
  count: z.number().optional(),
  items: z.array(VideoItemSchema).optional(),
})

/**
 * The detail endpoint wraps the item in `video`.
 */
export const VideoDetailResponseSchema = z.object({
  ok: z.boolean().optional(),
  video: VideoItemSchema,
})

export type VideoItem = z.infer<typeof VideoItemSchema>
export type VideoListResponse = z.infer<typeof VideoListResponseSchema>
export type VideoDetailResponse = z.infer<typeof VideoDetailResponseSchema>
