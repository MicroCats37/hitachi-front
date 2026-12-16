import { z } from 'zod'

/**
 * Tolerant: the processing service answers with the artefacts it produced and
 * with the state of each one. A clip that was never processed answers
 * `exists: false` everywhere.
 *
 * Sources:
 *   GET  /api/v1/media/{camera_id}/{filename}/telemetry/status
 *   GET  /api/v1/media/{camera_id}/{filename}/time-alignment
 *   POST /api/v1/media/{camera_id}/{filename}/telemetry/process
 */
export const MediaArtefactSchema = z.object({
  path: z.string().nullable().optional(),
  exists: z.boolean().optional(),
  size_bytes: z.number().nullable().optional(),
  modified_at: z.string().nullable().optional(),
  frame_count: z.number().nullable().optional(),
})

export const VideoMetadataSchema = z.object({
  duration_s: z.number().nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
  codec: z.string().nullable().optional(),
  avg_frame_rate: z.number().nullable().optional(),
  nb_frames: z.number().nullable().optional(),
  nb_streams: z.number().nullable().optional(),
})

export const GnssDriftSchema = z.object({
  blocks: z.array(z.unknown()).optional(),
  count: z.number().optional(),
  mean_error_ms: z.number().nullable().optional(),
  median_error_ms: z.number().nullable().optional(),
  max_error_ms: z.number().nullable().optional(),
  start_to_end_drift_ms: z.number().nullable().optional(),
  slope_ms_per_s: z.number().nullable().optional(),
})

/**
 * The state of the telemetry of a clip: which artefacts exist and how the
 * video time was aligned with the GNSS time.
 */
export const TelemetryStatusResponseSchema = z.object({
  ok: z.boolean().optional(),
  camera_id: z.string().optional(),
  filename: z.string().optional(),
  media_exists: z.boolean().optional(),
  frames: MediaArtefactSchema.nullable().optional(),
  telemetry: MediaArtefactSchema.nullable().optional(),
  time_alignment: z.unknown().nullable().optional(),
  video_metadata: VideoMetadataSchema.nullable().optional(),
  gnss_drift: GnssDriftSchema.nullable().optional(),
  detail: z.string().nullable().optional(),
  error: z.string().nullable().optional(),
})

/**
 * What the processing run produced. It is the same shape as the status, with
 * whatever the pipeline reported.
 */
export const TelemetryProcessResponseSchema = TelemetryStatusResponseSchema.extend({
  frames_indexed: z.number().nullable().optional(),
  samples: z.number().nullable().optional(),
  duration_s: z.number().nullable().optional(),
})

export type MediaArtefact = z.infer<typeof MediaArtefactSchema>
export type VideoMetadata = z.infer<typeof VideoMetadataSchema>
export type GnssDrift = z.infer<typeof GnssDriftSchema>
export type TelemetryStatusResponse = z.infer<typeof TelemetryStatusResponseSchema>
export type TelemetryProcessResponse = z.infer<typeof TelemetryProcessResponseSchema>
