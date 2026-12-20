import { useState } from 'react'

import { useQuery } from '@tanstack/react-query'

import { EmptyState, ErrorState, PageHeader, PanelCard } from '@/components'
import { apiUrl } from '@/config/environment'
import {
  CameraCard,
  CameraExpandDialog,
  CameraPlayer,
} from '@/features/cameras/components'
import { useCameraList } from '@/features/cameras/hooks'
import { PantographPanel } from '@/features/pantograph/components'
import { usePantographCameras } from '@/features/pantograph/hooks'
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
 * The camera control panel. Every card drives one GoPro: live video, the
 * device state and the commands. The reCamera is a separate external source
 * re-streamed into MediaMTX, so it gets its own live section.
 */
export function CamerasPage() {
  const cameras = useCameraList()
  const transferredNames = useTransferredVideoNames()
  const pantographCameras = usePantographCameras()
  const reCameras = useQuery({
    queryKey: ['recamera'],
    queryFn: fetchReCameras,
    refetchInterval: 3000,
  })
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const rows = cameras.data ?? []
  const expanded = rows.find((camera) => camera.id === expandedId) ?? null
  const pantoRows = pantographCameras.data ?? []
  const reCamRows = reCameras.data ?? []

  return (
    <>
      <PageHeader
        description="Live view and control of every GoPro the AGX knows about, plus the reCamera source."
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

      {!cameras.isPending && !cameras.isError && rows.length === 0 ? (
        <EmptyState
          description="The AGX reported no cameras."
          title="NO CAMERAS"
        />
      ) : null}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {rows.map((camera) => (
          <CameraCard
            key={camera.id}
            camera={camera}
            onExpand={() => setExpandedId(camera.id)}
          />
        ))}
      </div>

      <section className="mt-10 space-y-4">
        <div>
          <h2 className="text-lg font-semibold">reCamera</h2>
          <p className="text-sm text-muted-foreground">
            The external reCamera source, re-streamed into MediaMTX by the AGX.
          </p>
        </div>

        {reCameras.isPending ? (
          <p className="text-sm text-muted-foreground">Reading the reCamera sources...</p>
        ) : null}

        {reCameras.isError ? (
          <ErrorState
            description={reCameras.error.message}
            title="The reCamera sources are unavailable"
          />
        ) : null}

        {!reCameras.isPending && !reCameras.isError && reCamRows.length === 0 ? (
          <EmptyState
            description="The AGX reported no reCamera source."
            title="NO RECAMERA"
          />
        ) : null}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {reCamRows.map((recam) => (
            <PanelCard
              key={recam.source_id}
              description={
                recam.last_error
                  ? `Last error: ${recam.last_error}`
                  : `State: ${recam.state}`
              }
              title={`reCamera - ${recam.source_id}`}
            >
              <CameraPlayer
                active
                label={recam.source_id}
                path={recam.mediamtx_path}
                publishing={recam.state === 'streaming' && recam.rtsp_ready}
              />
            </PanelCard>
          ))}
        </div>
      </section>

      <section className="mt-10 space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Pantograph</h2>
          <p className="text-sm text-muted-foreground">
            Processed preview of the pantograph, computed on the AGX by the
            Kornia worker. The browser only receives the processed image.
          </p>
        </div>

        {pantographCameras.isPending ? (
          <p className="text-sm text-muted-foreground">Reading the pantograph catalog...</p>
        ) : null}

        {pantographCameras.isError ? (
          <ErrorState
            description={pantographCameras.error.message}
            title="The pantograph catalog is unavailable"
          />
        ) : null}

        {!pantographCameras.isPending &&
        !pantographCameras.isError &&
        pantoRows.length === 0 ? (
          <EmptyState
            description="The AGX reported no pantograph cameras."
            title="NO PANTOGRAPH CAMERAS"
          />
        ) : null}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {pantoRows.map((camera) => (
            <PantographPanel
              key={camera.camera_id}
              cameraId={camera.camera_id}
              label={camera.camera_id}
            />
          ))}
        </div>
      </section>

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
