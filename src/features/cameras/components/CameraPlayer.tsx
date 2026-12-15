import { useEffect, useRef, useState } from 'react'

import { EmptyState, StatusBadge } from '@/components'
import { Button } from '@/components/ui/button'
import { useWhepCamera } from '@/features/cameras/hooks'
import { toServiceState, toStateLabel } from '@/features/cameras/utils'

type CameraPlayerProps = {
  path: string
  label: string
  /** False when the camera is disconnected: no session is attempted. */
  active?: boolean
  /** WHEP starts only after the backend confirms MediaMTX is publishing. */
  publishing?: boolean
}

export function CameraPlayer({ path, label, active = true, publishing = false }: CameraPlayerProps) {
  const { state, detail, stream, retry } = useWhepCamera(path, active && publishing)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [requiresPlayGesture, setRequiresPlayGesture] = useState(false)

  useEffect(() => {
    const video = videoRef.current

    if (!video || !stream) {
      return
    }

    video.srcObject = stream

    void video.play().catch(() => setRequiresPlayGesture(true))
  }, [state, stream])

  const startPlayback = () => {
    const video = videoRef.current

    if (!video) {
      return
    }

    void video
      .play()
      .then(() => setRequiresPlayGesture(false))
      .catch(() => undefined)
  }

  if (state !== 'live') {
    return (
      <EmptyState
        action={
          state === 'error' ? (
            <Button className="min-h-11" size="sm" type="button" onClick={retry}>
              Retry
            </Button>
          ) : undefined
        }
        description={
          !active
            ? 'The camera is not connected, so it cannot publish.'
            : !publishing
              ? 'Start the stream to publish live video.'
            : (detail ?? 'The camera path is not publishing a stream.')
        }
        title={!active ? 'OFFLINE' : !publishing ? 'STREAM OFF' : toStateLabel(state)}
      />
    )
  }

  return (
    <div className="space-y-3">
      <video
        aria-label={`Live video: ${label}`}
        autoPlay
        className="aspect-video w-full rounded-md bg-black"
        muted
        playsInline
        ref={videoRef}
      />
      {requiresPlayGesture ? (
        <Button className="min-h-11" size="sm" type="button" onClick={startPlayback}>
          Tap to play
        </Button>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge label={label} state={toServiceState(state)} />
        <span className="text-xs text-muted-foreground">Live — {label}</span>
      </div>
    </div>
  )
}
