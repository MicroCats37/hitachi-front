import {
  BridgeErrorSchema,
  TelemetryFrameSchema,
  type TelemetryFrame,
} from '@/features/telemetry/schemas'

export type TelemetryParseResult =
  | { ok: true; frame: TelemetryFrame }
  | { ok: false; reason: 'invalid-json' | 'schema-mismatch' | 'bridge-error'; detail: string | null }

/**
 * Parsing never throws into the render path: an invalid frame is reported so
 * the caller can count it and keep the socket alive.
 *
 * A bridge failure is reported apart from a bad frame, because the NX bridge
 * reports its own errors on the same socket and that is a transport fault, not
 * a malformed sample.
 */
export function parseTelemetryFrame(raw: string): TelemetryParseResult {
  let payload: unknown

  try {
    payload = JSON.parse(raw)
  } catch {
    return { ok: false, reason: 'invalid-json', detail: null }
  }

  const bridgeError = BridgeErrorSchema.safeParse(payload)

  if (bridgeError.success) {
    return {
      ok: false,
      reason: 'bridge-error',
      detail:
        bridgeError.data.message ??
        bridgeError.data.error ??
        'The edge gateway could not reach the sensor node',
    }
  }

  const result = TelemetryFrameSchema.safeParse(payload)

  if (!result.success) {
    return { ok: false, reason: 'schema-mismatch', detail: result.error.issues[0]?.path.join('.') ?? null }
  }

  return { ok: true, frame: result.data }
}
