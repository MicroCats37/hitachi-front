import { z } from 'zod'

/**
 * Generic history envelope returned by the AGX Core.
 * The per-measurement payloads are modelled by each feature that consumes them.
 */
export const HistoryItemSchema = z.object({
  source_utc_ns: z.union([z.string(), z.number()]).transform(String),
  measurement: z.string().optional(),
  tags: z.record(z.string(), z.unknown()).optional(),
  fields: z.record(z.string(), z.unknown()).optional(),
})

export const HistoryResponseSchema = z.object({
  ok: z.boolean().optional(),
  measurement: z.string().optional(),
  from_ns: z.union([z.string(), z.number()]).nullable().optional(),
  to_ns: z.union([z.string(), z.number()]).nullable().optional(),
  limit: z.number().optional(),
  count: z.number().optional(),
  items: z.array(HistoryItemSchema).optional(),
})

export type HistoryItem = z.infer<typeof HistoryItemSchema>
export type HistoryResponse = z.infer<typeof HistoryResponseSchema>
