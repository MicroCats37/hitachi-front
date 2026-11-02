import { useId } from 'react'

import type { ChartSeries } from '@/features/history/types'
import { utcNsToIso } from '@/shared/utils'

const VIEW_WIDTH = 760
const VIEW_HEIGHT = 260
const PADDING = { top: 18, right: 96, bottom: 30, left: 62 }

type TimeSeriesChartProps = {
  series: ChartSeries
  isLoading: boolean
  errorMessage: string | null
}

/**
 * A time series of a single metric.
 *
 * The rules the visualisation follows: one metric per chart (a second axis
 * would invite a false comparison), the real time on the horizontal axis, the
 * line labelled directly at its end, a textual summary for the screen reader
 * and a gap that is never bridged by a straight line.
 */
export function TimeSeriesChart({ series, isLoading, errorMessage }: TimeSeriesChartProps) {
  const gradientId = useId()

  if (isLoading) {
    return (
      <div className="grid h-[260px] place-items-center rounded-md border border-dashed border-border">
        <p className="text-sm text-muted-foreground">Reading the recorded series…</p>
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="grid h-[260px] place-items-center rounded-md border border-dashed border-border">
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      </div>
    )
  }

  const points = series.points

  if (points.length < 2) {
    return (
      <div className="grid h-[260px] place-items-center rounded-md border border-dashed border-border">
        <p className="text-sm text-muted-foreground">
          The recorded series does not hold enough samples to draw.
        </p>
      </div>
    )
  }

  const values = points.map((point) => point.value)
  const rawMin = Math.min(...values)
  const rawMax = Math.max(...values)
  const rawSpan = rawMax - rawMin
  const pad = rawSpan > 0 ? rawSpan * 0.12 : Math.max(Math.abs(rawMax) * 0.05, 0.001)
  const min = rawMin - pad
  const max = rawMax + pad
  const span = max - min || 1

  const plotWidth = VIEW_WIDTH - PADDING.left - PADDING.right
  const plotHeight = VIEW_HEIGHT - PADDING.top - PADDING.bottom

  const firstNs = BigInt(points[0].utcNs)
  const lastNs = BigInt(points[points.length - 1].utcNs)
  const timeSpan = lastNs - firstNs

  const xFor = (index: number) =>
    timeSpan > 0n
      ? PADDING.left + (Number(BigInt(points[index].utcNs) - firstNs) / Number(timeSpan)) * plotWidth
      : PADDING.left

  const yFor = (value: number) =>
    PADDING.top + plotHeight - ((value - min) / span) * plotHeight

  // A gap in the recording is never bridged: the line breaks and the gap is
  // stated in the summary.
  const deltas = points.slice(1).map((point, index) => {
    const delta = BigInt(point.utcNs) - BigInt(points[index].utcNs)

    return Number(delta)
  })
  const medianDelta = median(deltas)
  const gapThreshold = medianDelta > 0 ? medianDelta * 8 : Number.MAX_SAFE_INTEGER

  const segments: string[] = []
  let current: string[] = []

  points.forEach((point, index) => {
    if (index > 0 && deltas[index - 1] > gapThreshold) {
      segments.push(current.join(' '))
      current = []
    }

    current.push(`${xFor(index).toFixed(2)},${yFor(point.value).toFixed(2)}`)
  })

  segments.push(current.join(' '))

  const last = points[points.length - 1]
  const lastX = xFor(points.length - 1)
  const lastY = yFor(last.value)

  const tickCount = 4
  const timeTicks = Array.from({ length: tickCount + 1 }, (_, index) => {
    const ratio = index / tickCount
    const x = PADDING.left + ratio * plotWidth
    const ns = firstNs + (timeSpan * BigInt(Math.round(ratio * 1000))) / 1000n

    return { x, label: formatClock(ns.toString()) }
  })

  const gapCount = deltas.filter((delta) => delta > gapThreshold).length
  const summary = `${series.metric.label} over ${points.length} recorded samples. Minimum ${series.min?.toFixed(series.metric.decimals)} ${series.metric.unit}, maximum ${series.max?.toFixed(series.metric.decimals)} ${series.metric.unit}, mean ${series.mean?.toFixed(series.metric.decimals)} ${series.metric.unit}, latest ${series.last?.toFixed(series.metric.decimals)} ${series.metric.unit}. From ${formatStamp(series.fromNs)} to ${formatStamp(series.toNs)}.${gapCount > 0 ? ` ${gapCount} recording gaps are drawn as breaks.` : ''}`

  return (
    <figure className="m-0">
      <svg
        aria-label={summary}
        className="h-[260px] w-full"
        role="img"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={series.metric.color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={series.metric.color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((ratio) => {
          const y = PADDING.top + plotHeight * ratio
          const value = max - span * ratio

          return (
            <g key={ratio}>
              <line
                stroke="#1e293b"
                strokeWidth={1}
                x1={PADDING.left}
                x2={PADDING.left + plotWidth}
                y1={y}
                y2={y}
              />
              <text fill="#64748b" fontSize={11} textAnchor="end" x={PADDING.left - 8} y={y + 4}>
                {value.toFixed(series.metric.decimals)}
              </text>
            </g>
          )
        })}

        <polyline
          fill="none"
          points={segments[0] ?? ''}
          stroke={series.metric.color}
          strokeLinejoin="round"
          strokeWidth={2}
        />

        {segments.slice(1).map((segment, index) => (
          <polyline
            fill="none"
            key={index}
            points={segment}
            stroke={series.metric.color}
            strokeLinejoin="round"
            strokeWidth={2}
          />
        ))}

        {timeTicks.map((tick) => (
          <text
            fill="#64748b"
            fontSize={11}
            key={tick.x}
            textAnchor="middle"
            x={tick.x}
            y={VIEW_HEIGHT - 10}
          >
            {tick.label}
          </text>
        ))}

        <circle cx={lastX} cy={lastY} fill={series.metric.color} r={4} />
        <text
          fill={series.metric.color}
          fontSize={12}
          fontWeight={600}
          textAnchor="start"
          x={lastX + 10}
          y={lastY + 4}
        >
          {series.last?.toFixed(series.metric.decimals)} {series.metric.unit}
        </text>
      </svg>

      <figcaption className="mt-2 text-xs text-muted-foreground">{summary}</figcaption>
    </figure>
  )
}

function median(values: number[]): number {
  if (values.length === 0) {
    return 0
  }

  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2
  }

  return sorted[middle]
}

function formatClock(utcNs: string): string {
  const iso = utcNsToIso(utcNs)

  return iso.includes('T') ? iso.slice(11, 19) : iso
}

function formatStamp(utcNs: string | null): string {
  if (!utcNs) {
    return '-'
  }

  const iso = utcNsToIso(utcNs)

  return iso.includes('T') ? iso.slice(0, 19).replace('T', ' ') : iso
}
