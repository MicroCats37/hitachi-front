import { PanelCard, StatusBadge } from '@/components'
import { Badge } from '@/components/ui/badge'
import { useCameraList } from '@/features/cameras/hooks'

/**
 * The camera section of the system summary. It belongs to the cameras
 * feature because the catalogue does.
 */
export function CameraSummaryPanel() {
  const cameras = useCameraList()
  const rows = cameras.data ?? []

  return (
    <PanelCard
      description="Every camera the AGX knows about, with its live state."
      title="Cameras"
    >
      {cameras.isPending ? <p className="text-sm text-muted-foreground">Checking.</p> : null}

      {cameras.isError ? (
        <p className="text-sm text-destructive" role="alert">
          {cameras.error.message}
        </p>
      ) : null}

      {rows.length === 0 && !cameras.isPending && !cameras.isError ? (
        <p className="text-sm text-muted-foreground">No cameras reported.</p>
      ) : null}

      <ul className="divide-y divide-border">
        {rows.map((camera) => (
          <li
            className="flex flex-wrap items-center justify-between gap-2 py-2"
            key={camera.id}
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {camera.label}
                {camera.model ? ` - ${camera.model}` : ''}
              </p>
              <p className="text-xs text-muted-foreground">
                {camera.serial ? `Serial ${camera.serial}` : 'No serial'}
                {camera.batteryPercent === null ? '' : ` - battery ${camera.batteryPercent}%`}
                {camera.ip ? ` - ${camera.ip}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {camera.recording ? <Badge variant="destructive">REC</Badge> : null}
              {camera.streaming ? <Badge variant="secondary">LIVE</Badge> : null}
              <StatusBadge label={camera.label} state={camera.state} />
            </div>
          </li>
        ))}
      </ul>
    </PanelCard>
  )
}
