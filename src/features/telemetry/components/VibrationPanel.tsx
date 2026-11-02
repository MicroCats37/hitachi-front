import { PanelCard } from '@/components'
import { useVibrationHistory } from '@/features/telemetry/hooks'

import { VibrationChart } from './VibrationChart'

export function VibrationPanel() {
  const vibration = useVibrationHistory(500)

  const points = (vibration.data ?? [])
    .filter((item) => item.fields.accel_z_rms !== null && item.fields.accel_z_rms !== undefined)
    .map((item) => ({ utcNs: item.source_utc_ns, value: item.fields.accel_z_rms as number }))

  const unit = 'm/s²'

  return (
    <PanelCard
      description="Vertical acceleration RMS over the recorded window."
      title="Vibration"
    >
      <VibrationChart isLoading={vibration.isPending} points={points} unit={unit} />
    </PanelCard>
  )
}
