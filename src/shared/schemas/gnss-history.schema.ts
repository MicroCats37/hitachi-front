import { z } from 'zod'

/**
 * Cross-feature contract for the recorded GNSS series. Both the map trail and
 * the timeline samples read the same source, so the item shape lives in
 * `shared/` rather than in either feature.
 */
export const GnssHistoryFieldsSchema = z.object({
  lat: z.number().nullish(),
  lon: z.number().nullish(),
  alt_m: z.number().nullish(),
  speed_mps: z.number().nullish(),
  heading_deg: z.number().nullish(),
  h_acc_m: z.number().nullish(),
  v_acc_m: z.number().nullish(),
  hdop: z.number().nullish(),
  num_sv: z.number().int().nullish(),
  fix_type: z.number().int().nullish(),
  valid: z.number().int().nullish(),
})

export const GnssHistoryItemSchema = z.object({
  source_utc_ns: z.union([z.string(), z.number()]).transform(String),
  measurement: z.string().optional(),
  tags: z
    .object({
      method: z.string().optional(),
      source: z.string().optional(),
      timestamp_source: z.string().optional(),
    })
    .optional(),
  fields: GnssHistoryFieldsSchema,
})

export type GnssHistoryItem = z.infer<typeof GnssHistoryItemSchema>
