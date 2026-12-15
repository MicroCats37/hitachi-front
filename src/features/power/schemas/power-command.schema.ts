import { z } from 'zod'

/**
 * Tolerant: the power endpoint answers with the outcome of the command. While
 * the endpoints are not active yet it answers 404, and that is a state of the
 * system, not a failure of the console.
 *
 * Source: POST http://<AGX>:8000/api/v1/system/power/{target}
 */
export const PowerCommandResponseSchema = z.object({
  ok: z.boolean().optional(),
  target: z.string().optional(),
  message: z.string().nullable().optional(),
  error: z.string().nullable().optional(),
  detail: z.unknown().optional(),
  /** Whether the machine was actually powered down or only programmed to. */
  powered_off: z.boolean().optional(),
  scheduled: z.boolean().optional(),
  preflight: z
    .object({
      ok: z.boolean().optional(),
      reason: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
})

export type PowerCommandResponse = z.infer<typeof PowerCommandResponseSchema>
