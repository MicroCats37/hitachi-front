import { useMemo, useState } from 'react'

import { EmptyState, ErrorState } from '@/components'
import { Input } from '@/components/ui/input'
import { useOpenApiDocument } from '@/features/api/hooks'
import { groupEndpoints, readEndpoints } from '@/features/api/utils'

import { ApiEndpointRow } from './ApiEndpointRow'

/**
 * The whole surface of the AGX, read from its own OpenAPI document.
 *
 * The console only uses a part of it; this page makes the rest reachable, so
 * a new endpoint of the backend is consumable from the console the moment it
 * is deployed, without writing a single line of UI.
 */
export function ApiExplorer() {
  const document = useOpenApiDocument()
  const [filter, setFilter] = useState('')

  const surfaces = useMemo(() => {
    const endpoints = readEndpoints(document.data ?? null)
    const needle = filter.trim().toLowerCase()

    const matching =
      needle.length === 0
        ? endpoints
        : endpoints.filter(
            (endpoint) =>
              endpoint.path.toLowerCase().includes(needle) ||
              endpoint.method.toLowerCase().includes(needle) ||
              (endpoint.operation.summary ?? '').toLowerCase().includes(needle),
          )

    return groupEndpoints(matching)
  }, [document.data, filter])

  const total = useMemo(
    () => readEndpoints(document.data ?? null).length,
    [document.data],
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          aria-label="Filter endpoints"
          className="max-w-xs"
          placeholder="Filter by path or method"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          {document.data?.info?.title ?? 'AGX Core'}
          {document.data?.info?.version ? ` ${document.data.info.version}` : ''} -{' '}
          {total} endpoints
        </p>
      </div>

      {document.isPending ? (
        <p className="text-sm text-muted-foreground">Reading the API document...</p>
      ) : null}

      {document.isError ? (
        <ErrorState
          description={document.error.message}
          title="The API document is not reachable"
        />
      ) : null}

      {document.data && total === 0 ? (
        <EmptyState description="The AGX published no endpoints." title="NO ENDPOINTS" />
      ) : null}

      {surfaces.map((surface) => (
        <section key={surface.id}>
          <header className="mb-2">
            <h2 className="text-sm font-semibold">{surface.label}</h2>
            <p className="text-xs text-muted-foreground">{surface.description}</p>
          </header>

          <ul className="rounded-lg border border-border">
            {surface.endpoints.map((endpoint) => (
              <ApiEndpointRow
                endpoint={endpoint}
                key={`${endpoint.method} ${endpoint.path}`}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
