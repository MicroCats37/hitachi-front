import type { TimelineSample } from '@/features/timeline/domain/types'

import { gapSeconds } from './timeline'

export type TimelineGap = {
  fromNs: string
  toNs: string
  seconds: number
}

/**
 * Continuity detection. A gap longer than the threshold is never interpolated:
 * the UI shows "Sin dato" and the train is not placed on it (M-09).
 */
export function findGaps(
  samples: TimelineSample[],
  maxGapSeconds: number,
): TimelineGap[] {
  const gaps: TimelineGap[] = []

  for (let index = 1; index < samples.length; index += 1) {
    const lower = samples[index - 1]
    const upper = samples[index]
    const seconds = gapSeconds(lower, upper)

    if (seconds > maxGapSeconds) {
      gaps.push({ fromNs: lower.utcNs, toNs: upper.utcNs, seconds })
    }
  }

  return gaps
}

export function totalGapSeconds(gaps: TimelineGap[]): number {
  return gaps.reduce((total, gap) => total + gap.seconds, 0)
}
