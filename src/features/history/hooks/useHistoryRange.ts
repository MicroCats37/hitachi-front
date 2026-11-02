import { queryOptions, useQuery } from '@tanstack/react-query'

import { findHistoryRange } from '@/features/history/services'
import type { HistoryMeasurement } from '@/features/history/types'

import { historyKeys } from './queries'

/**
 * The recorded range of a measurement. The answer is cached for a long time:
 * the newest record only moves when the writer writes, and the search itself
 * costs a handful of probes.
 */
export function historyRangeQueryOptions(measurement: HistoryMeasurement) {
  return queryOptions({
    queryKey: historyKeys.range(measurement),
    queryFn: () => findHistoryRange(measurement),
    enabled: Boolean(measurement),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    retry: 1,
  })
}

export function useHistoryRange(measurement: HistoryMeasurement) {
  return useQuery(historyRangeQueryOptions(measurement))
}
