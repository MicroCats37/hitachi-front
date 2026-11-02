import { queryOptions, useQuery } from '@tanstack/react-query'

import type { CameraListResponse } from '@/features/cameras/schemas'
import { fetchCameras } from '@/features/cameras/services'
import type { CameraView } from '@/features/cameras/types'
import { toCameraView } from '@/features/cameras/utils'
import type { NormalizedError } from '@/lib/error-handler'
import { pollIntervalMs } from '@/lib/query-client'

import { cameraKeys } from './queries'

/**
 * The camera catalogue is the single source of truth for the whole app: one
 * query, one key, one polling timer (Q-17). Every surface that shows a camera
 * reads this hook.
 */
export const camerasQueryOptions = queryOptions<
  CameraListResponse,
  NormalizedError,
  CameraView[]
>({
  queryKey: cameraKeys.list(),
  queryFn: fetchCameras,
  select: (cameras) => cameras.map(toCameraView),
  staleTime: pollIntervalMs,
  refetchInterval: pollIntervalMs,
  refetchIntervalInBackground: false,
  retry: 1,
})

export function useCameraList() {
  return useQuery(camerasQueryOptions)
}

export function useCamera(cameraId: string | null | undefined) {
  const { data } = useCameraList()

  return data?.find((camera) => camera.id === cameraId) ?? null
}
