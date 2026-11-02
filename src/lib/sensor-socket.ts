export type SensorSocketStatus =
  | 'disabled'
  | 'connecting'
  | 'open'
  | 'blocked'
  | 'offline'
  | 'closed'

export type SensorSocketEvents = {
  onMessage: (raw: string) => void
  onStatus: (status: SensorSocketStatus, detail: string | null) => void
}

export type SensorSocket = {
  start: () => void
  stop: () => void
}

const BACKOFF_BASE_MS = 1_000
const BACKOFF_FACTOR = 2
const BACKOFF_CAP_MS = 30_000
const JITTER_RATIO = 0.2
const BLOCKED_RETRY_MS = 5 * 60_000
const STABLE_CONNECTION_MS = 30_000

/**
 * WebSocket transport only: connect, back off, classify a refused handshake
 * and tear down. It emits typed events and knows nothing about telemetry
 * frames, sensors or UI.
 */
export function createSensorSocket(url: string, events: SensorSocketEvents): SensorSocket {
  let socket: WebSocket | null = null
  let retryTimer: number | undefined
  let attempt = 0
  let stopped = false
  let openedAt: number | null = null
  let hasOpened = false

  const computeDelay = () => {
    const base = Math.min(BACKOFF_CAP_MS, BACKOFF_BASE_MS * BACKOFF_FACTOR ** attempt)
    const jitter = base * JITTER_RATIO * (Math.random() * 2 - 1)

    return Math.max(0, Math.round(base + jitter))
  }

  const scheduleRetry = (delay: number) => {
    if (stopped) {
      return
    }

    retryTimer = window.setTimeout(connect, delay)
  }

  const connect = () => {
    if (stopped) {
      return
    }

    events.onStatus('connecting', null)

    try {
      socket = new WebSocket(url)
    } catch {
      events.onStatus('blocked', 'The sensor endpoint could not be reached')
      scheduleRetry(BLOCKED_RETRY_MS)
      return
    }

    socket.onopen = () => {
      hasOpened = true
      openedAt = Date.now()
      events.onStatus('open', null)
    }

    socket.onmessage = (event) => {
      if (typeof event.data === 'string') {
        events.onMessage(event.data)
      }
    }

    socket.onerror = () => {
      // The browser does not expose the handshake status, so the reason is
      // taken from the API contract rather than from the socket error.
    }

    socket.onclose = () => {
      if (stopped) {
        events.onStatus('closed', null)
        return
      }

      const wasStable = openedAt !== null && Date.now() - openedAt > STABLE_CONNECTION_MS
      attempt = wasStable || !hasOpened ? 0 : attempt + 1

      if (hasOpened) {
        events.onStatus('offline', 'The sensor stream was interrupted')
        scheduleRetry(computeDelay())
        return
      }

      events.onStatus('blocked', 'The sensor endpoint refused the connection')
      scheduleRetry(BLOCKED_RETRY_MS)
    }
  }

  return {
    start: () => {
      stopped = false
      connect()
    },
    stop: () => {
      stopped = true

      if (retryTimer) {
        window.clearTimeout(retryTimer)
      }

      socket?.close()
      socket = null
    },
  }
}
