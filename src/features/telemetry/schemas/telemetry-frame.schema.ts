import { z } from 'zod'

import { UtcNsSchema } from '@/shared/schemas'

const TimestampSourceSchema = z.enum([
  'zed_gnss',
  'neo_gnss',
  'agx_synced_system',
  'system_holdover',
  'gnss',
  'system',
])

const PositionSourceSchema = z.enum(['zed_f9r', 'neo_m8p_backup', 'unavailable'])

const PositionMethodSchema = z.enum(['direct', 'interpolated', 'unavailable', 'inertial_estimate'])

const DeliveryModeSchema = z.enum(['live', 'replay'])

const ScalarSource = z.union([z.number(), z.string()])

const PositionQualitySchema = z.object({
  valid: z.boolean().nullish(),
  fix_type: z.number().int().nullish(),
  fix_type_name: z.string().nullish(),
  num_sv: z.number().int().nullish(),
  h_acc_m: z.number().nullish(),
  v_acc_m: z.number().nullish(),
  hdop: z.number().nullish(),
  age_s: z.number().nullish(),
})

const PositionSchema = z.object({
  lat: z.number().nullish(),
  lon: z.number().nullish(),
  alt_m: z.number().nullish(),
  speed_mps: z.number().nullish(),
  heading_deg: z.number().nullish(),
  source: PositionSourceSchema.nullish(),
  method: PositionMethodSchema.nullish(),
  quality: PositionQualitySchema.nullish(),
})

const TimestampSchema = z.object({
  utc_ns: UtcNsSchema.nullish(),
  utc_iso: z.string().nullish(),
  monotonic_ns: UtcNsSchema.nullish(),
  source_utc_ns: UtcNsSchema.nullish(),
  source_timestamp: ScalarSource.nullish(),
  timestamp_source: TimestampSourceSchema.nullish(),
  utc_anchor_ns: UtcNsSchema.nullish(),
  monotonic_elapsed_ns: UtcNsSchema.nullish(),
  clock_sync: z.record(z.string(), z.unknown()).nullish(),
})

const GnssBlockSchema = z.object({
  available: z.boolean().nullish(),
  reason: z.string().nullish(),
  valid: z.boolean().nullish(),
  fix_type: z.number().int().nullish(),
  fix_type_name: z.string().nullish(),
  num_sv: z.number().int().nullish(),
  lat: z.number().nullish(),
  lon: z.number().nullish(),
  alt_m: z.number().nullish(),
  speed_mps: z.number().nullish(),
  heading_deg: z.number().nullish(),
  h_acc_m: z.number().nullish(),
  v_acc_m: z.number().nullish(),
  hdop: z.number().nullish(),
  utc_ns: UtcNsSchema.nullish(),
  utc_valid: z.boolean().nullish(),
  source_timestamp: ScalarSource.nullish(),
  itow_ms: z.number().nullish(),
  received_at: z.number().nullish(),
  age_s: z.number().nullish(),
})

const Vector3Schema = z.object({
  x: z.number(),
  y: z.number(),
  z: z.number(),
})

const IcmWindowSchema = z.object({
  accel_z_mean: z.number().nullish(),
  accel_z_rms: z.number().nullish(),
  accel_z_peak: z.number().nullish(),
  accel_z_peak_to_peak: z.number().nullish(),
  accel_z_unit: z.string().nullish(),
  raw_available: z.boolean().nullish(),
  window_s: z.number().nullish(),
  window_samples: z.number().int().nullish(),
})

const Icm20948Schema = z.object({
  available: z.boolean().nullish(),
  reason: z.string().nullish(),
  bus: z.number().int().nullish(),
  address: z.number().int().nullish(),
  who_am_i: z.number().int().nullish(),
  profile: z.string().nullish(),
  accel_raw: Vector3Schema.nullish(),
  gyro_raw: Vector3Schema.nullish(),
  temp_raw: z.number().nullish(),
  accel_g: Vector3Schema.nullish(),
  accel_mps2: Vector3Schema.nullish(),
  gyro_dps: Vector3Schema.nullish(),
  temp_c: z.number().nullish(),
  scale: z
    .object({
      accel_lsb_per_g: z.number().nullish(),
      gyro_lsb_per_dps: z.number().nullish(),
    })
    .nullish(),
  received_at: z.number().nullish(),
  window: IcmWindowSchema.nullish(),
})

/**
 * Tolerant frame contract taken from the live implementation.
 * See `contract/telemetry-frame-contract.md` for the normative source.
 *
 * `sample_id` and `timestamp` are required: a payload without them is not a
 * telemetry frame, and accepting it would turn a transport failure into an
 * empty-but-valid sample.
 */
export const TelemetryFrameSchema = z.object({
  sample_id: z.string().min(1),
  timestamp: TimestampSchema,
  position: PositionSchema.nullish(),
  zed_f9r: GnssBlockSchema.nullish(),
  neo_m8p: GnssBlockSchema.nullish(),
  icm20948: Icm20948Schema.nullish(),
  delivery_mode: DeliveryModeSchema.nullish(),
  utc_ns: UtcNsSchema.nullish(),
  source_utc_ns: UtcNsSchema.nullish(),
  monotonic_ns: UtcNsSchema.nullish(),
  timestamp_source: TimestampSourceSchema.nullish(),
  nx_received_utc_ns: UtcNsSchema.nullish(),
})

/**
 * The NX bridge reports its own failures on the same socket, for example when
 * the Raspberry gateway cannot be reached. It is not telemetry.
 */
export const BridgeErrorSchema = z.object({
  bridge_error: z.literal(true),
  error: z.string().nullish(),
  message: z.string().nullish(),
  source: z.string().nullish(),
})

export type BridgeError = z.infer<typeof BridgeErrorSchema>

export type TelemetryFrame = z.infer<typeof TelemetryFrameSchema>
export type TelemetryPosition = NonNullable<TelemetryFrame['position']>
export type TelemetryIcm20948 = NonNullable<TelemetryFrame['icm20948']>
export type TelemetryTimestamp = NonNullable<TelemetryFrame['timestamp']>
export type TelemetryGnssBlock = NonNullable<TelemetryFrame['zed_f9r']>
export type TelemetryVector3 = z.infer<typeof Vector3Schema>
