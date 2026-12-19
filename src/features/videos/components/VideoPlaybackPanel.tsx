import { useCallback, useRef } from 'react'

import { EmptyState, ExpandableMedia } from '@/components'
import { videoStreamUrl } from '@/features/videos/services'
import type { VideoItem } from '@/features/videos/schemas'
import { formatDuration, formatFrameRate, formatResolution } from '@/features/videos/utils'

import { VideoSourceBadge } from './VideoLibraryTable'

type VideoPlaybackPanelProps = {
  video: VideoItem | null
}

/** Where the player was and how it was playing, before it moved. */
type VideoPosition = {
  /** The source of the clip, so a position is never applied to another clip. */
  src: string
  currentTime: number
  paused: boolean
}

/**
 * The player of a stored clip. The endpoint supports HTTP Range, so the
 * native controls seek without downloading the whole file first.
 *
 * The player opens in a large window on demand. The tag moves to the window
 * and back, so the position and the play state are captured before the move
 * and restored on the tag that replaces it.
 */
export function VideoPlaybackPanel({ video }: VideoPlaybackPanelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const positionRef = useRef<VideoPosition | null>(null)

  const capturePosition = useCallback(() => {
    const element = videoRef.current

    if (!element) {
      return
    }

    positionRef.current = {
      currentTime: element.currentTime,
      paused: element.paused,
      src: element.src,
    }
  }, [])

  const restorePosition = useCallback((event: React.SyntheticEvent<HTMLVideoElement>) => {
    const saved = positionRef.current
    const element = event.currentTarget

    if (!saved || saved.src !== element.src) {
      return
    }

    element.currentTime = saved.currentTime

    if (!saved.paused) {
      // The browser can refuse to play without a fresh gesture: the clip
      // stays at the same position and the operator presses play.
      void element.play().catch(() => undefined)
    }
  }, [])

  if (!video) {
    return (
      <EmptyState
        description="Choose a clip from the library to play it."
        title="NO CLIP SELECTED"
      />
    )
  }

  const source = video.playback_url ? videoStreamUrl(video.playback_url) : null

  return (
    <div className="space-y-3">
      {source ? (
        <ExpandableMedia
          description="A stored clip of the AGX catalog."
          onBeforeMove={capturePosition}
          title={video.filename ?? video.video_id}
        >
          <video
            aria-label={`Stored video: ${video.filename ?? video.video_id}`}
            className="aspect-video w-full rounded-md bg-black"
            controls
            playsInline
            preload="metadata"
            ref={videoRef}
            src={source}
            onLoadedMetadata={restorePosition}
          />
        </ExpandableMedia>
      ) : (
        <EmptyState description="The catalog entry has no playback URL." title="NOT PLAYABLE" />
      )}

      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted-foreground">Camera</dt>
        <dd className="min-w-0">{video.camera_id}</dd>

        <dt className="text-muted-foreground">Origin</dt>
        <dd className="min-w-0">
          <VideoSourceBadge source={video.source} />
          {video.source === 'mediamtx_stream' ? (
            <span className="ml-2 text-xs text-muted-foreground">
              A capture of the live preview, recorded by the AGX.
            </span>
          ) : null}
          {video.source === 'gopro_native' ? (
            <span className="ml-2 text-xs text-muted-foreground">
              A recording the GoPro wrote to its own card.
            </span>
          ) : null}
        </dd>

        <dt className="text-muted-foreground">File</dt>
        <dd className="min-w-0 break-words">{video.filename ?? video.relative_path ?? '-'}</dd>

        <dt className="text-muted-foreground">Format</dt>
        <dd className="min-w-0 tabular-nums">
          {formatResolution(video.width, video.height)} / {formatFrameRate(video.fps)}
          {video.codec ? ` / ${video.codec.toUpperCase()}` : ''}
        </dd>

        <dt className="text-muted-foreground">Duration</dt>
        <dd className="min-w-0 tabular-nums">{formatDuration(video.duration_s)}</dd>

        <dt className="text-muted-foreground">Telemetry</dt>
        <dd className="min-w-0">
          {video.telemetry_processed ? 'Processed' : 'Not processed yet'}
        </dd>
      </dl>
    </div>
  )
}
