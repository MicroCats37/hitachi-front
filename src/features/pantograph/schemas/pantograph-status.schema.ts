import { z } from 'zod'

/**
 * Tolerant: the status comes from the AGX Core, which proxies the worker.
 * Every field but the camera id can be missing while the worker starts.
 *
 * Source: GET /api/v1/pantograph/{camera_id}/status
 */
export const PantographStatusSchema = z.object({
  ok: z.boolean().optional(),
  camera_id: z.string(),
  source_state: z
    .enum(['stopped', 'connecting', 'streaming', 'reconnecting', 'error'])
    .default('stopped'),
  processed_fps: z.number().nullable().optional(),
  angle_degrees: z.number().nullable().optional(),
  confidence: z.number().nullable().optional(),
  angle_state: z.enum(['unavailable', 'unvalidated', 'ok']).default('unavailable'),
  latency_ms: z.number().nullable().optional(),
  frames_processed: z.number().optional(),
  last_error: z.string().nullable().optional(),
  detector: z.string().nullable().optional(),
  updated_at: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  /**
   * The centrality of the contact on the work axis. It is the first
   * metric of the worker, and it follows the same honesty rules as the
   * angle: `unvalidated` means the number comes from a heuristic detector.
   */
  contact_point: z.array(z.number()).length(2).nullable().optional(),
  projected_point: z.array(z.number()).length(2).nullable().optional(),
  position_mm: z.number().nullable().optional(),
  offset_mm: z.number().nullable().optional(),
  centrality: z.number().nullable().optional(),
  centrality_state: z.enum(['unavailable', 'unvalidated', 'ok']).default('unavailable'),
  centrality_in_range: z.boolean().nullable().optional(),
  calibration_version: z.number().nullable().optional(),
  validity_reason: z.string().nullable().optional(),
})

/**
 * The answer of a start/stop command.
 *
 * Source: POST /api/v1/pantograph/{camera_id}/start | /stop
 */
export const PantographControlResponseSchema = z.object({
  ok: z.boolean().optional(),
  camera_id: z.string().optional(),
  running: z.boolean().optional(),
  message: z.string().nullable().optional(),
  error: z.string().nullable().optional(),
})

export type PantographStatus = z.infer<typeof PantographStatusSchema>
export type PantographControlResponse = z.infer<typeof PantographControlResponseSchema>

/**
 * A camera the pantograph worker may process, from its own catalog. It is
 * independent of the GoPro connection: the worker catalog lists cam1/cam2/cam3
 * even when no camera is physically connected.
 *
 * Source: GET /api/v1/pantograph/cameras
 */
export const PantographCameraSchema = z.object({
  camera_id: z.string(),
  rtsp_url: z.string().nullable().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  fps: z.number().optional(),
  enabled: z.boolean().optional(),
  description: z.string().nullable().optional(),
  calibration_file: z.string().nullable().optional(),
})

export const PantographCameraListResponseSchema = z.object({
  ok: z.boolean().optional(),
  cameras: z.array(PantographCameraSchema).optional(),
})

export type PantographCamera = z.infer<typeof PantographCameraSchema>
export type PantographCameraListResponse = z.infer<typeof PantographCameraListResponseSchema>
