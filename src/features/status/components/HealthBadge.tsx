import { StatusBadge } from '@/components'
import type { ApiHealthView } from '@/features/status/types'

type HealthBadgeProps = {
  health: ApiHealthView
}

export function HealthBadge({ health }: HealthBadgeProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusBadge label={health.service} state={health.reachable ? 'online' : 'offline'} />
      <span className="text-xs text-muted-foreground">
        edge gateway {health.edgeGatewayService ?? 'unknown'}
      </span>
    </div>
  )
}
