import axios from 'axios'
import { type ZodError, type ZodType } from 'zod'

export type NormalizedError =
  | { kind: 'network'; message: string }
  | { kind: 'timeout'; message: string }
  | { kind: 'http'; message: string; status: number }
  | { kind: 'contract'; message: string; issues: string[] }
  | { kind: 'unknown'; message: string }

export function normalizeError(error: unknown): NormalizedError {
  if (!axios.isAxiosError(error)) {
    return { kind: 'unknown', message: 'An unexpected error occurred' }
  }

  if (error.code === 'ECONNABORTED') {
    return { kind: 'timeout', message: 'The device did not respond in time' }
  }

  if (!error.response) {
    return { kind: 'network', message: 'Cannot reach the device (check the network / Tailscale link)' }
  }

  return {
    kind: 'http',
    status: error.response.status,
    message: httpErrorMessage(error.response.status, error.response.data),
  }
}

/**
 * The AGX Core answers a failed command with FastAPI's `{"detail": "..."}`
 * envelope. For a control panel that text is the actionable part - "stop the
 * stream first", "the camera is not connected" - so it replaces the generic
 * sentence instead of being appended to it.
 */
function httpErrorMessage(status: number, data: unknown): string {
  const detail = readErrorDetail(data)

  if (detail) {
    return detail
  }

  if (status === 404) {
    return 'Endpoint not available'
  }

  return 'The device returned an error'
}

function readErrorDetail(data: unknown): string | null {
  if (typeof data === 'string') {
    const trimmed = data.trim()

    return trimmed.length > 0 && trimmed.length <= 300 ? trimmed : null
  }

  if (!data || typeof data !== 'object') {
    return null
  }

  const candidate = (data as { detail?: unknown }).detail

  if (typeof candidate === 'string' && candidate.trim().length > 0) {
    return candidate.trim()
  }

  return null
}

export function contractError(error: ZodError): NormalizedError {
  return {
    kind: 'contract',
    message: 'Unexpected response from the device',
    issues: error.issues.map((issue) => issue.path.join('.') || issue.code),
  }
}

export function parseWithSchema<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data)

  if (!result.success) {
    throw contractError(result.error)
  }

  return result.data
}
