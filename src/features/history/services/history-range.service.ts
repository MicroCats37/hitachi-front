import { fetchHistory } from '@/lib/history-client'
import { midpointNs, subtractNs } from '@/shared/utils'

import type { HistoryMeasurement } from '@/features/history/types'

/**
 * The recorded series does **not** start at the wall clock: the AGX writes to
 * InfluxDB as the samples arrive, and the sensor bridge drops for minutes at a
 * time. The newest record can therefore be hours old.
 *
 * The API answers ascending and `limit` keeps the **oldest** samples of the
 * window, so the newest record has to be found with a search over the lower
 * bound. The search resolves a minute, which is the resolution the window
 * selector works at.
 */
const RESOLUTION_NS = 60_000_000_000n
const CACHE_TTL_MS = 10 * 60_000

export type HistoryRange = {
  oldestNs: string | null
  newestNs: string | null
  /** Nanoseconds between two consecutive samples. */
  periodNs: number | null
}

function readCache(measurement: HistoryMeasurement): HistoryRange | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const raw = window.localStorage.getItem(`hitachi.history.range.${measurement}`)

    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw) as { at: number; range: HistoryRange }

    if (Date.now() - parsed.at > CACHE_TTL_MS) {
      return null
    }

    return parsed.range
  } catch {
    return null
  }
}

function writeCache(measurement: HistoryMeasurement, range: HistoryRange) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(
      `hitachi.history.range.${measurement}`,
      JSON.stringify({ at: Date.now(), range }),
    )
  } catch {
    // A full or blocked storage is not a reason to fail the page.
  }
}

/** The oldest sample of a measurement: the lower bound starts before the data. */
export async function findOldestSampleNs(
  measurement: HistoryMeasurement,
): Promise<string | null> {
  const response = await fetchHistory(measurement, { fromNs: '0', limit: 1 })
  const first = response.items?.[0]

  return first?.source_utc_ns ?? null
}

/**
 * The newest sample of a measurement. Binary search over the lower bound:
 * a probe answers "is there anything at or after T?" with a single sample.
 */
export async function findNewestSampleNs(
  measurement: HistoryMeasurement,
  oldestNs: string,
): Promise<string | null> {
  const nowNs = (BigInt(Date.now()) * 1_000_000n).toString()

  let low = oldestNs
  let high = nowNs

  for (let step = 0; step < 40; step += 1) {
    const mid = midpointNs(low, high)

    if (mid === low || mid === high) {
      break
    }

    const response = await fetchHistory(measurement, { fromNs: mid, limit: 1 })
    const found = response.items?.[0]

    if (found) {
      low = mid
    } else {
      high = mid
    }

    if (BigInt(high) - BigInt(low) <= RESOLUTION_NS) {
      break
    }
  }

  // The bound that still answers is the newest sample.
  const response = await fetchHistory(measurement, { fromNs: low, limit: 1 })
  const found = response.items?.[0]

  return found?.source_utc_ns ?? null
}

/**
 * The distance between two consecutive samples. It tells how many samples fit
 * in a window, so the window can be turned into a lower bound that starts
 * close to the newest record instead of at the beginning of the window.
 */
export async function measurePeriodNs(
  measurement: HistoryMeasurement,
  newestNs: string,
): Promise<number | null> {
  const response = await fetchHistory(measurement, {
    fromNs: subtractNs(newestNs, String(60_000_000_000)),
    limit: 4,
  })

  const items = response.items ?? []

  if (items.length < 2) {
    return null
  }

  const deltas: number[] = []

  for (let index = 1; index < items.length; index += 1) {
    const delta = Number(BigInt(items[index].source_utc_ns) - BigInt(items[index - 1].source_utc_ns))

    if (delta > 0) {
      deltas.push(delta)
    }
  }

  if (deltas.length === 0) {
    return null
  }

  deltas.sort((a, b) => a - b)

  return deltas[Math.floor(deltas.length / 2)]
}

export async function findHistoryRange(
  measurement: HistoryMeasurement,
): Promise<HistoryRange> {
  const cached = readCache(measurement)

  if (cached?.newestNs && cached.oldestNs) {
    return cached
  }

  const oldestNs = await findOldestSampleNs(measurement)

  if (!oldestNs) {
    return { oldestNs: null, newestNs: null, periodNs: null }
  }

  const newestNs = await findNewestSampleNs(measurement, oldestNs)
  const periodNs = newestNs ? await measurePeriodNs(measurement, newestNs) : null

  const range: HistoryRange = { oldestNs, newestNs, periodNs }
  writeCache(measurement, range)

  return range
}
