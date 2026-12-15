import { queryOptions, useQuery } from '@tanstack/react-query'

import type { StorageStatusResponse } from '@/features/status/schemas'
import { getStorageStatus } from '@/features/status/services'
import type { NormalizedError } from '@/lib/error-handler'

import { statusKeys } from './queries'

export const storageStatusQueryOptions = queryOptions<StorageStatusResponse, NormalizedError>({
  queryKey: statusKeys.storageStatus(),
  queryFn: getStorageStatus,
  // The disk and the point counters move slowly, and the query reads the
  // InfluxDB counters, so it is polled far less often than the health strip.
  staleTime: 30_000,
  refetchInterval: 30_000,
  refetchIntervalInBackground: false,
  retry: 1,
})

export function useStorageStatus() {
  return useQuery(storageStatusQueryOptions)
}
