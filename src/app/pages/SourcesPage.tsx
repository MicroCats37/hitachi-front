import { useQuery } from '@tanstack/react-query'

import { PageHeader, PanelCard, StatusBadge } from '@/components'
import { apiUrl } from '@/config/environment'
import { httpClient } from '@/lib/http-client'

type Source = {
  source_id: string
  kind: string
  label: string
  connected: boolean
  streaming: boolean
  worker_active: boolean
  webrtc_url: string | null
  state?: string | null
  last_error?: string | null
  rtsp_ready?: boolean | null
  pid?: number | null
}

async function fetchSources(): Promise<Source[]> {
  const response = await httpClient.get<unknown>(apiUrl('/api/v1/sources'))

  return response.data as Source[]
}

/**
 * Every video source the AGX knows, in one list.
 *
 * Each row is a source (GoPro or reCamera) with its connection state and
 * whether the pantograph worker is currently processing it. A source can be
 * connected without the worker, and the worker can be processing only a
 * streaming source, so the two indicators are independent.
 */
export function SourcesPage() {
  const sources = useQuery({
    queryKey: ['sources'],
    queryFn: fetchSources,
    refetchInterval: 3000,
  })

  const rows = sources.data ?? []

  return (
    <>
      <PageHeader
        description="GoPro cameras and the reCamera, with their connection state and whether the pantograph worker is processing them."
        title="Sources"
      />

      <PanelCard
        description="A source can be connected without the worker; the worker can only process a source that is streaming."
        title="Video sources"
      >
        {sources.isPending ? (
          <p className="text-sm text-muted-foreground">Reading the sources…</p>
        ) : null}

        {sources.isError ? (
          <p className="text-sm text-destructive" role="alert">
            {sources.error.message}
          </p>
        ) : null}

        {!sources.isPending && !sources.isError && rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No source is configured.</p>
        ) : null}

        {rows.length > 0 ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="py-2 pr-4">Source</th>
                <th className="py-2 pr-4">Kind</th>
                <th className="py-2 pr-4">Connection</th>
                <th className="py-2 pr-4">Detail</th>
                <th className="py-2">Worker</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr className="border-b border-border last:border-b-0" key={row.source_id}>
                  <td className="py-2 pr-4 font-medium">{row.label}</td>
                  <td className="py-2 pr-4 text-muted-foreground">{row.kind}</td>
                  <td className="py-2 pr-4">
                    <StatusBadge
                      label={row.connected ? 'Connected' : 'Not connected'}
                      state={row.connected ? 'online' : 'offline'}
                    />
                  </td>
                  <td className="py-2 pr-4 text-muted-foreground">
                    {row.state ? (
                      <span>
                        {row.state}
                        {row.last_error ? ` — ${row.last_error}` : ''}
                        {row.pid ? ` (pid ${row.pid})` : ''}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="py-2">
                    <StatusBadge
                      label={row.worker_active ? 'Processing' : 'Idle'}
                      state={row.worker_active ? 'online' : 'offline'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </PanelCard>
    </>
  )
}
