import { useMemo } from 'react'

import type { TrailPoint } from '@/features/map/types'
import { useHistoryItems } from '@/lib/history-queries'
import { parseGnssItems } from '@/shared/utils'

import { toTrailPoints } from '../utils/geo'

const TRAIL_REFRESH_MS = 30_000

export function useGnssTrail(limit = 500) {
  const history = useHistoryItems('gnss', { limit, refetchInterval: TRAIL_REFRESH_MS })

  // The mapping is memoised so the polylines keep a stable reference and the
  // map does not rebuild its geometry on every render.
  const trail = useMemo<TrailPoint[]>(
    () => toTrailPoints(parseGnssItems(history.data ?? [])),
    [history.data],
  )

  return { ...history, trail }
}
