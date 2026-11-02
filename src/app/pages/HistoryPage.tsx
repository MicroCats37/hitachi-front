import { PageHeader, PanelCard } from '@/components'
import { HistoryPanel } from '@/features/history/components'

export function HistoryPage() {
  return (
    <>
      <PageHeader
        description="The recorded series of the AGX, one metric at a time."
        title="History"
      />
      <PanelCard
        description="Pick the chart family, the metric and the window. The table under the chart carries the same numbers."
        title="Recorded series"
      >
        <HistoryPanel />
      </PanelCard>
    </>
  )
}
