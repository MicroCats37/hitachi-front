import { PageHeader } from '@/components'
import {
  GnssPanel,
  Imu3DPanel,
  ImuPanel,
  TelemetryStatusPanel,
  VibrationPanel,
} from '@/features/telemetry/components'

export function TelemetryPage() {
  return (
    <>
      <PageHeader
        description="GNSS, IMU and vibration telemetry from the sensor stream."
        title="Telemetry"
      />
      <div className="mb-6">
        <TelemetryStatusPanel />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <GnssPanel />
        <ImuPanel />
        <Imu3DPanel />
        <VibrationPanel />
      </div>
    </>
  )
}
