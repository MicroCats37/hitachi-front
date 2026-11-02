import { z } from 'zod'

import { GnssHistoryItemSchema, type TrailPoint } from '@/features/map/schemas'
import { toTrailPoints } from '@/features/map/utils'
import { parseWithSchema } from '@/lib/error-handler'
import { fetchHistory } from '@/lib/history-client'

export async function getGnssTrail(limit = 500): Promise<TrailPoint[]> {
  const response = await fetchHistory('gnss', { limit })
  const items = parseWithSchema(z.array(GnssHistoryItemSchema), response.items ?? [])

  return toTrailPoints(items)
}
