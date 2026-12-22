import { useState } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { CameraSourcePanel } from '@/app/pages/_components/CameraSourcePanel'
import { EmptyState, ErrorState, PageHeader, StatusBadge } from '@/components'
import { Button } from '@/components/ui/button'
import { apiUrl } from '@/config/environment'
import {
  CameraExpandDialog,
  CameraMetaRow,
  CameraPlayer,
} from '@/features/cameras/components'
import { useCameraList } from '@/features/cameras/hooks'
import { useCaptureTitle } from '@/features/cameras/useCaptureTitle'
import { useTransferredVideoNames } from '@/features/videos/hooks'
import { httpClient } from '@/lib/http-client'

type ReCamera = {
  source_id: string
  state: string
  rtsp_ready: boolean
  mediamtx_path: string
  last_error: string | null
  webrtc_url: string | null
}

async function fetchReCameras(): Promise<ReCamera[]> {
  const response = await httpClient.get<unknown>(apiUrl('/api/v1/recamera'))

  return response.data as ReCamera[]
}

/**
 * Starts the reCamera publisher.
 *
 * The AGX spawns the ffmpeg process and waits for the RTSP source to be
 * ready, so the call takes longer than a plain status request.
 *
 * The title of the topbar travels with the command: the AGX keeps it as the
 * label of the capture window, and every segment recorded inside that window
 * inherits it.
 */
async function startReCameraStream(sourceId: string, title?: string): Promise<void> {
  await httpClient.post(
    apiUrl(`/api/v1/recamera/${encodeURIComponent(sourceId)}/start`),
    title ? { title } : undefined,
    { timeout: 30_000 },
  )
}

async function stopReCameraStream(sourceId: string): Promise<void> {
  await httpClient.post(
    apiUrl(`/api/v1/recamera/${encodeURIComponent(sourceId)}/stop`),
  )
}

/**
 * The camera control panel.
 *
 * Every source the AGX knows about gets one card with two columns: the raw
 * live video with the commands of the source, and the video the pantograph
 * worker makes of that same stream. The worker is not a section of its own,
 * because it always belongs to the source it processes.
 */
