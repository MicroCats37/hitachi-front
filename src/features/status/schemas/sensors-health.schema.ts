import { z } from 'zod'

/**
 * Tolerant: the sensor tree is large and evolves with the hardware. Only the
 * fields the UI renders are modelled; unknown keys are stripped.
 * Source: GET http://100.105.57.2:8000/api/v1/sensors/health
 */
export const SensorsHealthResponseSchema = z.object({
  ok: z.boolean().optional(),
  raspberry: z
    .object({
      ok: z.boolean().optional(),
      service: z.string().optional(),
      version: z.string().optional(),
      uptime_s: z.number().optional(),
      sample_rate_hz: z.number().optional(),
      published: z.number().optional(),
      subscribers: z.number().optional(),
      store_errors: z.number().optional(),
      clock: z
        .object({
          status: z.string().optional(),
          synchronized: z.boolean().optional(),
          reference: z.string().optional(),
          last_offset_s: z.number().optional(),
        })
        .optional(),
      sensors: z
        .object({
          zed_f9r: z
            .object({
              available: z.boolean().optional(),
              detected: z.boolean().optional(),
              error: z.string().nullable().optional(),
              fix: z
                .object({
                  available: z.boolean().optional(),
                  valid: z.boolean().optional(),
                  fix_type: z.number().optional(),
                  fix_type_name: z.string().optional(),
                  num_sv: z.number().optional(),
                  lat: z.number().nullable().optional(),
                  lon: z.number().nullable().optional(),
                  h_acc_m: z.number().nullable().optional(),
                  utc_ns: z.union([z.string(), z.number()]).nullable().optional(),
                })
                .nullable()
                .optional(),
            })
            .optional(),
          neo_m8p: z
            .object({
              available: z.boolean().optional(),
              detected: z.boolean().optional(),
              error: z.string().nullable().optional(),
            })
            .optional(),
          icm20948: z
            .object({
              available: z.boolean().optional(),
              running: z.boolean().optional(),
              error: z.string().nullable().optional(),
              sample_rate_hz: z.number().optional(),
              sample_count: z.number().optional(),
              window: z
                .object({
                  accel_z_mean: z.number().optional(),
                  accel_z_rms: z.number().optional(),
                  accel_z_peak: z.number().optional(),
                  accel_z_peak_to_peak: z.number().optional(),
                  accel_z_unit: z.string().optional(),
                  window_s: z.number().optional(),
                  window_samples: z.number().optional(),
                })
                .optional(),
            })
            .optional(),
        })
        .optional(),
      store: z
        .object({
          path: z.string().optional(),
          records: z.number().optional(),
          pending: z.number().optional(),
          delivered: z.number().optional(),
        })
        .optional(),
    })
    .optional(),
})

export type SensorsHealthResponse = z.infer<typeof SensorsHealthResponseSchema>
