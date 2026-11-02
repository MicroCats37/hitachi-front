import { queryOptions, useQuery } from '@tanstack/react-query'

import type { SensorsHealthResponse } from '@/features/status/schemas'
import { getSensorsHealth } from '@/features/status/services'
import type { SensorHealthView } from '@/features/status/types'
import { toSensorHealthView } from '@/features/status/utils'
import type { NormalizedError } from '@/lib/error-handler'
import { pollIntervalMs } from '@/lib/query-client'

import { statusKeys } from './queries'

export const sensorsHealthQueryOptions = queryOptions<
  SensorsHealthResponse,
  NormalizedError,
  SensorHealthView
>({
  queryKey: statusKeys.sensorsHealth(),
  queryFn: getSensorsHealth,
  select: toSensorHealthView,
  staleTime: pollIntervalMs,
  refetchInterval: pollIntervalMs,
  refetchIntervalInBackground: false,
  retry: 1,
})

export function useSensorsHealth() {
  return useQuery(sensorsHealthQueryOptions)
}
