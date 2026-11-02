export type HistoryMeasurement = 'vibration' | 'imu' | 'gnss' | 'system_latency'

export type ChartPoint = {
  /** Correlation key. A nanosecond string, never a number (S-08). */
  utcNs: string
  value: number
}

export type ChartSeries = {
  metric: HistoryMetric
  points: ChartPoint[]
  /** Nanosecond string of the first and last point of the series. */
  fromNs: string | null
  toNs: string | null
  min: number | null
  max: number | null
  mean: number | null
  last: number | null
}

export type HistoryMetric = {
  id: string
  measurement: HistoryMeasurement
  label: string
  unit: string
  /** The field of the history item that carries the value. */
  field: string
  /** The signal colour of the family. Colour is redundant; the label names it. */
  color: string
  decimals: number
  /** Applied to the raw value; `undefined` keeps it as it is stored. */
  convert?: (value: number) => number
}

export type HistoryWindow = {
  id: string
  label: string
  /** Nanoseconds back from the newest recorded sample. `null` means everything. */
  spanNs: string | null
}
