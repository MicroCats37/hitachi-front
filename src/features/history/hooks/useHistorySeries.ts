import { queryOptions, useQuery } from '@tanstack/react-query'

import { fetchHistorySeries } from '@/features/history/services'
import type { HistoryMetric } from '@/features/history/types'

import { historyKeys } from './queries'

export function historySeriesQueryOptions(
  metric: HistoryMetric,
  fromNs: string,
  toNs: string,
  limit: number,
) {
  return queryOptions({
    queryKey: historyKeys.series(metric.id, fromNs, toNs, limit),
    queryFn: () => fetchHistorySeries(metric, { fromNs, toNs, limit }),
    enabled: Boolean(metric.id) && Boolean(fromNs) && Boolean(toNs),
    staleTime: 60_000,
    retry: 1,
  })
}

export function useHistorySeries(
  metric: HistoryMetric | null,
  fromNs: string,
  toNs: string,
  limit: number,
) {
  return useQuery(
    historySeriesQueryOptions(
      metric ?? ({ id: '', measurement: 'imu', label: '', unit: '', field: '', color: '#000', decimals: 2 }),
      fromNs,
      toNs,
      limit,
    ),
  )
}
