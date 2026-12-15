import { useQuery } from '@tanstack/react-query'

import type { PantographStatus } from '@/features/pantograph/schemas'
import { fetchPantographStatus } from '@/features/pantograph/services'
import type { NormalizedError } from '@/lib/error-handler'
import { pollIntervalMs } from '@/lib/query-client'

import { pantographKeys } from './queries'

/**
 * The state of the pantograph worker for one camera.
 *
 * The feed itself is a multipart stream in an `<img>`; this query only
 * carries the numbers (FPS, angle, confidence, latency) and the source
 * state.
 */
export function usePantographStatus(
  cameraId: string | null | undefined,
  options?: { enabled?: boolean },
) {
  const enabled = Boolean(cameraId) && (options?.enabled ?? true)

  return useQuery<PantographStatus, NormalizedError>({
    queryKey: pantographKeys.status(cameraId ?? ''),
    queryFn: () => fetchPantographStatus(cameraId as string),
    enabled,
    staleTime: pollIntervalMs,
    refetchInterval: pollIntervalMs,
    refetchIntervalInBackground: false,
    retry: 1,
  })
}
