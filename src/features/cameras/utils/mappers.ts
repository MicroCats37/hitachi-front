import type { ServiceState } from '@/shared/types'

import type { CameraPlaybackState } from '../types'

export function toServiceState(state: CameraPlaybackState): ServiceState {
  switch (state) {
    case 'live':
      return 'online'
    case 'no-stream':
      return 'no-stream'
    case 'error':
      return 'offline'
    case 'connecting':
    case 'idle':
      return 'unknown'
  }
}

export function toStateLabel(state: CameraPlaybackState): string {
  switch (state) {
    case 'live':
      return 'LIVE'
    case 'no-stream':
      return 'NO STREAM'
    case 'error':
      return 'ERROR'
    case 'connecting':
      return 'CONNECTING'
    case 'idle':
      return 'IDLE'
  }
}
