import { useState } from 'react'

import { CameraMediaTransfer } from '@/app/pages/_components/CameraMediaTransfer'
import { EmptyState, ErrorState, PageHeader, PanelCard } from '@/components'
import { Button } from '@/components/ui/button'
import { useCameraList } from '@/features/cameras/hooks'
import { PantographProcessPanel } from '@/features/pantograph/components'
import {
  ClipTelemetryPanel,
  VideoFilters,
  VideoLibraryTable,
  VideoPlaybackPanel,
} from '@/features/videos/components'
import { DEFAULT_VIDEO_LIMIT, useVideoLibrary } from '@/features/videos/hooks'
import type { VideoItem } from '@/features/videos/schemas'
import { useElapsed } from '@/shared/utils'

/**
 * The stored footage of the AGX. The clips live on the AGX disk and are
 * served through the Range-enabled stream endpoint.
 *
 * The panel below reads the cards of the GoPro themselves, so a clip that is
 * still on the camera can be pulled into the catalog.
 */
export function VideosPage() {
  const [cameraId, setCameraId] = useState('')
  const [limit, setLimit] = useState(DEFAULT_VIDEO_LIMIT)
  const [selected, setSelected] = useState<VideoItem | null>(null)

  const cameras = useCameraList()
  const library = useVideoLibrary(cameraId, limit)
  const catalogSeconds = useElapsed(library.isPending)

  const videos = library.data?.items ?? []

  return (
    <>
      <PageHeader
        description="Every clip the AGX has catalogued, ready to play."
        title="Video library"
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <PanelCard
          action={
            <Button
              disabled={library.isFetching}
              size="sm"
              type="button"
              variant="outline"
              onClick={() => void library.refetch()}
            >
              {library.isFetching ? 'Refreshing...' : 'Refresh'}
            </Button>
          }
          description="Filter by camera, then play a clip."
          title="Catalog"
        >
          <div className="space-y-4">
            <VideoFilters
              cameraId={cameraId}
              cameras={(cameras.data ?? []).map((camera) => ({
                id: camera.id,
                label: camera.label,
              }))}
              limit={limit}
              onCameraIdChange={setCameraId}
              onLimitChange={setLimit}
            />

            {library.isPending ? (
              <p className="text-sm text-muted-foreground">
                Reading the catalog
                {catalogSeconds > 0 ? ` - ${catalogSeconds} s` : '...'}
                <span className="block text-xs">
                  The AGX can stall for a few seconds while the cameras are busy.
                </span>
              </p>
            ) : null}

            {library.isError ? (
              <ErrorState
                description={library.error.message}
                title="The catalog is unavailable"
              />
            ) : null}

            {!library.isPending && !library.isError && videos.length === 0 ? (
              <EmptyState
                description="No clip matches the current filter."
                title="NO VIDEOS"
              />
            ) : null}

            {videos.length > 0 ? (
              <VideoLibraryTable
                onSelect={setSelected}
                selectedVideoId={selected?.video_id ?? null}
                videos={videos}
              />
            ) : null}
          </div>
        </PanelCard>

        <div className="flex min-w-0 flex-col gap-6">
          <PanelCard description="The selected clip." title="Playback">
            <VideoPlaybackPanel video={selected} />
          </PanelCard>

          {selected ? <ClipTelemetryPanel video={selected} /> : null}

        {selected ? <PantographProcessPanel video={selected} /> : null}
        </div>
      </div>

      <div className="mt-6">
        <PanelCard
          description="The clips that are still on the GoPro cards. Transfer one to bring it into the catalog above."
          title="Still on the camera"
        >
          <CameraMediaTransfer />
        </PanelCard>
      </div>
    </>
  )
}
