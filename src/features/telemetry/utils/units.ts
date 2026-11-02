import type { TelemetryVector3 } from '@/features/telemetry/schemas'

const STANDARD_GRAVITY = 9.80665

export type ImuAttitude = {
  rollDeg: number
  pitchDeg: number
  /** Null when no heading source is available; a 6-axis IMU cannot observe yaw. */
  yawDeg: number | null
}

/**
 * The ICM window statistics carry their own unit (`accel_z_unit`), so the
 * values are normalised to m/s² before they reach the UI or the chart.
 */
export function windowAccelToMps2(
  value: number | null | undefined,
  unit: string | null | undefined,
): number | null {
  if (value === null || value === undefined) {
    return null
  }

  return unit === 'g' ? value * STANDARD_GRAVITY : value
}

/**
 * Tilt is derived from the accelerometer: gravity reveals roll and pitch.
 * Yaw comes from the GNSS heading, because a 6-axis IMU cannot observe it.
 */
export function computeAttitude(
  accel: TelemetryVector3 | null | undefined,
  headingDeg: number | null | undefined,
): ImuAttitude {
  const ax = accel?.x ?? 0
  const ay = accel?.y ?? 0
  const az = accel?.z ?? STANDARD_GRAVITY

  const roll = Math.atan2(ay, az)
  const pitch = Math.atan2(-ax, Math.sqrt(ay * ay + az * az))

  return {
    rollDeg: toDegrees(roll),
    pitchDeg: toDegrees(pitch),
    yawDeg: headingDeg ?? null,
  }
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI
}
