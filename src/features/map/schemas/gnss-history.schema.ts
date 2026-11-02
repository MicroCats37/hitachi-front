import { z } from 'zod'

export const GnssHistoryFieldsSchema = z.object({
  lat: z.number().nullish(),
  lon: z.number().nullish(),
  alt_m: z.number().nullish(),
  speed_mps: z.number().nullish(),
  heading_deg: z.number().nullish(),
  h_acc_m: z.number().nullish(),
  v_acc_m: z.number().nullish(),
  hdop: z.number().nullish(),
  num_sv: z.number().nullish(),
  fix_type: z.number().nullish(),
  valid: z.number().nullish(),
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

export type TrailPoint = {
  utcNs: string
  lat: number
  lon: number
  accuracyM: number | null
  speedMps: number | null
  headingDeg: number | null
  satellites: number | null
  source: string | null
  valid: boolean
}
