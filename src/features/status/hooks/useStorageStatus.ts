import { queryOptions, useQuery } from '@tanstack/react-query'

import type { StorageStatusResponse } from '@/features/status/schemas'
import { getStorageStatus } from '@/features/status/services'
import type { NormalizedError } from '@/lib/error-handler'
import { pollIntervalMs } from '@/lib/query-client'

import { statusKeys } from './queries'

export const storageStatusQueryOptions = queryOptions<StorageStatusResponse, NormalizedError>({
  queryKey: statusKeys.storageStatus(),
  queryFn: getStorageStatus,
  staleTime: pollIntervalMs,
  refetchInterval: pollIntervalMs,
  refetchIntervalInBackground: false,
  retry: 1,
})

export function useStorageStatus() {
  return useQuery(storageStatusQueryOptions)
}
