import { useState } from 'react'

import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useHistoryRange, useHistorySeries } from '@/features/history/hooks'
import type { HistoryMeasurement } from '@/features/history/types'
import {
  HISTORY_MEASUREMENTS,
  HISTORY_WINDOWS,
  findMetric,
  metricsFor,
} from '@/features/history/utils'
import { formatDateTime, maxUtcNs, subtractNs, utcNsToIso } from '@/shared/utils'

import { HistorySeriesTable } from './HistorySeriesTable'
import { TimeSeriesChart } from './TimeSeriesChart'

const SAMPLE_OPTIONS = [300, 900, 3000]

/**
 * The recorded-series panel.
 *
 * The chart family, the metric and the window are three filters that always
 * apply, and the recorded range is stated because the recording lags behind
 * the wall clock whenever the sensor bridge drops.
 */
export function HistoryPanel() {
  const [measurement, setMeasurement] = useState<HistoryMeasurement>('vibration')
  const [metricId, setMetricId] = useState('vibration-accel-z-rms')
  const [windowId, setWindowId] = useState('2h')
  const [sampleCount, setSampleCount] = useState(900)

  const metrics = metricsFor(measurement)
  const metric = findMetric(metricId) ?? metrics[0]
  const window = HISTORY_WINDOWS.find((entry) => entry.id === windowId) ?? HISTORY_WINDOWS[0]

  const range = useHistoryRange(measurement)
  const oldestNs = range.data?.oldestNs ?? ''
  const newestNs = range.data?.newestNs ?? ''
  const periodNs = range.data?.periodNs ?? null

  // The API keeps the **oldest** samples of the window, so the lower bound is
  // placed as close to the newest record as the sample budget allows. The
  // caption states what the chart actually covers.
  const spanStart = window.spanNs && newestNs ? subtractNs(newestNs, window.spanNs) : oldestNs
  const budgetStart =
    periodNs && newestNs
      ? subtractNs(newestNs, String(BigInt(periodNs) * BigInt(sampleCount)))
      : spanStart
  const fromNs = newestNs ? maxUtcNs(spanStart, budgetStart) : spanStart

  const series = useHistorySeries(metric, fromNs, newestNs, sampleCount)

  const selectMeasurement = (next: HistoryMeasurement) => {
    setMeasurement(next)

    const first = metricsFor(next)[0]

    if (first) {
      setMetricId(first.id)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label>Chart</Label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Chart family">
            {HISTORY_MEASUREMENTS.map((entry) => (
              <button
                aria-pressed={entry.id === measurement}
                className={`min-h-9 rounded-md border px-3 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                  entry.id === measurement
                    ? 'border-transparent bg-primary text-primary-foreground'
                    : 'border-border bg-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
                key={entry.id}
                type="button"
                onClick={() => selectMeasurement(entry.id)}
              >
                {entry.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="history-metric">Metric</Label>
          <Select onValueChange={setMetricId} value={metric.id}>
            <SelectTrigger className="min-w-56" id="history-metric">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {metrics.map((entry) => (
                <SelectItem key={entry.id} value={entry.id}>
                  {entry.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="history-window">Window</Label>
          <Select onValueChange={setWindowId} value={windowId}>
            <SelectTrigger className="min-w-40" id="history-window">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {HISTORY_WINDOWS.map((entry) => (
                <SelectItem key={entry.id} value={entry.id}>
                  {entry.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="history-samples">Samples</Label>
          <Select onValueChange={(value) => setSampleCount(Number(value))} value={String(sampleCount)}>
            <SelectTrigger className="min-w-28" id="history-samples">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SAMPLE_OPTIONS.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {range.isPending
          ? 'Locating the recorded range…'
          : range.isError
            ? range.error.message
            : oldestNs && newestNs
              ? `The recording holds ${stamp(oldestNs)} to ${stamp(newestNs)} Lima time, and its newest sample is ${relativeAge(newestNs)}.`
              : 'No recorded samples for this measurement.'}
      </p>

      <TimeSeriesChart
        errorMessage={series.isError ? series.error.message : null}
        isLoading={series.isPending || range.isPending}
        series={
          series.data ?? {
            metric,
            points: [],
            fromNs: null,
            toNs: null,
            min: null,
            max: null,
            mean: null,
            last: null,
          }
        }
      />

      {series.data ? <HistorySeriesTable series={series.data} /> : null}
    </div>
  )
}

function stamp(utcNs: string): string {
  const iso = utcNsToIso(utcNs)

  return formatDateTime(iso, iso)
}

function relativeAge(utcNs: string): string {
  try {
    // `Date.now()` is milliseconds and a millisecond is 1e6 ns; the result is
    // then turned into seconds with 1e9 ns per second.
    const ageSeconds = Math.round(
      Number(BigInt(Date.now()) * 1_000_000n - BigInt(utcNs)) / 1_000_000_000,
    )
    const minutes = Math.round(ageSeconds / 60)

    if (minutes < 1) {
      return `${ageSeconds} s old`
    }

    if (minutes < 60) {
      return `${minutes} min old`
    }

    if (minutes < 60 * 24) {
      return `${Math.round(minutes / 60)} h old`
    }

    return `${Math.round(minutes / 60 / 24)} days old`
  } catch {
    return 'of unknown age'
  }
}
