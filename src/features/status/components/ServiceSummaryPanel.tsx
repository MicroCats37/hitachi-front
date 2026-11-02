import { PanelCard, StatusBadge } from '@/components'
import { useHealth, useSensorsHealth } from '@/features/status/hooks'
import { describeStatusError } from '@/features/status/utils'

export function ServiceSummaryPanel() {
  const health = useHealth()
  const sensors = useSensorsHealth()

  const sensorView = sensors.data

  return (
    <PanelCard
      description="Live state of the AGX Core, the edge gateway and the sensor node."
      title="System summary"
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <StatusBadge
          label="AGX Core"
          state={health.isPending ? 'unknown' : health.isError ? 'offline' : 'online'}
        />
        <StatusBadge
          label="Edge gateway"
          state={
            health.isPending
              ? 'unknown'
              : health.isError
                ? 'offline'
                : health.data.edgeGatewayReachable
                  ? 'online'
                  : 'degraded'
          }
        />
        <StatusBadge
          label="Sensor node"
          state={
            sensors.isPending
              ? 'unknown'
              : sensors.isError
                ? 'offline'
                : sensorView?.raspberryOnline
                  ? 'online'
                  : 'degraded'
          }
        />
      </div>

      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">API</dt>
        <dd className="min-w-0">
          {health.isPending
            ? 'Checking.'
            : health.isError
              ? describeStatusError(health.error)
              : health.data.service}
        </dd>

        <dt className="text-muted-foreground">Media catalog</dt>
        <dd className="min-w-0 tabular-nums">
          {health.isPending
            ? 'Checking.'
            : health.isError
              ? '-'
              : `${health.data.mediaCatalogVideos ?? 0} videos`}
        </dd>

        <dt className="text-muted-foreground">Media root</dt>
        <dd className="min-w-0">
          {health.isPending
            ? 'Checking.'
            : health.isError
              ? '-'
              : health.data.mediaRootWritable
                ? 'Writable'
                : 'Not writable'}
        </dd>

        <dt className="text-muted-foreground">MediaMTX</dt>
        <dd className="min-w-0">
          {health.isPending
            ? 'Checking.'
            : health.isError
              ? '-'
              : health.data.mediamtxOnlinePaths.length > 0
                ? `${health.data.mediamtxOnlinePaths.length} online paths`
                : 'No online path'}
        </dd>

        <dt className="text-muted-foreground">InfluxDB</dt>
        <dd className="min-w-0">
          {health.isPending
            ? 'Checking.'
            : health.isError
              ? '-'
              : `${health.data.influxStatus ?? 'unknown'}${
                  health.data.influxBucket ? ` - ${health.data.influxBucket}` : ''
                }`}
        </dd>

        <dt className="text-muted-foreground">GNSS</dt>
        <dd className="min-w-0">
          {sensors.isPending
            ? 'Checking.'
            : sensors.isError
              ? describeStatusError(sensors.error)
              : sensorView?.gnssOnline
                ? `${sensorView.gnssFix ?? 'no fix'} - ${sensorView.gnssSatellites ?? 0} SV`
                : 'Not available'}
        </dd>

        <dt className="text-muted-foreground">IMU</dt>
        <dd className="min-w-0">
          {sensors.isPending
            ? 'Checking.'
            : sensors.isError
              ? describeStatusError(sensors.error)
              : sensorView?.imuOnline
                ? `${sensorView.imuSampleRateHz?.toFixed(1) ?? '-'} Hz`
                : 'Not available'}
        </dd>

        <dt className="text-muted-foreground">Clock</dt>
        <dd className="min-w-0">
          {sensors.isPending
            ? 'Checking.'
            : sensors.isError
              ? '-'
              : `${sensorView?.clockStatus ?? 'unknown'}${
                  sensorView?.clockSynchronized ? ' (synchronised)' : ''
                }`}
        </dd>

        <dt className="text-muted-foreground">Sensor rate</dt>
        <dd className="min-w-0 tabular-nums">
          {sensors.isPending
            ? 'Checking.'
            : sensors.isError
              ? '-'
              : `${sensorView?.sampleRateHz?.toFixed(1) ?? '-'} Hz`}
        </dd>

        <dt className="text-muted-foreground">Stored records</dt>
        <dd className="min-w-0 tabular-nums">
          {sensors.isPending ? 'Checking.' : sensors.isError ? '-' : (sensorView?.storeRecords ?? '-')}
        </dd>
      </dl>
    </PanelCard>
  )
}
