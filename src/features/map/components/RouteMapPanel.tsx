import { ErrorState, PanelCard } from '@/components'
import { Button } from '@/components/ui/button'
import type { TrailPoint } from '@/features/map/types'
import type { TrainAttitude } from '@/features/map/layers/train-layer'
import type { TrainPose } from '@/shared/types'
import { trailLengthMeters } from '@/features/map/utils'
import { formatLatitude, formatLongitude, formatSatellites } from '@/shared/utils'

import { MapCanvas } from './MapCanvas'

type RouteMapPanelProps = {
  trail: TrailPoint[]
  getPose: () => TrainPose | null
  getAttitude: () => TrainAttitude | null
  follow: boolean
  onFollowChange: (follow: boolean) => void
  isLoading: boolean
  errorMessage: string | null
}

export function RouteMapPanel({
  trail,
  getPose,
  getAttitude,
  follow,
  onFollowChange,
  isLoading,
  errorMessage,
}: RouteMapPanelProps) {
  const last = trail[trail.length - 1]
  const lengthMeters = trailLengthMeters(trail)

  return (
    <PanelCard
      action={
        <Button
          aria-pressed={follow}
          className="min-h-11"
          onClick={() => onFollowChange(!follow)}
          size="sm"
          type="button"
          variant={follow ? 'default' : 'outline'}
        >
          Seguir
        </Button>
      }
      description="Route, live position and the 3D train over the same timeline."
      title="Route"
    >
      {errorMessage ? (
        <ErrorState description={errorMessage} title="Route history unavailable" />
      ) : (
        <MapCanvas
          follow={follow}
          getAttitude={getAttitude}
          getPose={getPose}
          trail={trail}
        />
      )}

      <p className="mt-3 text-xs text-muted-foreground">
        {isLoading
          ? 'Loading the recorded route…'
          : `Position ${formatLatitude(last?.lat)} , ${formatLongitude(
              last?.lon,
            )} · ${formatSatellites(last?.satellites)} · trail ${(
              lengthMeters / 1000
            ).toFixed(2)} km over ${trail.length} samples`}
      </p>
    </PanelCard>
  )
}
