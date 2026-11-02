import { z } from 'zod'

export const ImuHistoryFieldsSchema = z.object({
  accel_x: z.number().nullish(),
  accel_y: z.number().nullish(),
  accel_z: z.number().nullish(),
  accel_z_g: z.number().nullish(),
  gyro_x: z.number().nullish(),
  gyro_y: z.number().nullish(),
  gyro_z: z.number().nullish(),
  temperature_c: z.number().nullish(),
})

export const ImuHistoryItemSchema = z.object({
  source_utc_ns: z.union([z.string(), z.number()]).transform(String),
  measurement: z.string().optional(),
  tags: z.record(z.string(), z.unknown()).optional(),
  fields: ImuHistoryFieldsSchema,
})

export const VibrationHistoryFieldsSchema = z.object({
  accel_z_mean: z.number().nullish(),
  accel_z_rms: z.number().nullish(),
  accel_z_peak: z.number().nullish(),
  accel_z_peak_to_peak: z.number().nullish(),
  window_s: z.number().nullish(),
  window_samples: z.number().nullish(),
})

export const VibrationHistoryItemSchema = z.object({
  source_utc_ns: z.union([z.string(), z.number()]).transform(String),
  measurement: z.string().optional(),
  tags: z.record(z.string(), z.unknown()).optional(),
  fields: VibrationHistoryFieldsSchema,
})

export type ImuHistoryItem = z.infer<typeof ImuHistoryItemSchema>
export type VibrationHistoryItem = z.infer<typeof VibrationHistoryItemSchema>
