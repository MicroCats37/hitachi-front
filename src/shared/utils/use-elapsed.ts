import { useEffect, useState } from 'react'

/**
 * Counts the seconds an operation has been running, so the operator sees that
 * the console is waiting and not stuck.
 *
 * The AGX stalls for a few seconds when the cameras are busy, and the GoPro
 * media API answers in 15-40 s, so a bare spinner would hide the wait.
 */
export function useElapsed(active: boolean): number {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!active) {
      return
    }

    const startedAt = Date.now()
    const timer = window.setInterval(
      () => setSeconds(Math.round((Date.now() - startedAt) / 1000)),
      1000,
    )

    return () => window.clearInterval(timer)
  }, [active])

  return active ? seconds : 0
}
