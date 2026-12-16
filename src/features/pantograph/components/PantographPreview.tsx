import { useState } from 'react'
import type { ReactNode } from 'react'

import { EmptyState } from '@/components'
import { pantographFeedUrl } from '@/features/pantograph/services'

type PantographPreviewProps = {
  cameraId: string
  label: string
  /** The worker is streaming: there is a feed to open. */
  active: boolean
  /** Calibration mode: draw over a placeholder when there is no feed yet. */
  calibrating?: boolean
  /** Bumped on every start/stop so the tag reconnects to the new stream. */
  revision: number
  /** Drawn on top of the processed image (the calibration editor). */
  overlay?: ReactNode
  /** Reports the real size of the processed frame. */
  onFrameSize?: (size: { width: number; height: number }) => void
}

type FeedImageProps = {
  src: string
  label: string
  overlay?: ReactNode
  onFrameSize?: (size: { width: number; height: number }) => void
}

/**
 * The tag that consumes the multipart feed.
 *
 * It is mounted with a `key` that changes on every restart, so its own
 * state (loaded / failed) starts clean without an effect that resets it.
 *
 * The frame size comes from the image itself: the calibration is defined
 * in normalized coordinates, so the editor only lines up with the picture
 * if the container keeps the native aspect ratio of the frame.
 */
function FeedImage({ src, label, overlay, onFrameSize }: FeedImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [frame, setFrame] = useState<{ width: number; height: number } | null>(null)

  const aspect = frame ? `${frame.width} / ${frame.height}` : '16 / 9'

  return (
    <div className="space-y-2">
      <div
        className="relative w-full overflow-hidden rounded-md bg-black"
        style={{ aspectRatio: aspect }}
      >
        {loaded ? null : <div className="absolute inset-0 animate-pulse bg-muted" />}

        <img
          alt={`Processed pantograph preview: ${label}`}
          className="h-full w-full bg-black object-contain"
          onError={() => setFailed(true)}
          onLoad={(event) => {
            const image = event.currentTarget
            const size = { width: image.naturalWidth, height: image.naturalHeight }

            setLoaded(true)
            setFailed(false)
            setFrame(size)
            onFrameSize?.(size)
          }}
          src={src}
        />

        {overlay}
      </div>

      {failed ? (
        <p className="text-xs text-muted-foreground">
          The processed feed is not available. The worker may still be starting.
        </p>
      ) : null}
    </div>
  )
}

/**
 * The processed preview of the pantograph.
 *
 * The browser receives a multipart MJPEG stream, never RTSP: the image is
 * already processed by the worker. The tag keeps its own states so the
 * operator never sees an empty black box with no explanation.
 */
export function PantographPreview({
  cameraId,
  label,
  active,
  calibrating = false,
  revision,
  overlay,
  onFrameSize,
}: PantographPreviewProps) {
  if (!active) {
    if (calibrating) {
      return (
        <div
          className="relative w-full overflow-hidden rounded-md bg-black"
          style={{ aspectRatio: '16 / 9' }}
        >
          <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-muted-foreground">
            No processed feed yet. Drawing over a 1280×720 frame — the worker
            applies this calibration to whatever it processes.
          </div>
          {overlay}
        </div>
      )
    }

    return (
      <EmptyState
        description="The pantograph worker is stopped for this camera. Start it to see the processed preview."
        title="OFFLINE"
      />
    )
  }

  return (
    <FeedImage
      key={`${cameraId}-${revision}`}
      label={label}
      overlay={overlay}
      onFrameSize={onFrameSize}
      src={pantographFeedUrl(cameraId, revision)}
    />
  )
}
