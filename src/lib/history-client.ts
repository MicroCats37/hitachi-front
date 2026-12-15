import { apiUrl, env } from '@/config/environment'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'
import { HistoryResponseSchema, type HistoryResponse } from '@/shared/schemas'

export type HistoryQuery = {
  limit?: number
  fromNs?: string
  toNs?: string
}

/**
 * Reads the recorded series from the AGX Core. The measurements are
 * `gnss`, `imu`, `vibration` and `system_latency`.
 */
export async function fetchHistory(
  measurement: string,
  query: HistoryQuery = {},
): Promise<HistoryResponse> {
  const params = new URLSearchParams()

  if (query.limit !== undefined) {
    params.set('limit', String(query.limit))
  }

  if (query.fromNs !== undefined) {
    params.set('from_ns', query.fromNs)
  }

  if (query.toNs !== undefined) {
    params.set('to_ns', query.toNs)
  }

  const search = params.toString()
  const response = await httpClient.get<unknown>(
    apiUrl(`/api/v1/history/${encodeURIComponent(measurement)}${search ? `?${search}` : ''}`),
    // A wide InfluxDB scan takes several seconds, so the recorded series
    // carries a longer budget than the regular API calls.
    { timeout: env.historyTimeoutMs },
  )

  return parseWithSchema(HistoryResponseSchema, response.data)
}
