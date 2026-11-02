import { useState } from 'react'

import { EmptyState, ErrorState, PageHeader } from '@/components'
import { CameraCard, CameraExpandDialog } from '@/features/cameras/components'
import { useCameraList } from '@/features/cameras/hooks'

/**
 * The camera control panel. Every card drives one GoPro: live video, the
 * device state and the commands.
 */
export function CamerasPage() {
  const cameras = useCameraList()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const rows = cameras.data ?? []
  const expanded = rows.find((camera) => camera.id === expandedId) ?? null

  return (
    <>
      <PageHeader
        description="Live view and control of every GoPro the AGX knows about."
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

      {expanded ? (
        <CameraExpandDialog
          camera={expanded}
          open
          onOpenChange={(open) => (open ? undefined : setExpandedId(null))}
        />
      ) : null}
    </>
  )
}
