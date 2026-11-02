import { useState } from 'react'

import { EmptyState, ErrorState, PageHeader, PanelCard } from '@/components'
import { useCameraList } from '@/features/cameras/hooks'
import { VideoFilters, VideoLibraryTable, VideoPlaybackPanel } from '@/features/videos/components'
import { DEFAULT_VIDEO_LIMIT, useVideoLibrary } from '@/features/videos/hooks'
import type { VideoItem } from '@/features/videos/schemas'

/**
 * The stored footage of the AGX. The clips live on the AGX disk and are
 * served through the Range-enabled stream endpoint.
 */
export function VideosPage() {
  const [cameraId, setCameraId] = useState('')
  const [limit, setLimit] = useState(DEFAULT_VIDEO_LIMIT)
  const [selected, setSelected] = useState<VideoItem | null>(null)

  const cameras = useCameraList()
  const library = useVideoLibrary(cameraId, limit)

  const videos = library.data?.items ?? []

  return (
    <>
      <PageHeader
        description="Every clip the AGX has catalogued, ready to play."
        title="Video library"
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <PanelCard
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
              <p className="text-sm text-muted-foreground">Reading the catalog...</p>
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

        <PanelCard description="The selected clip." title="Playback">
          <VideoPlaybackPanel video={selected} />
        </PanelCard>
      </div>
    </>
  )
}
