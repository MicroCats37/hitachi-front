import { useEffect, useState } from 'react'

import { buildWhepUrl, resolveIceServers } from '@/features/cameras/services'
import type { CameraPlaybackState } from '@/features/cameras/types'
import { classifyWhepResponse } from '@/features/cameras/utils'
import { startWhepSession } from '@/lib/whep-client'

const STARTUP_RETRY_MS = 1_000
const MAX_STARTUP_RETRIES = 5

export type UseWhepCameraResult = {
  state: CameraPlaybackState
  detail: string | null
  stream: MediaStream | null
  retry: () => void
}

/**
 * The WHEP session of a camera.
 *
 * `active` is false until the camera is connected and MediaMTX is publishing.
 * That prevents a WHEP session from being opened before a stream exists.
 */
export function useWhepCamera(path: string, active = true): UseWhepCameraResult {
  const [state, setState] = useState<CameraPlaybackState>('connecting')
  const [detail, setDetail] = useState<string | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!active) {
      setState('idle')
      setDetail(null)
      setStream(null)
      setAttempt(0)

      return
    }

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
          if (attempt < MAX_STARTUP_RETRIES) {
            retryTimer = window.setTimeout(() => setAttempt((value) => value + 1), STARTUP_RETRY_MS)
          } else {
            setState('error')
            setDetail(message ?? 'The media connection failed')
          }
        }
      },
      onRejected: (status, body) => {
        if (cancelled) {
          return
        }

        const classification = classifyWhepResponse(status, body)

        setState(classification.state)
        setDetail(classification.detail)

        if (classification.state === 'no-stream' && attempt < MAX_STARTUP_RETRIES) {
          retryTimer = window.setTimeout(() => setAttempt((value) => value + 1), STARTUP_RETRY_MS)
        }
      },
      onFailure: (message) => {
        if (cancelled) {
          return
        }

        if (attempt < MAX_STARTUP_RETRIES) {
          retryTimer = window.setTimeout(() => setAttempt((value) => value + 1), STARTUP_RETRY_MS)
        } else {
          setState('error')
          setDetail(message)
        }
      },
    })

    return () => {
      cancelled = true

      if (retryTimer) {
        window.clearTimeout(retryTimer)
      }

      session.close()
    }
  }, [path, attempt, active])

  return {
    state,
    detail,
    stream,
    retry: () => setAttempt(0),
  }
}
