import {
  createContext,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import type { TelemetryFrame } from '@/features/telemetry/schemas'
import { parseTelemetryFrame, resolveSensorSocketUrl } from '@/features/telemetry/services'
import { createSensorSocket, type SensorSocketStatus } from '@/lib/sensor-socket'

const PROJECTION_INTERVAL_MS = 200
const HISTORY_LIMIT = 600

export type TelemetryContextValue = {
  status: SensorSocketStatus
  statusDetail: string | null
  deliveryMode: 'live' | 'replay' | null
  bridgeError: string | null
  latestFrame: TelemetryFrame | null
  invalidFrames: number
  historyRef: { current: TelemetryFrame[] }
}

export const TelemetryContext = createContext<TelemetryContextValue | null>(null)

/**
 * Owns the single sensor socket for the whole application and multiplexes it
 * to every subscriber (S-16). The latest frame and the bounded history live
 * in refs; React state only receives a throttled projection so a high-rate
 * stream cannot cause a render storm (S-18).
 */
export function TelemetryProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SensorSocketStatus>('disabled')
  const [statusDetail, setStatusDetail] = useState<string | null>(null)
  const [deliveryMode, setDeliveryMode] = useState<'live' | 'replay' | null>(null)
  const [bridgeError, setBridgeError] = useState<string | null>(null)
  const [latestFrame, setLatestFrame] = useState<TelemetryFrame | null>(null)
  const [invalidFrames, setInvalidFrames] = useState(0)

  const frameRef = useRef<TelemetryFrame | null>(null)
  const historyRef = useRef<TelemetryFrame[]>([])
  const invalidFramesRef = useRef(0)

  useEffect(() => {
    const url = resolveSensorSocketUrl()

    if (!url) {
      setStatus('disabled')
      setStatusDetail('The sensor WebSocket is not configured')
      return
    }

    const socket = createSensorSocket(url, {
      onMessage: (raw) => {
        const result = parseTelemetryFrame(raw)

        if (!result.ok) {
          if (result.reason === 'bridge-error') {
            setBridgeError(result.detail)
            setStatus('blocked')
            setStatusDetail('The edge gateway cannot reach the sensor node')
            return
          }

          invalidFramesRef.current += 1
          return
        }

        setBridgeError(null)
        frameRef.current = result.frame
        setDeliveryMode(result.frame.delivery_mode ?? null)
        historyRef.current.push(result.frame)

        if (historyRef.current.length > HISTORY_LIMIT) {
          historyRef.current.shift()
        }
      },
      onStatus: (nextStatus, detail) => {
        setStatus(nextStatus)
        setStatusDetail(detail)
      },
    })

    socket.start()

    const projection = window.setInterval(() => {
      setLatestFrame(frameRef.current)
      setInvalidFrames(invalidFramesRef.current)
    }, PROJECTION_INTERVAL_MS)

    return () => {
      socket.stop()
      window.clearInterval(projection)
    }
  }, [])

  const value = useMemo<TelemetryContextValue>(
    () => ({ status, statusDetail, deliveryMode, bridgeError, latestFrame, invalidFrames, historyRef }),
    [status, statusDetail, deliveryMode, bridgeError, latestFrame, invalidFrames],
  )

  return <TelemetryContext.Provider value={value}>{children}</TelemetryContext.Provider>
}
