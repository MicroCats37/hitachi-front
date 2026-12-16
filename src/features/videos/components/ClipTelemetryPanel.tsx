import { PanelCard } from '@/components'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useTelemetryProcess, useTelemetryStatus } from '@/features/videos/hooks'
import type { VideoItem } from '@/features/videos/schemas'
import { useElapsed } from '@/shared/utils'

type ClipTelemetryPanelProps = {
  video: VideoItem
}

/**
 * The telemetry of a clip: the GPMF track the GoPro wrote, extracted per frame
 * and aligned with the GNSS time.
 *
 * Until the clip has been processed the per-frame telemetry and the alignment
 * answer 404, so the panel offers the processing as an action and shows what
 * the pipeline produced once it has run.
 */
export function ClipTelemetryPanel({ video }: ClipTelemetryPanelProps) {
  const status = useTelemetryStatus(video.camera_id, video.filename)
  const process = useTelemetryProcess()
  const seconds = useElapsed(process.isPending)

  const data = status.data
  const frames = data?.frames
  const telemetry = data?.telemetry
  const processed = frames?.exists === true && telemetry?.exists === true
  const drift = data?.gnss_drift

  return (
    <PanelCard
      action={
        processed ? (
          <Badge variant="outline">PROCESSED</Badge>
        ) : (
          <Badge variant="secondary">NOT PROCESSED</Badge>
        )
      }
      description="The GPMF track of the clip, per frame and aligned with the GNSS time."
      title="Clip telemetry"
    >
      <div className="space-y-3">
        {status.isPending ? (
          <p className="text-sm text-muted-foreground">Reading the telemetry state...</p>
        ) : null}

        {status.isError ? (
          <p className="text-sm text-destructive" role="alert">
            {status.error.message}
          </p>
        ) : null}

        {process.isPending ? (
          <div className="flex flex-wrap items-center gap-3 rounded-md border border-border px-3 py-2">
            <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-sky-400" />
            <p className="text-sm text-muted-foreground">
              Extracting the telemetry
              {seconds > 0 ? ` - ${seconds} s` : '...'}
              <span className="block text-xs">
                The pipeline walks every frame of the clip. It can take minutes.
              </span>
            </p>
          </div>
        ) : null}

        {process.isError ? (
          <p className="text-sm text-destructive" role="alert">
            {process.error.message}
          </p>
        ) : null}

        {data ? (
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Frames</dt>
            <dd className="min-w-0 tabular-nums">
              {frames?.exists === true
                ? `${frames.frame_count ?? '-'} frames${frames.size_bytes ? ` (${formatBytes(frames.size_bytes)})` : ''}`
                : 'Not extracted'}
            </dd>

            <dt className="text-muted-foreground">Samples</dt>
            <dd className="min-w-0 tabular-nums">
              {telemetry?.exists === true
                ? `${formatBytes(telemetry.size_bytes)}${telemetry.modified_at ? ` - ${telemetry.modified_at.slice(0, 19).replace('T', ' ')}` : ''}`
                : 'Not extracted'}
            </dd>

            <dt className="text-muted-foreground">Alignment</dt>
            <dd className="min-w-0">
              {data.time_alignment ? 'Aligned with the GNSS time' : 'Not aligned yet'}
            </dd>

            <dt className="text-muted-foreground">GNSS drift</dt>
            <dd className="min-w-0 tabular-nums">
              {drift && (drift.count ?? 0) > 0
                ? `${drift.count} blocks · median ${drift.median_error_ms ?? '-'} ms · max ${drift.max_error_ms ?? '-'} ms`
                : 'No blocks'}
            </dd>

            <dt className="text-muted-foreground">Video</dt>
            <dd className="min-w-0 tabular-nums">
              {data.video_metadata?.nb_frames
                ? `${data.video_metadata.nb_frames} frames at ${Math.round(data.video_metadata.avg_frame_rate ?? 0)} fps`
                : '-'}
            </dd>
          </dl>
        ) : null}

        <Button
          disabled={process.isPending || !video.filename}
          size="sm"
          type="button"
          variant={processed ? 'outline' : 'default'}
          onClick={() =>
            process.mutate({ cameraId: video.camera_id, filename: video.filename ?? '' })
          }
        >
          {process.isPending
            ? 'Processing...'
            : processed
              ? 'Process again'
              : 'Process the telemetry'}
        </Button>
      </div>
    </PanelCard>
  )
}

function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) {
    return '-'
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
