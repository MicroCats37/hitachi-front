import { queryOptions, useQuery } from '@tanstack/react-query'

import type { HealthResponse } from '@/features/status/schemas'
import { getHealth } from '@/features/status/services'
import type { ApiHealthView } from '@/features/status/types'
import { toApiHealthView } from '@/features/status/utils'
import type { NormalizedError } from '@/lib/error-handler'
import { pollIntervalMs } from '@/lib/query-client'

import { statusKeys } from './queries'

export const healthQueryOptions = queryOptions<HealthResponse, NormalizedError, ApiHealthView>({
  queryKey: statusKeys.health(),
  queryFn: getHealth,
  select: toApiHealthView,
  staleTime: pollIntervalMs,
  refetchInterval: pollIntervalMs,
  refetchIntervalInBackground: false,
  retry: 1,
})

export function useHealth() {
  return useQuery(healthQueryOptions)
}