export function CamerasPage() {
  const cameras = useCameraList()
  const transferredNames = useTransferredVideoNames()
  const { title } = useCaptureTitle()
  const captureTitle = title.trim() || undefined
  const reCameras = useQuery({
    queryKey: ['recamera'],
    queryFn: fetchReCameras,
    refetchInterval: 3000,
  })
  const queryClient = useQueryClient()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const startReCamera = useMutation({
    mutationFn: (sourceId: string) => startReCameraStream(sourceId, captureTitle),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['recamera'] })
    },
  })

  const stopReCamera = useMutation({
    mutationFn: stopReCameraStream,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['recamera'] })
    },
  })

  const allCameras = cameras.data ?? []
  const reCamRows = reCameras.data ?? []
  // A reCamera is also listed in the camera catalogue, but only the reCamera
  // endpoint knows its MediaMTX path and its publisher commands, so that
  // card is the one that counts.
  const reCamIds = new Set(reCamRows.map((recam) => recam.source_id))
  // A reserved camera publishes no stream, so it has nothing to show.
  const rows = allCameras.filter(
    (camera) => camera.enabled && !reCamIds.has(camera.id),
  )
  const expanded = allCameras.find((camera) => camera.id === expandedId) ?? null
  const noSources =
    rows.length === 0 &&
    reCamRows.length === 0 &&
    !cameras.isPending &&
    !cameras.isError &&
    !reCameras.isPending &&
    !reCameras.isError

  return (
    <>
      <PageHeader
        description="Live view of every source the AGX knows about: the raw video next to the video the pantograph worker makes of it."
        title="Cameras"
      />

      {cameras.isPending ? (
        <p className="text-sm text-muted-foreground">Reading the camera catalogue...</p>
      ) : null}

      {cameras.isError ? (
        <ErrorState
          description={cameras.error.message}
          title="The camera catalogue is unavailable"
        />
      ) : null}

      {reCameras.isPending ? (
        <p className="text-sm text-muted-foreground">Reading the reCamera sources...</p>
      ) : null}

      {reCameras.isError ? (
        <ErrorState
          description={reCameras.error.message}
          title="The reCamera sources are unavailable"
        />
      ) : null}

      {noSources ? (
        <EmptyState
          description="The AGX reported no camera source."
          title="NO SOURCES"
        />
      ) : null}

      <div className="grid grid-cols-1 gap-6">
        {rows.map((camera) => (
          <CameraSourcePanel
            key={camera.id}
            action={
              <div className="flex items-center gap-2">
                <StatusBadge label={camera.label} state={camera.state} />
                <Button
                  aria-label={`Expand ${camera.label}`}
                  className="min-h-11"
                  size="sm"
                  type="button"
                  variant="outline"
                  onClick={() => setExpandedId(camera.id)}
                >
                  Expand
                </Button>
              </div>
            }
            cameraId={camera.id}
            description={
              camera.model
                ? `${camera.model}${camera.firmware ? ` - firmware ${camera.firmware}` : ''}`
                : undefined
            }
            label={camera.label}
            player={
              camera.mediaPath ? (
                <CameraPlayer
                  active={camera.connected}
                  label={camera.label}
                  path={camera.mediaPath}
                  publishing={camera.streaming}
                />
              ) : (
                <EmptyState
                  description="No MediaMTX path is published for this camera."
                  title="NO STREAM"
                />
              )
            }
            sourceHint="Start the camera stream to give the worker something to process."
            sourceStreaming={camera.streaming}
            title={camera.label}
          >
            <CameraMetaRow camera={camera} />
          </CameraSourcePanel>
        ))}

        {reCamRows.map((recam) => {
          const streaming = recam.state === 'streaming'
          const starting =
            startReCamera.isPending &&
            startReCamera.variables === recam.source_id
          const stopping =
            stopReCamera.isPending && stopReCamera.variables === recam.source_id
          const startError =
            startReCamera.isError &&
            startReCamera.variables === recam.source_id
              ? startReCamera.error.message
              : null
          const stopError =
            stopReCamera.isError &&
            stopReCamera.variables === recam.source_id
              ? stopReCamera.error.message
              : null

          return (
            <CameraSourcePanel
              key={recam.source_id}
              action={
                <StatusBadge
                  label={recam.source_id}
                  state={streaming ? 'online' : 'offline'}
                />
              }
              cameraId={recam.source_id}
              description={
                recam.last_error
                  ? `Last error: ${recam.last_error}`
                  : `State: ${recam.state}`
              }
              label={recam.source_id}
              player={
                <CameraPlayer
                  active
                  label={recam.source_id}
                  path={recam.mediamtx_path}
                  publishing={streaming && recam.rtsp_ready}
                />
              }
              sourceControls={
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-3">
                    <Button
                      disabled={streaming || starting}
                      onClick={() => startReCamera.mutate(recam.source_id)}
                    >
                      {starting ? 'Starting...' : 'Start'}
                    </Button>
                    <Button
                      disabled={!streaming || stopping}
                      variant="outline"
                      onClick={() => stopReCamera.mutate(recam.source_id)}
                    >
                      {stopping ? 'Stopping...' : 'Stop'}
                    </Button>
                  </div>

                  {startError ? (
                    <p className="text-sm text-destructive" role="alert">
                      {startError}
                    </p>
                  ) : null}
                  {stopError ? (
                    <p className="text-sm text-destructive" role="alert">
                      {stopError}
                    </p>
                  ) : null}
                </div>
              }
              sourceHint="Start the reCamera stream to give the worker something to process."
              sourceStreaming={streaming}
              title={`reCamera - ${recam.source_id}`}
            />
          )
        })}
      </div>

      {expanded ? (
        <CameraExpandDialog
          camera={expanded}
          open
          onOpenChange={(open) => (open ? undefined : setExpandedId(null))}
          transferredNames={transferredNames}
        />
      ) : null}
    </>
  )
}
