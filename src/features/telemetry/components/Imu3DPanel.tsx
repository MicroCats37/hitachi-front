import { PanelCard } from '@/components'
import { useLatestTelemetry } from '@/features/telemetry/hooks'
import { computeAttitude } from '@/features/telemetry/utils'
import type { TrainPose } from '@/shared/types'

import { Train3DViewer } from './Train3DViewer'

export function Imu3DPanel() {
  const { latestFrame } = useLatestTelemetry()

  const accel = latestFrame?.icm20948?.accel_mps2 ?? null
  const heading = latestFrame?.position?.heading_deg ?? null
  const hasImu = accel !== null
  const attitude = computeAttitude(accel, heading)

  const pose: TrainPose | null =
    latestFrame?.position?.lat !== null && latestFrame?.position?.lat !== undefined
      ? {
          lat: latestFrame.position.lat as number,
          lon: latestFrame.position.lon as number,
          bearingDeg: heading,
        }
      : null

  return (
    <PanelCard
      description="Body orientation from the IMU, heading from the GNSS."
      title="3D train"
    >
      <Train3DViewer pitchDeg={attitude.pitchDeg} pose={pose} rollDeg={attitude.rollDeg} />

      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted-foreground">Roll</dt>
        <dd className="tabular-nums">{hasImu ? `${attitude.rollDeg.toFixed(2)}°` : '—'}</dd>
        <dt className="text-muted-foreground">Pitch</dt>
        <dd className="tabular-nums">{hasImu ? `${attitude.pitchDeg.toFixed(2)}°` : '—'}</dd>
        <dt className="text-muted-foreground">Yaw</dt>
        <dd className="tabular-nums">
          {attitude.yawDeg === null ? 'unavailable' : `${attitude.yawDeg.toFixed(2)}°`}
        </dd>
        <dt className="text-muted-foreground">Speed</dt>
        <dd className="tabular-nums">
          {latestFrame?.position?.speed_mps?.toFixed(2) ?? '—'} m/s
        </dd>
      </dl>

      {hasImu ? null : (
        <p className="mt-2 text-xs text-amber-300">
          The model keeps its last orientation: there are no IMU samples right now.
        </p>
      )}
    </PanelCard>
  )
}
