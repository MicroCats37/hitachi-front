import { useQuery } from '@tanstack/react-query'

import { fetchHistory } from '@/lib/history-client'
import type { NormalizedError } from '@/lib/error-handler'
import type { HistoryItem } from '@/shared/schemas'

export const historyKeys = {
  all: ['history'] as const,
  measurement: (measurement: string, limit: number) =>
    [...historyKeys.all, measurement, limit] as const,
}

const REFRESH_MS = 30_000

export type HistoryQueryOptions = {
  limit?: number
  fromNs?: string
  toNs?: string
  refetchInterval?: number | false
}

/**
 * One query per measurement. Several features may read the same measurement:
 * the cached value is the raw item list and each feature validates and
 * projects it, so there is still a single network request.
 */
export function useHistoryItems(
  measurement: string,
  options: HistoryQueryOptions = {},
) {
  const limit = options.limit ?? 500

  return useQuery<HistoryItem[], NormalizedError>({
    queryKey: historyKeys.measurement(measurement, limit),
    queryFn: async () => {
      const response = await fetchHistory(measurement, {
        limit,
        fromNs: options.fromNs,
        toNs: options.toNs,
      })

      return response.items ?? []
    },
    staleTime: REFRESH_MS,
    refetchInterval: options.refetchInterval ?? REFRESH_MS,
    refetchIntervalInBackground: false,
    retry: 1,
  })
}
