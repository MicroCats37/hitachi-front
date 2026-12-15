import { z } from 'zod'

/**
 * Tolerant: the health envelope grew with the AGX Core v0.2.0 subsystems and
 * will keep growing. Every field is optional, unknown keys are stripped, and
 * a wrong type for a known field still fails.
 *
 * Source: GET http://<AGX-LAN-IP>:8000/health
 */
export const HealthResponseSchema = z.object({
  ok: z.boolean(),
  service: z.string(),
  edge_gateway_reachable: z.boolean(),
  edge_gateway: z
    .object({
      ok: z.boolean().optional(),
      service: z.string().optional(),
      cameras: z.array(z.string()).optional(),
      error: z.string().optional(),
      message: z.string().optional(),
    })
    .optional(),
  nx_gateway: z
    .object({
      ok: z.boolean().optional(),
      service: z.string().optional(),
      cameras: z.array(z.string()).optional(),
      error: z.string().optional(),
      message: z.string().optional(),
    })
    .optional(),
  media_catalog: z
    .object({
      ok: z.boolean().optional(),
      path: z.string().optional(),
      exists: z.boolean().optional(),
      videos: z.number().optional(),
    })
    .optional(),
  media_root: z
    .object({
      ok: z.boolean().optional(),
      path: z.string().optional(),
      exists: z.boolean().optional(),
      writable: z.boolean().optional(),
    })
    .optional(),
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
  mediamtx: z
    .object({
      ok: z.boolean().optional(),
      url: z.string().optional(),
      path_count: z.number().optional(),
      online_paths: z.array(z.string()).optional(),
    })
    .optional(),
})

export type HealthResponse = z.infer<typeof HealthResponseSchema>
