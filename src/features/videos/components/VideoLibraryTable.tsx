import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { VideoItem } from '@/features/videos/schemas'
import {
  formatDuration,
  formatFrameRate,
  formatResolution,
  formatVideoSize,
  formatVideoStart,
} from '@/features/videos/utils'

type VideoLibraryTableProps = {
  videos: VideoItem[]
  selectedVideoId: string | null
  onSelect: (video: VideoItem) => void
}

/**
 * Where a clip comes from. A recording the GoPro wrote to its own card and a
 * capture of the live preview are not the same footage, and the operator has
 * to be able to tell them apart at a glance.
 */
export function VideoSourceBadge({ source }: { source: string | null | undefined }) {
  if (source === 'mediamtx_stream') {
    return <Badge variant="secondary">STREAM CAPTURE</Badge>
  }

  if (source === 'gopro_native') {
    return <Badge variant="outline">GOPRO</Badge>
  }

  return null
}

export function VideoLibraryTable({
  videos,
  selectedVideoId,
  onSelect,
}: VideoLibraryTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Video</TableHead>
          <TableHead>Recorded (Lima UTC-5)</TableHead>
          <TableHead>Duration</TableHead>
          <TableHead>Format</TableHead>
          <TableHead>Size</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {videos.map((video) => (
          <TableRow
            data-state={video.video_id === selectedVideoId ? 'selected' : undefined}
            key={video.video_id}
          >
            <TableCell>
              <div className="flex items-center gap-2">
                <span className="font-medium">
                  {video.title?.trim() || video.filename || video.relative_path || '-'}
                </span>
                <VideoSourceBadge source={video.source} />
              </div>
              <p className="max-w-56 truncate text-xs text-muted-foreground">
                {video.title ? `${video.camera_id} · ${video.filename ?? video.relative_path ?? '-'}` : video.camera_id}
              </p>
            </TableCell>
            <TableCell className="tabular-nums">{formatVideoStart(video)}</TableCell>
            <TableCell className="tabular-nums">{formatDuration(video.duration_s)}</TableCell>
            <TableCell className="tabular-nums">
              {formatResolution(video.width, video.height)} / {formatFrameRate(video.fps)}
              {video.codec ? ` / ${video.codec.toUpperCase()}` : ''}
            </TableCell>
            <TableCell className="tabular-nums">{formatVideoSize(video.size_bytes)}</TableCell>
            <TableCell className="text-right">
              <Button
                size="sm"
                type="button"
                variant={video.video_id === selectedVideoId ? 'default' : 'outline'}
                onClick={() => onSelect(video)}
              >
                {video.video_id === selectedVideoId ? 'Selected' : 'Play'}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
