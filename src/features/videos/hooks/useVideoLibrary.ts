import { queryOptions, useQuery } from '@tanstack/react-query'

import type { VideoListResponse } from '@/features/videos/schemas'
import { fetchVideos } from '@/features/videos/services'
import type { NormalizedError } from '@/lib/error-handler'

import { videoKeys } from './queries'

export const DEFAULT_VIDEO_LIMIT = 100

export function videoListQueryOptions(cameraId: string, limit: number) {
  return queryOptions<VideoListResponse, NormalizedError>({
    queryKey: videoKeys.list(cameraId, limit),
    queryFn: () => fetchVideos({ cameraId: cameraId || undefined, limit }),
    // The catalog only changes when a transfer lands, and that invalidates
    // the query. Polling it every few seconds would pile requests onto an
    // endpoint that is already slow when the AGX is busy.
    staleTime: 30_000,
    refetchInterval: false,
    retry: 1,
  })
}

export function useVideoLibrary(cameraId: string, limit: number = DEFAULT_VIDEO_LIMIT) {
  return useQuery(videoListQueryOptions(cameraId, limit))
}
