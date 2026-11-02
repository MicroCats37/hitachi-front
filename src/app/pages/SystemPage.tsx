import { ErrorState, PageHeader, PanelCard } from '@/components'
import { CameraSummaryPanel } from '@/features/cameras/components'
import { useHealth, useSensorsHealth } from '@/features/status/hooks'
import { StorageStatusPanel } from '@/features/status/components'
import { describeStatusError } from '@/features/status/utils'

export function SystemPage() {
  const health = useHealth()
  const sensors = useSensorsHealth()

  return (
    <>
      <PageHeader
        description="Health of the AGX Core, the edge gateway, the cameras and the sensor node."
        title="System"
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <PanelCard title="AGX Core">
          {health.isPending ? (
            <p className="text-sm text-muted-foreground">Checking device health…</p>
          ) : health.isError ? (
            <ErrorState
              description={describeStatusError(health.error)}
              title="Device unreachable"
            />
          ) : (
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Service</dt>
              <dd>{health.data.service}</dd>
              <dt className="text-muted-foreground">Edge gateway</dt>
              <dd>{health.data.edgeGatewayReachable ? 'reachable' : 'unreachable'}</dd>
              <dt className="text-muted-foreground">Cameras</dt>
              <dd className="break-words">
                {health.data.edgeGatewayCameras.length > 0
                  ? health.data.edgeGatewayCameras.join(', ')
                  : 'none reported'}
              </dd>
              <dt className="text-muted-foreground">MediaMTX</dt>
              <dd className="break-words">
                {health.data.mediamtxOnlinePaths.length > 0
                  ? health.data.mediamtxOnlinePaths.join(', ')
                  : 'no online path'}
              </dd>
            </dl>
          )}
        </PanelCard>

        <CameraSummaryPanel />

        <PanelCard title="Sensor node">
          {sensors.isPending ? (
            <p className="text-sm text-muted-foreground">Checking sensors…</p>
          ) : sensors.isError ? (
            <ErrorState
              description={describeStatusError(sensors.error)}
              title="Sensors unavailable"
            />
          ) : (
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Gateway</dt>
              <dd>{sensors.data.raspberryService ?? 'unknown'}</dd>
              <dt className="text-muted-foreground">Sample rate</dt>
              <dd className="tabular-nums">
                {sensors.data.sampleRateHz ? `${sensors.data.sampleRateHz.toFixed(1)} Hz` : '—'}
              </dd>
              <dt className="text-muted-foreground">Published</dt>
              <dd className="tabular-nums">{sensors.data.published ?? '—'}</dd>
              <dt className="text-muted-foreground">Clock</dt>
              <dd>
                {sensors.data.clockStatus ?? 'unknown'}
                {sensors.data.clockSynchronized ? ' (synchronised)' : ''}
              </dd>
              <dt className="text-muted-foreground">Stored records</dt>
              <dd className="tabular-nums">{sensors.data.storeRecords ?? '—'}</dd>
            </dl>
          )}
        </PanelCard>

        <StorageStatusPanel />

        <PanelCard title="IMU window">
          {sensors.isPending ? (
            <p className="text-sm text-muted-foreground">Checking vibration window…</p>
          ) : sensors.isError ? (
            <ErrorState
              description={describeStatusError(sensors.error)}
              title="IMU unavailable"
            />
          ) : sensors.data.imuOnline ? (
            <p className="text-sm text-muted-foreground">
              ICM-20948 running at {sensors.data.imuSampleRateHz?.toFixed(1) ?? '—'} Hz.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">The IMU is not available.</p>
          )}
        </PanelCard>
      </div>
    </>
  )
}
