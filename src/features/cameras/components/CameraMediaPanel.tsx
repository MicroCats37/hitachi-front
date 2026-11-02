import { useState } from 'react'

import { ConfirmDialog, EmptyState, ErrorState } from '@/components'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useCameraMedia, useCameraMediaTransfer } from '@/features/cameras/hooks'
import type { CameraView } from '@/features/cameras/types'

type CameraMediaPanelProps = {
  camera: CameraView
  onStopStream?: () => void
}

function formatSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) {
    return '-'
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

/**
 * The media that still lives on the GoPro card. Reading it and transferring it
 * require the camera to be out of streaming mode, so the panel explains the
 * conflict instead of hiding it (plan §8).
 */
export function CameraMediaPanel({ camera, onStopStream }: CameraMediaPanelProps) {
  const media = useCameraMedia(camera.id, camera.enabled && camera.connected && !camera.streaming)
  const transfer = useCameraMediaTransfer()
  const [pendingPath, setPendingPath] = useState<string | null>(null)

  const items = media.data?.items ?? []
  const failure = media.error ?? null
  const conflict = failure?.kind === 'http' && failure.status === 409

  const startTransfer = (path: string) => {
    setPendingPath(path)
  }

  const confirmTransfer = () => {
    if (!pendingPath) {
      return
    }

    transfer.mutate({ cameraId: camera.id, path: pendingPath })
    setPendingPath(null)
  }

  if (!camera.enabled) {
    return (
      <EmptyState
        description="The camera is reserved and has no media surface."
        title="NO MEDIA"
      />
    )
  }

  // The camera media and the stream are mutually exclusive on the GoPro. The
  // backend answers 409 while the camera streams, so the panel says so up
  // front and offers the action that resolves it.
  if (camera.streaming || conflict) {
    return (
      <div className="space-y-3">
        <ErrorState
          action={onStopStream}
          actionLabel="Stop stream"
          description={
            conflict
              ? (failure?.message ?? '')
              : 'The camera media cannot be read while the camera streams.'
          }
          title="Media is locked while streaming"
        />
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {media.isError ? (
        <ErrorState
          description={failure?.message ?? 'The camera media is not reachable'}
          title="The camera media is not reachable"
        />
      ) : null}

      {media.isPending ? (
        <p className="text-sm text-muted-foreground">Reading the camera card...</p>
      ) : null}

      {media.data && items.length === 0 ? (
        <EmptyState description="The camera card reports no files." title="NO FILES" />
      ) : null}

      {items.length > 0 ? (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {items.map((item) => (
            <li
              className="flex flex-wrap items-center justify-between gap-3 px-3 py-2"
              key={item.path}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.name ?? item.path}</p>
                <p className="text-xs text-muted-foreground">
                  {formatSize(item.size_bytes)}
                  {item.created_at ? ` - ${item.created_at}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {item.type ? <Badge variant="outline">{item.type}</Badge> : null}
                <Button
                  disabled={transfer.isPending}
                  size="sm"
                  type="button"
                  variant="outline"
                  onClick={() => startTransfer(item.path)}
                >
                  Transfer
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {transfer.isError ? (
        <p className="text-xs text-destructive" role="alert">
          {transfer.error.message}
        </p>
      ) : null}

      <ConfirmDialog
        confirmLabel="Transfer to the AGX"
        description={`${pendingPath ?? 'The file'} is streamed from the camera to the AGX catalog. The original stays on the camera card.`}
        open={pendingPath !== null}
        title="Transfer media?"
        onConfirm={confirmTransfer}
        onOpenChange={(open) => (open ? undefined : setPendingPath(null))}
      />
    </div>
  )
}
