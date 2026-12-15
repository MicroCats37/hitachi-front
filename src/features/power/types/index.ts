/**
 * The machines the AGX can power down.
 *
 * The AGX accepts all three; the NX accepts only `raspberry` and `nx`. The
 * console talks to the AGX, so it offers the three.
 */
export type PowerTarget = 'agx' | 'nx' | 'raspberry'

export type PowerTargetDescriptor = {
  id: PowerTarget
  label: string
  description: string
}

export const POWER_TARGETS: readonly PowerTargetDescriptor[] = [
  {
    id: 'agx',
    label: 'AGX',
    description: 'The Jetson AGX that serves this console. The console stops answering.',
  },
  {
    id: 'nx',
    label: 'NX',
    description: 'The edge gateway. The cameras and the sensor node lose their host.',
  },
  {
    id: 'raspberry',
    label: 'Raspberry',
    description: 'The sensor node. The telemetry stops until it is powered on again.',
  },
]

/**
 * The word the backend expects in the body. Typing it is the operator's
 * confirmation, and the device checks it again.
 */
export const POWER_CONFIRM_TOKEN = 'SHUTDOWN'

export type PowerShutdownRequest = {
  target: PowerTarget
  reason: string
  /** Program the Raspberry even when its health preflight fails. */
  force: boolean
}
