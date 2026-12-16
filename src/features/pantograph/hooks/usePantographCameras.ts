import { useQuery } from '@tanstack/react-query'

import type { PantographCamera } from '@/features/pantograph/schemas'
import { fetchPantographCameras } from '@/features/pantograph/services'
import type { NormalizedError } from '@/lib/error-handler'
import { pollIntervalMs } from '@/lib/query-client'

import { pantographKeys } from './queries'

/**
 * The cameras the pantograph worker may process, from its own catalog.
 *
 * Unlike the GoPro camera list, this does not depend on a physical camera
 * being connected: the worker catalog lists cam1/cam2/cam3 independently.
 */
export function usePantographCameras() {
  return useQuery<unknown, NormalizedError, PantographCamera[]>({
    queryKey: pantographKeys.cameras(),
    queryFn: fetchPantographCameras,
    select: (data) =>
      ((data as { cameras?: PantographCamera[] }).cameras ?? []).filter(
        (camera) => camera.enabled !== false,
      ),
    staleTime: pollIntervalMs,
    refetchInterval: pollIntervalMs,
    refetchIntervalInBackground: false,
    retry: 1,
  })
}
