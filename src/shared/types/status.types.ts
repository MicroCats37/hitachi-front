export type ServiceState =
  | 'online'
  | 'degraded'
  | 'offline'
  | 'unknown'
  | 'blocked'
  | 'disabled'
  | 'no-stream'

export type LinkState = ServiceState

export type DataState = 'available' | 'unavailable' | 'pending'
