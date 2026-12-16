import { z } from 'zod'

/**
 * The calibration contract of one camera (schema v1).
 *
 * It is the same contract the worker reads: a rectangular search area in
 * normalized coordinates plus a two-point work axis. The browser only
 * drafts and exports it - the worker owns the truth once the JSON lands on
 * the AGX.
 *
 * Source: services/pantograph_worker/calibration.py (schema_version 1)
 */
export const CALIBRATION_SCHEMA_VERSION = 1

/** The work axis represents the catenary between its two points. */
export const DEFAULT_AXIS_SPAN_MM = 600

export const NormalizedPointSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
})

export const NormalizedRectSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  width: z.number().positive().max(1),
  height: z.number().positive().max(1),
})

export const WorkAxisSchema = z.object({
  start: NormalizedPointSchema,
  end: NormalizedPointSchema,
  span_mm: z.number().positive().max(100_000).default(DEFAULT_AXIS_SPAN_MM),
})

export const PantographCalibrationSchema = z.object({
  schema_version: z.literal(CALIBRATION_SCHEMA_VERSION),
  camera_id: z.string().min(1),
  roi: NormalizedRectSchema,
  work_axis: WorkAxisSchema,
  created_at: z.string().optional(),
})

/**
 * The answer of the calibration endpoints of the AGX Core.
 *
 * `calibration` is `null` until the operator has saved one for the camera.
 *
 * Source: GET|PUT /api/v1/pantograph/{camera_id}/calibration
 */
export const PantographCalibrationResponseSchema = z.object({
  ok: z.boolean().optional(),
  camera_id: z.string().optional(),
  calibration: PantographCalibrationSchema.nullable().optional(),
})

export type NormalizedPointValue = z.infer<typeof NormalizedPointSchema>
export type NormalizedRectValue = z.infer<typeof NormalizedRectSchema>
export type WorkAxisValue = z.infer<typeof WorkAxisSchema>
export type PantographCalibration = z.infer<typeof PantographCalibrationSchema>
export type PantographCalibrationResponse = z.infer<
  typeof PantographCalibrationResponseSchema
>
