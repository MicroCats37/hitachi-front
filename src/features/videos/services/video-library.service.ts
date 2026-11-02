import { apiUrl } from '@/config/environment'
import {
  VideoDetailResponseSchema,
  VideoListResponseSchema,
} from '@/features/videos/schemas'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'

export type VideoQuery = {
  cameraId?: string
  fromNs?: string
  toNs?: string
  limit?: number
}

/**
 * The MP4 catalog of the AGX. The files live on the AGX disk and are served
 * through the Range-enabled stream endpoint, so the browser seeks natively.
 */
export async function fetchVideos(query: VideoQuery = {}) {
  const params = new URLSearchParams()

  if (query.cameraId) {
    params.set('camera_id', query.cameraId)
  }

  if (query.fromNs) {
    params.set('from_ns', query.fromNs)
  }

  if (query.toNs) {
    params.set('to_ns', query.toNs)
  }

  if (query.limit !== undefined) {
    params.set('limit', String(query.limit))
  }

  const search = params.toString()
  const response = await httpClient.get<unknown>(
    apiUrl(`/api/v1/videos${search ? `?${search}` : ''}`),
  )

  return parseWithSchema(VideoListResponseSchema, response.data)
}

export async function fetchVideo(videoId: string) {
  const response = await httpClient.get<unknown>(
    apiUrl(`/api/v1/videos/${encodeURIComponent(videoId)}`),
  )

  return parseWithSchema(VideoDetailResponseSchema, response.data)
}

/**
 * The absolute URL of a stored video. The API answers a path; the browser
 * needs the full one, and `apiUrl()` is the only place that builds it (E-05).
 */
export function videoStreamUrl(playbackUrl: string): string {
  return apiUrl(playbackUrl)
}
