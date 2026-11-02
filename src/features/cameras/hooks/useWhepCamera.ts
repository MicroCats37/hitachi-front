import { useEffect, useState } from 'react'

import { buildWhepUrl, resolveIceServers } from '@/features/cameras/services'
import type { CameraPlaybackState } from '@/features/cameras/types'
import { classifyWhepResponse } from '@/features/cameras/utils'
import { startWhepSession } from '@/lib/whep-client'

const NO_STREAM_RETRY_MS = 30_000

export type UseWhepCameraResult = {
  state: CameraPlaybackState
  detail: string | null
  stream: MediaStream | null
  retry: () => void
}

export function useWhepCamera(path: string): UseWhepCameraResult {
  const [state, setState] = useState<CameraPlaybackState>('connecting')
  const [detail, setDetail] = useState<string | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let retryTimer: number | undefined
    let cancelled = false

    setState('connecting')
    setDetail(null)
    setStream(null)

    const session = startWhepSession({
      url: buildWhepUrl(path),
      iceServers: resolveIceServers(),
      onStream: (mediaStream) => {
        if (!cancelled) {
          setStream(mediaStream)
        }
      },
      onConnectionState: (connectionState, message) => {
        if (cancelled) {
          return
        }

        if (connectionState === 'live') {
          setState('live')
          setDetail(null)
        }

        if (connectionState === 'connection-lost') {
          setState('error')
          setDetail(message ?? 'The media connection failed')
        }
      },
      onRejected: (status, body) => {
        if (cancelled) {
          return
        }

        const classification = classifyWhepResponse(status, body)

        setState(classification.state)
        setDetail(classification.detail)

        if (classification.state === 'no-stream') {
          retryTimer = window.setTimeout(() => setAttempt((value) => value + 1), NO_STREAM_RETRY_MS)
        }
      },
      onFailure: (message) => {
        if (cancelled) {
          return
        }

        setState('error')
        setDetail(message)
      },
    })

    return () => {
      cancelled = true

      if (retryTimer) {
        window.clearTimeout(retryTimer)
      }

      session.close()
    }
  }, [path, attempt])

  return {
    state,
    detail,
    stream,
    retry: () => setAttempt((value) => value + 1),
  }
}
