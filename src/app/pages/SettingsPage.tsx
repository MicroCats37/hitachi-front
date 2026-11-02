import { EmptyState, PageHeader, PanelCard } from '@/components'

export function SettingsPage() {
  return (
    <>
      <PageHeader
        description="Runtime configuration of the frontend connection."
        title="Settings"
      />
      <PanelCard description="Defined in the local environment file." title="Connection">
        <EmptyState
          description="Host, ports and media paths are read from the environment configuration at build time."
          title="Configuration is environment driven"
        />
      </PanelCard>
    </>
  )
}
