import { MediaErrorSchema } from '@/features/cameras/schemas'
import type { CameraPlaybackState } from '@/features/cameras/types'

const NO_STREAM_PATTERN = /no stream is available on path/i
const NOT_CONFIGURED_PATTERN = /is not configured/i

export function classifyWhepResponse(
  status: number,
  body: string,
): { state: CameraPlaybackState; detail: string | null } {
  const message = readMediaError(body)

  if (status === 404 && message && NO_STREAM_PATTERN.test(message)) {
    return { state: 'no-stream', detail: message }
  }

  if (status === 400 && message && NOT_CONFIGURED_PATTERN.test(message)) {
    return { state: 'error', detail: `The media path is not configured: ${message}` }
  }

  return {
    state: 'error',
    detail: message ?? `The media server returned ${status}`,
  }
}

function readMediaError(body: string): string | null {
  try {
    const parsed = MediaErrorSchema.safeParse(JSON.parse(body))

    return parsed.success ? (parsed.data.error ?? null) : null
  } catch {
    return null
  }
}
