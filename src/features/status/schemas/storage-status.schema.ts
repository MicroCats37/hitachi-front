import { z } from 'zod'

/**
 * Tolerant: the storage status aggregates four subsystems - the media disk,
 * the InfluxDB bucket, the point counters and the telemetry writer. Every
 * field is optional because any of them can be missing while the endpoint
 * still answers.
 *
 * Source: GET http://<AGX-LAN-IP>:8000/api/v1/storage/status
 */
export const StorageStatusResponseSchema = z.object({
  ok: z.boolean().optional(),
  service: z.string().optional(),
  influx: z
    .object({
      url: z.string().optional(),
      org: z.string().optional(),
      bucket: z.string().optional(),
      enabled: z.boolean().optional(),
      health: z
        .object({
          name: z.string().optional(),
          message: z.string().optional(),
          status: z.string().optional(),
          version: z.string().optional(),
        })
        .optional(),
    })
    .optional(),
  bucket: z
    .object({
      id: z.string().optional(),
      name: z.string().optional(),
      orgID: z.string().optional(),
      type: z.string().optional(),
      retentionRules: z
        .array(
          z.object({
            type: z.string().optional(),
            everySeconds: z.number().optional(),
            shardGroupDurationSeconds: z.number().optional(),
          }),
        )
        .optional(),
    })
    .optional(),
  counts: z
    .object({
      gnss: z.number().optional(),
      imu: z.number().optional(),
      vibration: z.number().optional(),
      system_latency: z.number().optional(),
    })
    .optional(),
  writer: z
    .object({
      started_utc_ns: z.union([z.string(), z.number()]).optional(),
      connections: z.number().optional(),
      samples_received: z.number().optional(),
      samples_valid: z.number().optional(),
      samples_invalid: z.number().optional(),
      replay_samples: z.number().optional(),
      live_samples: z.number().optional(),
      points_written: z.number().optional(),
      points_duplicate: z.number().optional(),
      write_errors: z.number().optional(),
      last_sample_utc_ns: z.union([z.string(), z.number()]).optional(),
      last_agx_received_utc_ns: z.union([z.string(), z.number()]).optional(),
      last_error: z.string().nullable().optional(),
    })
    .optional(),
  media: z
    .object({
      root: z.string().optional(),
      exists: z.boolean().optional(),
      disk: z
        .object({
          path: z.string().optional(),
          total_bytes: z.number().optional(),
          used_bytes: z.number().optional(),
          free_bytes: z.number().optional(),
        })
        .optional(),
    })
    .optional(),
})

export type StorageStatusResponse = z.infer<typeof StorageStatusResponseSchema>
