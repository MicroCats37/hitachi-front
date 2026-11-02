import { queryOptions, useQuery } from '@tanstack/react-query'

import type { CameraVideoSettingsResponse } from '@/features/cameras/schemas'
import { fetchCameraVideoSettings } from '@/features/cameras/services'
import type { NormalizedError } from '@/lib/error-handler'
import { pollIntervalMs } from '@/lib/query-client'

import { cameraKeys } from './queries'

/**
 * The real settings of a camera. They are read before the configuration
 * controls are enabled, because not every resolution / FPS / lens combination
 * is valid for the GoPro (guide §7).
 */
export function cameraVideoSettingsQueryOptions(cameraId: string) {
  return queryOptions<CameraVideoSettingsResponse, NormalizedError>({
    queryKey: cameraKeys.videoSettings(cameraId),
    queryFn: () => fetchCameraVideoSettings(cameraId),
    enabled: cameraId.length > 0,
    staleTime: pollIntervalMs,
    refetchInterval: pollIntervalMs,
    refetchIntervalInBackground: false,
    retry: 1,
  })
}

export function useCameraVideoSettings(cameraId: string | null | undefined) {
  return useQuery(cameraVideoSettingsQueryOptions(cameraId ?? ''))
}
