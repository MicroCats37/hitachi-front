import { EmptyState } from '@/components'

type TelemetryEmptyStateProps = {
  variant: 'disabled' | 'blocked' | 'offline' | 'waiting'
}

const variantContent: Record<TelemetryEmptyStateProps['variant'], { title: string; description: string }> = {
  disabled: {
    title: 'Telemetry endpoint not configured',
    description:
      'No sensor WebSocket URL is set, so the telemetry feature stays disabled instead of failing.',
  },
  blocked: {
    title: 'Sensor endpoint blocked',
    description:
      'The sensor WebSocket refused the handshake. The backend currently rejects this path with HTTP 403.',
  },
  offline: {
    title: 'Sensor stream interrupted',
    description: 'The connection was established and then lost. Reconnection is in progress.',
  },
  waiting: {
    title: 'Waiting for the first frame',
    description: 'The socket is open but no telemetry frame has been received yet.',
  },
}

export function TelemetryEmptyState({ variant }: TelemetryEmptyStateProps) {
  const content = variantContent[variant]

  return <EmptyState description={content.description} title={content.title} />
}
