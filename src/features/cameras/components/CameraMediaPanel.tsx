import { useEffect, useState } from 'react'

import { ConfirmDialog, EmptyState, ErrorState } from '@/components'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  useCameraMedia,
  useCameraMediaTransfer,
  useLatestCameraMedia,
} from '@/features/cameras/hooks'
import type { CameraView } from '@/features/cameras/types'
import { cameraClockSkewMs, skewInDays } from '@/features/cameras/utils'
import { formatDateTime, useElapsed } from '@/shared/utils'

type CameraMediaPanelProps = {
  camera: CameraView
  onStopStream?: () => void
  /** Called once a transfer lands on the AGX, so the catalog can be read again. */
  onTransferred?: () => void
  /**
   * The clips that are already in the AGX catalog. When it is given, every
   * file says whether it still has to be transferred: the date of a file is
   * not a reliable hint, because the clock of the camera can be out of sync.
   */
  transferredNames?: Set<string>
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

/** The camera reports an ISO-8601 instant; the console shows it in Lima. */
function formatDate(value: string | null | undefined): string {
  if (!value) {
    return ''
  }

  // An instant that cannot be read is shown as it came, so the operator still
  // sees what the camera answered.
  return formatDateTime(value, value)
}

/**
 * The media that still lives on the GoPro card. Reading it and transferring it
 * require the camera to be out of streaming mode, so the panel explains the
 * conflict instead of hiding it (plan §8).
 *
 * The GoPro media API walks the card over USB and answers in 15-40 s, and it
 * fails intermittently, so the read is an **explicit action**: the operator
 * asks for the card, the panel counts the seconds it has been waiting, and a
 * failed read can be retried.
 */
export function CameraMediaPanel({
  camera,
  onStopStream,
  onTransferred,
  transferredNames,
}: CameraMediaPanelProps) {
  const [requested, setRequested] = useState(false)
  const [pendingPath, setPendingPath] = useState<string | null>(null)
  const [pendingCreatedAt, setPendingCreatedAt] = useState<string | null>(null)
  const [transferredName, setTransferredName] = useState<string | null>(null)

  // The camera catalogue reports a cached `connected` flag that drifts once
  // the GoPro has been in MEDIA mode, so the read is not gated on it: the
  // backend answers 409 or 502 when the card really is unreachable.
  const readable = camera.enabled && !camera.streaming
  const media = useCameraMedia(camera.id, readable && requested)
  const latest = useLatestCameraMedia()
  const transfer = useCameraMediaTransfer()

  useEffect(() => {
    if (transfer.isSuccess) {
      onTransferred?.()
    }
  }, [transfer.isSuccess, onTransferred])

  const items = media.data?.items ?? []
  const failure = media.error ?? null
  const conflict = failure?.kind === 'http' && failure.status === 409
  const timedOut = failure?.kind === 'timeout'
  const detail = failure?.kind === 'http' ? failure.message : ''

  const skew = cameraClockSkewMs(items)
  const skewDays = skew === null ? 0 : skewInDays(skew)

  // How many files are already in the AGX and how many still have to be
  // transferred. This is the only reliable way to find the new material while
  // the clock of the camera is out of sync.
  const pendingCount = transferredNames
    ? items.filter((item) => !transferredNames.has(item.name ?? item.path)).length
    : null
  const inCatalogCount = transferredNames
    ? items.length - (pendingCount ?? 0)
    : null

  // `isPending` is also true for a query that has never run, so the request
  // in flight is what `isFetching` reports.
  const reading = media.isFetching
  const transferring = transfer.isPending
  const readingSeconds = useElapsed(reading)
  const transferSeconds = useElapsed(transferring)

  const confirmTransfer = () => {
    if (!pendingPath) {
      return
    }

    setTransferredName(pendingPath.split('/').pop() ?? pendingPath)
    transfer.mutate({ cameraId: camera.id, path: pendingPath, createdAt: pendingCreatedAt })
    setPendingPath(null)
    setPendingCreatedAt(null)
  }

  const transferLatest = async () => {
    const response = await latest.mutateAsync(camera.id)

    if (response.item?.path) {
      setPendingPath(response.item.path)
      setPendingCreatedAt(response.item.created_at ?? null)
    }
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
      <ErrorState
        action={onStopStream}
        actionLabel="Stop stream"
        description={
          conflict
            ? detail
            : 'The camera media cannot be read while the camera streams.'
        }
        title="Media is locked while streaming"
      />
    )
  }

  return (
    <div className="space-y-3">
      {media.isError ? (
        <ErrorState
          description={
            timedOut
              ? 'The camera card did not answer in time. The GoPro media API walks the whole card over USB and can take more than a minute.'
              : detail || 'The camera did not answer while reading its card. It can fail intermittently; try again.'
          }
          title={
            timedOut
              ? 'The camera card timed out'
              : 'The camera card could not be read'
          }
        />
      ) : null}

      {latest.isError ? (
        <p className="text-xs text-destructive" role="alert">
          {latest.error.message || 'The camera did not answer while looking for the latest file.'}
        </p>
      ) : null}

      {skew !== null && skewDays >= 2 ? (
        <p className="rounded-md border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
          The camera stamps the files with its own clock and that clock is {skewDays} days
          behind. A file recorded now is sealed with an old date, so the newest entry of
          the list is not the newest recording. The clock of the camera has to be
          synchronised with the host.
        </p>
      ) : null}

      {reading ? (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-border px-3 py-2">
          <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-sky-400" />
          <p className="text-sm text-muted-foreground">
            Reading the camera card
            {readingSeconds > 0 ? ` - ${readingSeconds} s` : '...'}
            <span className="block text-xs">
              The GoPro answers in 15-40 s while it walks the card over USB.
            </span>
          </p>
        </div>
      ) : null}

      {transferring ? (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-sky-400/40 bg-sky-400/10 px-3 py-2">
          <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-sky-400" />
          <p className="text-sm">
            Transferring to the AGX
            {transferSeconds > 0 ? ` - ${transferSeconds} s` : '...'}
            <span className="block text-xs text-muted-foreground">
              The file streams from the camera through the NX. It can take minutes.
            </span>
          </p>
        </div>
      ) : null}

      {transfer.isError ? (
        <p className="text-xs text-destructive" role="alert">
          {transfer.error.message}
        </p>
      ) : null}

      {transfer.isSuccess ? (
        <div className="rounded-md border border-emerald-400/40 bg-emerald-400/10 px-3 py-2">
          <p className="text-xs text-emerald-200">
            <span className="font-semibold">
              {transfer.data.filename ?? transferredName ?? 'The file'} is in the AGX catalog.
            </span>
            {transfer.data.source_size_bytes ? (
              <>
                {' '}
                {formatSize(transfer.data.source_size_bytes)}
                {transfer.data.bytes_per_second
                  ? ` at ${formatSize(transfer.data.bytes_per_second)}/s`
                  : ''}
                .
              </>
            ) : null}{' '}
            The original stays on the camera card.
          </p>
        </div>
      ) : null}

      {media.isSuccess && items.length === 0 && !reading ? (
        <EmptyState description="The camera card reports no files." title="NO FILES" />
      ) : null}

      {pendingCount !== null && items.length > 0 ? (
        <p className="text-xs text-muted-foreground">
          {items.length} files on the card · {inCatalogCount} already in the AGX ·{' '}
          <span className="font-medium text-amber-300">
            {pendingCount} still to transfer
          </span>
          . The newest recordings are the ones marked as pending.
        </p>
      ) : null}

      {items.length > 0 ? (
        <ul className="max-h-96 divide-y divide-border overflow-y-auto rounded-lg border border-border [scrollbar-gutter:stable]">
          {items.map((item) => {
            const inCatalog = transferredNames
              ? transferredNames.has(item.name ?? item.path)
              : null

            return (
              <li
                className="flex flex-wrap items-center justify-between gap-3 px-3 py-2"
                key={item.path}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.name ?? item.path}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {formatSize(item.size_bytes)}
                    {item.created_at ? ` - ${formatDate(item.created_at)} Lima` : ''}
                  </p>
                  <p className="truncate text-xs text-muted-foreground/70">{item.path}</p>
                </div>
                <div className="flex items-center gap-2">
                  {inCatalog === false ? (
                    <Badge className="text-amber-300" variant="outline">
                      PENDING
                    </Badge>
                  ) : null}
                  {inCatalog === true ? (
                    <Badge className="text-emerald-300" variant="outline">
                      IN THE AGX
                    </Badge>
                  ) : null}
                  {item.type ? <Badge variant="outline">{item.type}</Badge> : null}
                  <Button
                    disabled={transferring || reading}
                    size="sm"
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setPendingPath(item.path)
                      setPendingCreatedAt(item.created_at ?? null)
                    }}
                  >
                    Transfer
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          disabled={transferring || reading}
          size="sm"
          type="button"
          variant={requested ? 'outline' : 'default'}
          onClick={() => (requested ? media.refetch() : setRequested(true))}
        >
          {requested ? 'Read the card again' : 'Read the camera card'}
        </Button>
        <Button
          disabled={transferring || reading || latest.isPending}
          size="sm"
          type="button"
          variant="ghost"
          onClick={() => void transferLatest()}
        >
          {latest.isPending ? 'Looking for the latest...' : 'Transfer the latest video'}
        </Button>
      </div>

      <ConfirmDialog
        confirmLabel="Transfer to the AGX"
        description={`${pendingPath ?? 'The file'} is streamed from the camera to the AGX catalog. The original stays on the camera card.`}
        open={pendingPath !== null}
        title="Transfer media?"
        onConfirm={confirmTransfer}
        onOpenChange={(open) => {
          if (!open) {
            setPendingPath(null)
            setPendingCreatedAt(null)
          }
        }}
      />
    </div>
  )
}
