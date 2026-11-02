import { PanelCard, StatusBadge } from '@/components'
import { useStorageStatus } from '@/features/status/hooks'
import { describeStatusError } from '@/features/status/utils'

function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) {
    return '-'
  }

  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`
}

/**
 * The storage of the AGX: the media disk, the InfluxDB bucket with its point
 * counters and the telemetry writer.
 */
export function StorageStatusPanel() {
  const storage = useStorageStatus()
  const data = storage.data

  const disk = data?.media?.disk
  const used = disk?.used_bytes ?? 0
  const total = disk?.total_bytes ?? 0
  const usagePercent = total > 0 ? Math.round((used / total) * 100) : null

  const influxOk = data?.influx?.health?.status === 'pass'

  return (
    <PanelCard
      description="Media disk, InfluxDB bucket and telemetry writer."
      title="Storage"
    >
      {storage.isPending ? <p className="text-sm text-muted-foreground">Checking.</p> : null}

      {storage.isError ? (
        <p className="text-sm text-destructive" role="alert">
          {describeStatusError(storage.error)}
        </p>
      ) : null}

      {data ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label="InfluxDB" state={influxOk ? 'online' : 'degraded'} />
            <StatusBadge
              label="Media disk"
              state={
                data.media?.exists === false
                  ? 'offline'
                  : usagePercent !== null && usagePercent > 90
                    ? 'degraded'
                    : 'online'
              }
            />
          </div>

          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Disk</dt>
            <dd className="min-w-0 tabular-nums">
              {formatBytes(used)} used of {formatBytes(total)}
              {usagePercent === null ? '' : ` (${usagePercent}%)`}
            </dd>

            <dt className="text-muted-foreground">Free</dt>
            <dd className="min-w-0 tabular-nums">{formatBytes(disk?.free_bytes)}</dd>

            <dt className="text-muted-foreground">Bucket</dt>
            <dd className="min-w-0">{data.bucket?.name ?? data.influx?.bucket ?? '-'}</dd>

            <dt className="text-muted-foreground">GNSS points</dt>
            <dd className="min-w-0 tabular-nums">{data.counts?.gnss ?? '-'}</dd>

            <dt className="text-muted-foreground">IMU points</dt>
            <dd className="min-w-0 tabular-nums">{data.counts?.imu ?? '-'}</dd>

            <dt className="text-muted-foreground">Vibration points</dt>
            <dd className="min-w-0 tabular-nums">{data.counts?.vibration ?? '-'}</dd>

            <dt className="text-muted-foreground">Points written</dt>
            <dd className="min-w-0 tabular-nums">{data.writer?.points_written ?? '-'}</dd>

            <dt className="text-muted-foreground">Write errors</dt>
            <dd className="min-w-0 tabular-nums">{data.writer?.write_errors ?? '-'}</dd>
          </dl>

          {data.writer?.last_error ? (
            <p className="text-xs text-muted-foreground">
              Last writer error: {data.writer.last_error}
            </p>
          ) : null}
        </div>
      ) : null}
    </PanelCard>
  )
}
