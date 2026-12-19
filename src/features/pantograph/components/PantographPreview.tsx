import { useId, useState } from 'react'
import type { ReactNode } from 'react'

import { LoaderCircle, TriangleAlert } from 'lucide-react'

import { EmptyState, ExpandableMedia } from '@/components'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { roiCrop } from '@/features/pantograph/lib'
import { pantographFeedUrl } from '@/features/pantograph/services'
import type {
  NormalizedRectValue,
  PantographSourceState,
} from '@/features/pantograph/schemas'

type PantographPreviewProps = {
  cameraId: string
  label: string
  /** The state of the worker: only `streaming` opens the feed. */
  state: PantographSourceState
  /** Calibration mode: draw over a placeholder when there is no feed yet. */
  calibrating?: boolean
  /** Bumped on every start/stop and on every change of the polled state. */
  revision: number
  /** The search area of the current calibration: the region of the ROI zoom. */
  roi?: NormalizedRectValue | null
  /** Drawn on top of the processed image (the calibration editor). */
  overlay?: ReactNode
  /** Reports the real size of the processed frame. */
  onFrameSize?: (size: { width: number; height: number }) => void
}

type FeedImageProps = {
  src: string
  label: string
  /** The search area the picture is cropped to. `null` shows the full frame. */
  roi?: NormalizedRectValue | null
  overlay?: ReactNode
  onFrameSize?: (size: { width: number; height: number }) => void
}

/** The proportions assumed while the processed frame has not loaded yet. */
const DEFAULT_FRAME_ASPECT = 16 / 9

/**
 * The tag that consumes the multipart feed.
 *
 * It is mounted with a `key` that changes on every restart, so its own
 * state (loaded / failed) starts clean without an effect that resets it.
 *
 * The frame size comes from the image itself: the calibration is defined
 * in normalized coordinates, so the editor only lines up with the picture
 * if the container keeps the native aspect ratio of the frame.
 *
 * The picture lives in its own box, which keeps the proportions of the
 * frame. The crop is a CSS transform of that box: it is scaled up and
 * moved so that the search area fills the outer box, and the outer box
 * takes the proportions of the cropped region, so the picture is never
 * distorted.
 */
function FeedImage({ src, label, roi, overlay, onFrameSize }: FeedImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [frame, setFrame] = useState<{ width: number; height: number } | null>(null)

  const frameAspect = frame ? frame.width / frame.height : DEFAULT_FRAME_ASPECT
  const crop = roi ? roiCrop(roi, frameAspect) : null
  const aspect = crop ? crop.aspect : frameAspect

  return (
    <div className="space-y-2">
      <div
        className="relative w-full overflow-hidden rounded-md bg-black"
        style={{ aspectRatio: aspect }}
      >
        {loaded ? null : <div className="absolute inset-0 animate-pulse bg-muted" />}

        <div
          className="absolute left-0 top-0 w-full"
          style={{
            aspectRatio: frameAspect,
            transform: crop?.transform,
            transformOrigin: '0 0',
          }}
        >
          <img
            alt={`Processed pantograph preview: ${label}`}
            className="absolute inset-0 bg-black object-contain"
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
        </div>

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
 * The switch between the full frame and the zoom of the search area.
 *
 * The zoom is a view of the JPEG the worker already sent: the search area
 * is cropped in the browser, because the worker draws the area inside the
 * frame and the pixels cannot be un-drawn from here.
 */
function RoiZoomToggle({
  checked,
  disabled,
  onCheckedChange,
}: {
  checked: boolean
  disabled: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const id = useId()

  return (
    <div className="flex items-center gap-2">
      <Label className="text-xs text-muted-foreground" htmlFor={id}>
        {checked ? 'ROI zoom' : 'Full frame'}
      </Label>
      <Switch
        checked={checked}
        disabled={disabled}
        id={id}
        onCheckedChange={onCheckedChange}
        size="sm"
      />
    </div>
  )
}

/**
 * What the worker says while there is no feed to show.
 *
 * The preview stays mounted in every state but `stopped`, so the operator
 * reads a reason instead of an empty box.
 */
const stateNotice: Record<PantographSourceState, string> = {
  stopped: 'The pantograph worker is stopped for this camera.',
  connecting: 'The worker is opening the source. The feed appears when it streams.',
  streaming: '',
  reconnecting: 'The worker lost the source and is reconnecting.',
  error: 'The worker reported an error. Its last message is above the preview.',
  unknown: 'The worker reported a state this panel does not know yet.',
}

/**
 * The placeholder of a worker that is not streaming yet.
 *
 * It keeps the frame box of the feed, so the panel does not jump when the
 * stream starts.
 */
function StatePlaceholder({ state }: { state: PantographSourceState }) {
  const waiting = state === 'connecting' || state === 'reconnecting'

  return (
    <div
      className="relative w-full overflow-hidden rounded-md bg-black"
      style={{ aspectRatio: '16 / 9' }}
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
        {waiting ? (
          <LoaderCircle className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : (
          <TriangleAlert className="h-5 w-5 text-destructive" />
        )}
        <p className="text-sm text-muted-foreground">{stateNotice[state]}</p>
      </div>
    </div>
  )
}

/**
 * The processed preview of the pantograph.
 *
 * The browser receives a multipart MJPEG stream, never RTSP: the image is
 * already processed by the worker. The tag keeps its own states so the
 * operator never sees an empty black box with no explanation.
 *
 * The state of the worker decides what is shown: the feed when it streams,
 * a placeholder with the reason while it does not, and the offline card
 * when it is stopped.
 *
 * The feed opens in a large window on demand. The whole frame box moves
 * there, so the calibration overlay stays editable while it is expanded.
 *
 * The ROI zoom is a view of the same picture: the worker bakes the search
 * area into the pixels, so the only thing the client can do is crop the
 * frame to that area.
 */
export function PantographPreview({
  cameraId,
  label,
  state,
  calibrating = false,
  revision,
  roi = null,
  overlay,
  onFrameSize,
}: PantographPreviewProps) {
  const [roiZoom, setRoiZoom] = useState(false)

  // The calibration overlay draws in the normalized coordinates of the full
  // frame, so it cannot sit on top of a cropped frame: the two views are
  // exclusive.
  const zoomed = roiZoom && !calibrating && roi !== null
  const visibleOverlay = zoomed ? null : overlay

  if (state !== 'streaming') {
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
          {visibleOverlay}
        </div>
      )
    }

    if (state === 'stopped') {
      return (
        <EmptyState
          description="The pantograph worker is stopped for this camera. Start it to see the processed preview."
          title="OFFLINE"
        />
      )
    }

    return <StatePlaceholder state={state} />
  }

  return (
    <ExpandableMedia
      actions={
        <RoiZoomToggle
          checked={zoomed}
          disabled={calibrating || roi === null}
          onCheckedChange={setRoiZoom}
        />
      }
      description={`Processed feed of the pantograph worker of ${label}.`}
      title={`Pantograph preview - ${label}`}
    >
      <FeedImage
        key={`${cameraId}-${revision}`}
        label={label}
        overlay={visibleOverlay}
        roi={zoomed ? roi : null}
        onFrameSize={onFrameSize}
        src={pantographFeedUrl(cameraId, revision)}
      />
    </ExpandableMedia>
  )
}
