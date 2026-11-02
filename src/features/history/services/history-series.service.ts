import {
  GnssItemSchema,
  ImuItemSchema,
  LatencyItemSchema,
  VibrationItemSchema,
} from '@/features/history/schemas'
import type { ChartPoint, ChartSeries, HistoryMetric } from '@/features/history/types'
import { fetchHistory } from '@/lib/history-client'

export type HistorySeriesQuery = {
  fromNs?: string
  toNs?: string
  limit?: number
}

const ITEM_SCHEMAS = {
  vibration: VibrationItemSchema,
  imu: ImuItemSchema,
  gnss: GnssItemSchema,
  system_latency: LatencyItemSchema,
} as const

/**
 * Reads a recorded series and projects it into the points a chart draws.
 *
 * The value of a missing field is *no data*, not a zero, so a sample without
 * the metric is dropped instead of drawing a false zero (A-00).
 */
export async function fetchHistorySeries(
  metric: HistoryMetric,
  query: HistorySeriesQuery = {},
): Promise<ChartSeries> {
  const response = await fetchHistory(metric.measurement, {
    limit: query.limit ?? 500,
    fromNs: query.fromNs,
    toNs: query.toNs,
  })

  const schema = ITEM_SCHEMAS[metric.measurement]
  const points: ChartPoint[] = []

  for (const item of response.items ?? []) {
    const parsed = schema.safeParse(item)

    if (!parsed.success) {
      continue
    }

    const fields = parsed.data.fields as Record<string, unknown>
    const raw = fields[metric.field]

    if (typeof raw !== 'number' || !Number.isFinite(raw)) {
      continue
    }

    points.push({
      utcNs: parsed.data.source_utc_ns,
      value: metric.convert ? metric.convert(raw) : raw,
    })
  }

  return summarise(metric, points)
}

function summarise(metric: HistoryMetric, points: ChartPoint[]): ChartSeries {
  if (points.length === 0) {
    return {
      metric,
      points,
      fromNs: null,
      toNs: null,
      min: null,
      max: null,
      mean: null,
      last: null,
    }
  }

  let min = points[0].value
  let max = points[0].value
  let total = 0

  for (const point of points) {
    if (point.value < min) {
      min = point.value
    }

    if (point.value > max) {
      max = point.value
    }

    total += point.value
  }

  return {
    metric,
    points,
    fromNs: points[0].utcNs,
    toNs: points[points.length - 1].utcNs,
    min,
    max,
    mean: total / points.length,
    last: points[points.length - 1].value,
  }
}
