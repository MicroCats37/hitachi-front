import { z } from 'zod'

/**
 * Tolerant: the camera-side media list is produced by the GoPro Media API and
 * normalized by the NX. A field can be null when the GoPro does not report it.
 *
 * Sources: GET /api/v1/cameras/{camera_id}/media, /media/latest, /media/info
 */
export const CameraMediaItemSchema = z.object({
  path: z.string(),
  directory: z.string().nullable().optional(),
  name: z.string().nullable().optional(),
  type: z.string().nullable().optional(),
  size_bytes: z.number().nullable().optional(),
  size_mb: z.number().nullable().optional(),
  created_at: z.string().nullable().optional(),
  modified_at: z.string().nullable().optional(),
  download_url: z.string().nullable().optional(),
})

export const CameraMediaListResponseSchema = z.object({
  ok: z.boolean().optional(),
  camera_id: z.string().optional(),
  camera_ip: z.string().nullable().optional(),
  count: z.number().optional(),
  videos: z.number().optional(),
  photos: z.number().optional(),
  items: z.array(CameraMediaItemSchema).optional(),
})

export const CameraMediaLatestResponseSchema = z.object({
  ok: z.boolean().optional(),
  camera_id: z.string().optional(),
  camera_ip: z.string().nullable().optional(),
  count: z.number().optional(),
  item: CameraMediaItemSchema.nullable().optional(),
  items: z.array(CameraMediaItemSchema).optional(),
})

export const CameraMediaInfoResponseSchema = z.object({
  ok: z.boolean().optional(),
  camera_id: z.string().optional(),
  camera_ip: z.string().nullable().optional(),
  path: z.string().optional(),
  name: z.string().nullable().optional(),
  size_bytes: z.number().nullable().optional(),
  duration: z.number().nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
  fps: z.number().nullable().optional(),
  codec: z.string().nullable().optional(),
  content_type: z.string().nullable().optional(),
  created_at: z.string().nullable().optional(),
})

/**
 * The transfer body carries the path of the file **on the camera**. The NX
 * streams it to the AGX and never stores it locally.
 */
export const CameraMediaTransferRequestSchema = z
  .object({
    path: z.string().min(1),
    created_at: z.string().optional(),
  })
  .strict()

export const CameraMediaTransferResponseSchema = z.object({
  ok: z.boolean().optional(),
  message: z.string().nullable().optional(),
  error: z.string().nullable().optional(),
  camera_id: z.string().optional(),
  path: z.string().nullable().optional(),
  filename: z.string().nullable().optional(),
  size_bytes: z.number().nullable().optional(),
  sha256: z.string().nullable().optional(),
  // The NX reports what the transfer actually did.
  source: z.string().nullable().optional(),
  destination: z.string().nullable().optional(),
  source_sha256: z.string().nullable().optional(),
  source_size_bytes: z.number().nullable().optional(),
  duration_s: z.number().nullable().optional(),
  bytes_per_second: z.number().nullable().optional(),
  agx: z
    .object({
      ok: z.boolean().optional(),
      camera_id: z.string().optional(),
      filename: z.string().nullable().optional(),
      relative_path: z.string().nullable().optional(),
      path: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
})

export type CameraMediaItem = z.infer<typeof CameraMediaItemSchema>
export type CameraMediaListResponse = z.infer<typeof CameraMediaListResponseSchema>
export type CameraMediaLatestResponse = z.infer<typeof CameraMediaLatestResponseSchema>
export type CameraMediaInfoResponse = z.infer<typeof CameraMediaInfoResponseSchema>
export type CameraMediaTransferRequest = z.infer<typeof CameraMediaTransferRequestSchema>
export type CameraMediaTransferResponse = z.infer<typeof CameraMediaTransferResponseSchema>
