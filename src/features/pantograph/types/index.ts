/**
 * The states the worker of the pantograph can be in.
 *
 * `unvalidated` is the important one: the angle comes from a heuristic
 * detector that has not been validated against a real camera, so the UI
 * shows the number but never as a measurement.
 */
export type PantographSourceState =
  | 'stopped'
  | 'connecting'
  | 'streaming'
  | 'reconnecting'
  | 'error'

export type PantographAngleState = 'unavailable' | 'unvalidated' | 'ok'
