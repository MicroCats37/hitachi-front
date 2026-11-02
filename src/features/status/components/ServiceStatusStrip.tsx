import { StatusBadge } from '@/components'
import { useHealth, useSensorsHealth } from '@/features/status/hooks'
import type { ServiceState } from '@/shared/types'

/**
 * The system part of the header strip: the AGX, the edge gateway and the
 * sensor node. The camera badges are composed next to it by the layout,
 * because the camera catalogue belongs to the cameras feature.
 */
export function ServiceStatusStrip() {
  const health = useHealth()
  const sensors = useSensorsHealth()

  const agxState: ServiceState = health.isPending
    ? 'unknown'
    : health.isError
      ? 'offline'
      : health.data.reachable
        ? 'online'
        : 'degraded'

  const nxState: ServiceState = health.isPending
    ? 'unknown'
    : health.isError
      ? 'offline'
      : health.data.edgeGatewayReachable
        ? 'online'
        : 'degraded'

  const rpiState: ServiceState = sensors.isPending
    ? 'unknown'
    : sensors.isError
      ? 'offline'
      : sensors.data.raspberryOnline
        ? 'online'
        : 'degraded'

  const gnssState: ServiceState = sensors.isPending
    ? 'unknown'
    : sensors.isError
      ? 'unknown'
      : sensors.data.gnssOnline
        ? 'online'
        : 'degraded'

  const imuState: ServiceState = sensors.isPending
    ? 'unknown'
    : sensors.isError
      ? 'unknown'
      : sensors.data.imuOnline
        ? 'online'
        : 'degraded'

  return (
    <div aria-live="polite" className="flex flex-wrap items-center gap-2">
      <StatusBadge label="AGX" state={agxState} />
      <StatusBadge label="NX" state={nxState} />
      <StatusBadge label="Raspberry" state={rpiState} />
      <StatusBadge label="GNSS" state={gnssState} />
      <StatusBadge label="IMU" state={imuState} />
    </div>
  )
}
