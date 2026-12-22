import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type {
  CameraMediaLatestResponse,
  CameraMediaListResponse,
  CameraMediaTransferResponse,
} from '@/features/cameras/schemas'
import {
  fetchCameraMedia,
  fetchLatestCameraMedia,
  transferCameraMedia,
} from '@/features/cameras/services'
import type { NormalizedError } from '@/lib/error-handler'
import { pollIntervalMs } from '@/lib/query-client'

import { cameraKeys } from './queries'

/**
 * The media that still lives on the camera. It is unavailable while the
 * camera streams - the backend answers 409 and the UI turns that into an
 * actionable message - so the query stays off until the camera is ready.
 *
 * The call takes 15-30 s while the GoPro walks its card, so it is never
 * retried: a second walk would only pile up on the camera.
 */
export function useCameraMedia(cameraId: string | null | undefined, enabled = true) {
  return useQuery<CameraMediaListResponse, NormalizedError>({
    queryKey: cameraKeys.media(cameraId ?? ''),
    queryFn: () => fetchCameraMedia(cameraId ?? ''),
    enabled: Boolean(cameraId) && enabled,
    staleTime: pollIntervalMs,
    retry: 0,
  })
}

/**
 * The newest file on the camera. It is an **action**, not a background query:
 * the GoPro has to walk its card to answer, so the card is only touched when
 * the operator asks for the latest file.
 */
export function useLatestCameraMedia() {
  return useMutation<CameraMediaLatestResponse, NormalizedError, string>({
    mutationFn: (cameraId: string) => fetchLatestCameraMedia(cameraId),
  })
}

export function useCameraMediaTransfer() {
  const queryClient = useQueryClient()

  return useMutation<
    CameraMediaTransferResponse,
    NormalizedError,
    { cameraId: string; path: string; createdAt?: string | null }
  >({
    mutationFn: ({ cameraId, path, createdAt }) => transferCameraMedia(cameraId, path, createdAt),
    onSettled: (_result, _error, variables) => {
      if (!variables) {
        return
      }

      void queryClient.invalidateQueries({ queryKey: cameraKeys.media(variables.cameraId) })
      void queryClient.invalidateQueries({
        queryKey: cameraKeys.mediaLatest(variables.cameraId),
      })
    },
  })
}
