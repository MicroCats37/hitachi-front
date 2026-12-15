export type ApiMethod = 'get' | 'post' | 'put' | 'delete'

export type ApiCallRequest = {
  method: ApiMethod
  /** The path with its `{placeholders}` already resolved. */
  path: string
  query?: Record<string, string>
  /** The raw request body, as the operator wrote it. */
  body?: string
}

export type ApiCallResult = {
  status: number
  ok: boolean
  durationMs: number
  contentType: string | null
  body: string
}

/**
 * Calls an endpoint of the AGX and returns the answer as it came.
 *
 * The raw body is kept instead of being parsed: the point of the explorer is
 * to show what the device actually answers, including the answers the console
 * has no schema for.
 */
export async function callApi(request: ApiCallRequest): Promise<ApiCallResult> {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(request.query ?? {})) {
    if (value !== '') {
      params.set(key, value)
    }
  }

  const search = params.toString()
  const url = `${request.path}${search ? `?${search}` : ''}`

  const startedAt = Date.now()

  const response = await fetch(url, {
    method: request.method.toUpperCase(),
    headers:
      request.body && request.body.trim().length > 0
        ? { 'Content-Type': 'application/json' }
        : undefined,
    body:
      request.body && request.body.trim().length > 0 ? request.body : undefined,
  })

  const body = await response.text()

  return {
    status: response.status,
    ok: response.ok,
    durationMs: Date.now() - startedAt,
    contentType: response.headers.get('content-type'),
    body,
  }
}
