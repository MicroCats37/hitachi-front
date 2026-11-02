import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { CameraMediaListResponse, CameraMediaTransferResponse } from '@/features/cameras/schemas'
import { fetchCameraMedia, transferCameraMedia } from '@/features/cameras/services'
import type { NormalizedError } from '@/lib/error-handler'
import { pollIntervalMs } from '@/lib/query-client'

import { cameraKeys } from './queries'

/**
 * The media that still lives on the camera. It is unavailable while the
 * camera streams - the backend answers 409 and the UI turns that into an
 * actionable message - so the query stays off until the camera is ready.
 */
export function useCameraMedia(cameraId: string | null | undefined, enabled = true) {
  return useQuery<CameraMediaListResponse, NormalizedError>({
    queryKey: cameraKeys.media(cameraId ?? ''),
    queryFn: () => fetchCameraMedia(cameraId ?? ''),
    enabled: Boolean(cameraId) && enabled,
    staleTime: pollIntervalMs,
    retry: 1,
  })
}

export function useCameraMediaTransfer() {
  const queryClient = useQueryClient()

  return useMutation<
    CameraMediaTransferResponse,
    NormalizedError,
    { cameraId: string; path: string }
  >({
    mutationFn: ({ cameraId, path }) => transferCameraMedia(cameraId, path),
    onSuccess: (_result, variables) =>
      queryClient.invalidateQueries({ queryKey: cameraKeys.media(variables.cameraId) }),
  })
}
