import { PageHeader } from '@/components'
import { TrackingSection } from '@/app/pages/_components/TrackingSection'
import { CameraCard } from '@/features/cameras/components'
import { useCameraList } from '@/features/cameras/hooks'
import { ServiceSummaryPanel } from '@/features/status/components'
import { Imu3DPanel, TelemetryStatusPanel, VibrationPanel } from '@/features/telemetry/components'

export function DashboardPage() {
  const cameras = useCameraList()

  return (
    <>
      <PageHeader
        description="Live overview of the AGX, the GoPro cameras and the sensor stream."
        title="Dashboard"
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <TrackingSection />
          <VibrationPanel />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          {(cameras.data ?? []).map((camera) => (
            <CameraCard key={camera.id} camera={camera} />
          ))}
          <ServiceSummaryPanel />
          <TelemetryStatusPanel />
          <Imu3DPanel />
        </div>
      </div>
    </>
  )
}
