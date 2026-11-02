import { GnssHistoryItemSchema, type GnssHistoryItem } from '@/shared/schemas'

/**
 * Validates the raw history items against the GNSS contract. Items that do
 * not match are dropped instead of failing the whole series.
 */
export function parseGnssItems(items: unknown[]): GnssHistoryItem[] {
  const result = GnssHistoryItemSchema.array().safeParse(items)

  if (result.success) {
    return result.data
  }

  const valid: GnssHistoryItem[] = []

  for (const item of items) {
    const parsed = GnssHistoryItemSchema.safeParse(item)

    if (parsed.success) {
      valid.push(parsed.data)
    }
  }

  return valid
}
