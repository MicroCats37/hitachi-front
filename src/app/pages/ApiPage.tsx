import { PageHeader, PanelCard } from '@/components'
import { ApiExplorer } from '@/features/api/components'

/**
 * The API surface of the AGX.
 *
 * Every endpoint the backend publishes is listed and callable from here, so
 * the console can consume the parts of the API it does not use yet - the
 * sessions, the events, the fusion context and the per-frame telemetry.
 */
export function ApiPage() {
  return (
    <>
      <PageHeader
        description="Every endpoint the AGX publishes, read from its own OpenAPI document."
        title="API"
      />

      <PanelCard
        description="The document is read from the AGX at runtime, so the list is always the real one."
        title="Endpoints"
      >
        <ApiExplorer />
      </PanelCard>
    </>
  )
}
