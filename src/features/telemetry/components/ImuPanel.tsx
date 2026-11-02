import { PanelCard } from '@/components'
import { useLatestTelemetry } from '@/features/telemetry/hooks'
import { windowAccelToMps2 } from '@/features/telemetry/utils'
import {
  formatAcceleration,
  formatDegreesPerSecond,
  formatTemperature,
} from '@/shared/utils'

export function ImuPanel() {
  const { latestFrame } = useLatestTelemetry()
  const imu = latestFrame?.icm20948
  const window = imu?.window

  const accel = imu?.accel_mps2
  const gyro = imu?.gyro_dps
  const unit = window?.accel_z_unit ?? null

  return (
    <PanelCard
      description="Accelerometer and gyroscope channels from the ICM-20948."
      title="IMU"
    >
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Accel X</dt>
        <dd className="min-w-0 tabular-nums">{formatAcceleration(accel?.x)}</dd>
        <dt className="text-muted-foreground">Accel Y</dt>
        <dd className="min-w-0 tabular-nums">{formatAcceleration(accel?.y)}</dd>
        <dt className="text-muted-foreground">Accel Z</dt>
        <dd className="min-w-0 tabular-nums">{formatAcceleration(accel?.z)}</dd>
        <dt className="text-muted-foreground">Gyro X</dt>
        <dd className="min-w-0 tabular-nums">{formatDegreesPerSecond(gyro?.x)}</dd>
        <dt className="text-muted-foreground">Gyro Y</dt>
        <dd className="min-w-0 tabular-nums">{formatDegreesPerSecond(gyro?.y)}</dd>
        <dt className="text-muted-foreground">Gyro Z</dt>
        <dd className="min-w-0 tabular-nums">{formatDegreesPerSecond(gyro?.z)}</dd>
        <dt className="text-muted-foreground">Accel Z mean</dt>
        <dd className="min-w-0 tabular-nums">
          {formatAcceleration(windowAccelToMps2(window?.accel_z_mean, unit))}
        </dd>
        <dt className="text-muted-foreground">Accel Z RMS</dt>
        <dd className="min-w-0 tabular-nums">
          {formatAcceleration(windowAccelToMps2(window?.accel_z_rms, unit))}
        </dd>
        <dt className="text-muted-foreground">Accel Z peak</dt>
        <dd className="min-w-0 tabular-nums">
          {formatAcceleration(windowAccelToMps2(window?.accel_z_peak, unit))}
        </dd>
        <dt className="text-muted-foreground">Accel Z peak-to-peak</dt>
        <dd className="min-w-0 tabular-nums">
          {formatAcceleration(windowAccelToMps2(window?.accel_z_peak_to_peak, unit))}
        </dd>
        <dt className="text-muted-foreground">Temperature</dt>
        <dd className="min-w-0 tabular-nums">{formatTemperature(imu?.temp_c)}</dd>
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">
        {window
          ? `Window ${window.window_s ?? '—'} s · ${window.window_samples ?? '—'} samples · source unit ${unit ?? 'unknown'}`
          : 'No vibration window reported yet.'}
      </p>
    </PanelCard>
  )
}
