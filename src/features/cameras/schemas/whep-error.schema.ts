import { z } from 'zod'

/**
 * Tolerant: MediaMTX error bodies are small but their shape is not contract
 * guaranteed, so unknown keys are stripped and both fields are optional.
 */
export const MediaErrorSchema = z.object({
  status: z.string().optional(),
  error: z.string().optional(),
})

export type MediaError = z.infer<typeof MediaErrorSchema>
