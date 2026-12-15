import { z } from 'zod'

import { GnssHistoryFieldsSchema } from '@/shared/schemas'

const TimestampSchema = z.union([z.string(), z.number()]).transform(String)

/**
 * Tolerant: the recorded fields arrive from InfluxDB and a measurement can
 * miss a column. The values the UI plots are validated; the rest is stripped.
 *
 * Sources: GET http://<AGX-LAN-IP>:8000/api/v1/history/{measurement}
 */
export const VibrationFieldsSchema = z.object({
  accel_z_mean: z.number().nullish(),
  accel_z_rms: z.number().nullish(),
  accel_z_peak: z.number().nullish(),
  accel_z_peak_to_peak: z.number().nullish(),
  window_s: z.number().nullish(),
  window_samples: z.number().nullish(),
})

export const ImuFieldsSchema = z.object({
  accel_x: z.number().nullish(),
  accel_y: z.number().nullish(),
  accel_z: z.number().nullish(),
  accel_z_g: z.number().nullish(),
  gyro_x: z.number().nullish(),
  gyro_y: z.number().nullish(),
  gyro_z: z.number().nullish(),
  temperature_c: z.number().nullish(),
})

export const LatencyFieldsSchema = z.object({
  agx_received_utc_ns: z.union([z.string(), z.number()]).nullish(),
  nx_received_utc_ns: z.union([z.string(), z.number()]).nullish(),
  nx_to_agx_ns: z.number().nullish(),
  source_to_agx_ns: z.number().nullish(),
  source_to_nx_ns: z.number().nullish(),
})

export const VibrationItemSchema = z.object({
  source_utc_ns: TimestampSchema,
  measurement: z.string().optional(),
  tags: z.record(z.string(), z.unknown()).optional(),
  fields: VibrationFieldsSchema,
})

export const ImuItemSchema = z.object({
  source_utc_ns: TimestampSchema,
  measurement: z.string().optional(),
  tags: z.record(z.string(), z.unknown()).optional(),
  fields: ImuFieldsSchema,
})

export const GnssItemSchema = z.object({
  source_utc_ns: TimestampSchema,
  measurement: z.string().optional(),
  tags: z.record(z.string(), z.unknown()).optional(),
  fields: GnssHistoryFieldsSchema,
})

export const LatencyItemSchema = z.object({
  source_utc_ns: TimestampSchema,
  measurement: z.string().optional(),
  tags: z.record(z.string(), z.unknown()).optional(),
  fields: LatencyFieldsSchema,
})

export type VibrationItem = z.infer<typeof VibrationItemSchema>
export type ImuItem = z.infer<typeof ImuItemSchema>
export type GnssItem = z.infer<typeof GnssItemSchema>
export type LatencyItem = z.infer<typeof LatencyItemSchema>
