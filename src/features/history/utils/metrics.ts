import type { HistoryMeasurement, HistoryMetric, HistoryWindow } from '@/features/history/types'

const STANDARD_GRAVITY = 9.80665
const NS_PER_MS = 1_000_000
const NS_PER_MINUTE = 60 * NS_PER_MS * 1000
const NS_PER_HOUR = 60 * NS_PER_MINUTE

/**
 * The vibration window statistics are stored in **g**, the same unit the live
 * ICM window carries. They are normalised to m/s² here so every acceleration
 * in the application speaks the same unit.
 */
function gToMps2(value: number): number {
  return value * STANDARD_GRAVITY
}

function nsToMs(value: number): number {
  return value / NS_PER_MS
}

/**
 * The catalog of selectable charts. One metric per chart: a second axis would
 * invite a false comparison, so the operator picks the metric instead.
 */
export const HISTORY_MEASUREMENTS: readonly {
  id: HistoryMeasurement
  label: string
  description: string
  color: string
}[] = [
  {
    id: 'vibration',
    label: 'Vibration',
    description: 'Vertical acceleration window statistics from the ICM-20948',
    color: '#22d3ee',
  },
  {
    id: 'imu',
    label: 'IMU',
    description: 'Acceleration, angular rate and temperature of the ICM-20948',
    color: '#fbbf24',
  },
  {
    id: 'gnss',
    label: 'GNSS',
    description: 'Position, altitude, speed and fix quality of the receiver',
    color: '#34d399',
  },
  {
    id: 'system_latency',
    label: 'Latency',
    description: 'Delay between the sensor, the edge gateway and the AGX',
    color: '#a78bfa',
  },
]

export const HISTORY_METRICS: readonly HistoryMetric[] = [
  {
    id: 'vibration-accel-z-mean',
    measurement: 'vibration',
    label: 'Mean vertical acceleration',
    unit: 'm/s²',
    field: 'accel_z_mean',
    color: '#22d3ee',
    decimals: 3,
    convert: gToMps2,
  },
  {
    id: 'vibration-accel-z-rms',
    measurement: 'vibration',
    label: 'Vertical acceleration RMS',
    unit: 'm/s²',
    field: 'accel_z_rms',
    color: '#22d3ee',
    decimals: 3,
    convert: gToMps2,
  },
  {
    id: 'vibration-accel-z-peak',
    measurement: 'vibration',
    label: 'Vertical acceleration peak',
    unit: 'm/s²',
    field: 'accel_z_peak',
    color: '#22d3ee',
    decimals: 3,
    convert: gToMps2,
  },
  {
    id: 'vibration-accel-z-peak-to-peak',
    measurement: 'vibration',
    label: 'Vertical acceleration peak-to-peak',
    unit: 'm/s²',
    field: 'accel_z_peak_to_peak',
    color: '#22d3ee',
    decimals: 3,
    convert: gToMps2,
  },

  {
    id: 'imu-accel-x',
    measurement: 'imu',
    label: 'Acceleration X',
    unit: 'm/s²',
    field: 'accel_x',
    color: '#fbbf24',
    decimals: 3,
  },
  {
    id: 'imu-accel-y',
    measurement: 'imu',
    label: 'Acceleration Y',
    unit: 'm/s²',
    field: 'accel_y',
    color: '#fbbf24',
    decimals: 3,
  },
  {
    id: 'imu-accel-z',
    measurement: 'imu',
    label: 'Acceleration Z',
    unit: 'm/s²',
    field: 'accel_z',
    color: '#fbbf24',
    decimals: 3,
  },
  {
    id: 'imu-gyro-x',
    measurement: 'imu',
    label: 'Angular rate X',
    unit: 'rad/s',
    field: 'gyro_x',
    color: '#fbbf24',
    decimals: 4,
  },
  {
    id: 'imu-gyro-y',
    measurement: 'imu',
    label: 'Angular rate Y',
    unit: 'rad/s',
    field: 'gyro_y',
    color: '#fbbf24',
    decimals: 4,
  },
  {
    id: 'imu-gyro-z',
    measurement: 'imu',
    label: 'Angular rate Z',
    unit: 'rad/s',
    field: 'gyro_z',
    color: '#fbbf24',
    decimals: 4,
  },
  {
    id: 'imu-temperature',
    measurement: 'imu',
    label: 'Temperature',
    unit: '°C',
    field: 'temperature_c',
    color: '#fbbf24',
    decimals: 2,
  },

  {
    id: 'gnss-latitude',
    measurement: 'gnss',
    label: 'Latitude',
    unit: '°',
    field: 'lat',
    color: '#34d399',
    decimals: 6,
  },
  {
    id: 'gnss-longitude',
    measurement: 'gnss',
    label: 'Longitude',
    unit: '°',
    field: 'lon',
    color: '#34d399',
    decimals: 6,
  },
  {
    id: 'gnss-altitude',
    measurement: 'gnss',
    label: 'Altitude',
    unit: 'm',
    field: 'alt_m',
    color: '#34d399',
    decimals: 2,
  },
  {
    id: 'gnss-speed',
    measurement: 'gnss',
    label: 'Speed',
    unit: 'm/s',
    field: 'speed_mps',
    color: '#34d399',
    decimals: 3,
  },
  {
    id: 'gnss-heading',
    measurement: 'gnss',
    label: 'Heading',
    unit: '°',
    field: 'heading_deg',
    color: '#34d399',
    decimals: 2,
  },
  {
    id: 'gnss-accuracy',
    measurement: 'gnss',
    label: 'Horizontal accuracy',
    unit: 'm',
    field: 'h_acc_m',
    color: '#34d399',
    decimals: 3,
  },
  {
    id: 'gnss-satellites',
    measurement: 'gnss',
    label: 'Satellites in view',
    unit: 'SV',
    field: 'num_sv',
    color: '#34d399',
    decimals: 0,
  },

  {
    id: 'latency-nx-to-agx',
    measurement: 'system_latency',
    label: 'NX to AGX delay',
    unit: 'ms',
    field: 'nx_to_agx_ns',
    color: '#a78bfa',
    decimals: 2,
    convert: nsToMs,
  },
  {
    id: 'latency-source-to-agx',
    measurement: 'system_latency',
    label: 'Sensor to AGX delay',
    unit: 'ms',
    field: 'source_to_agx_ns',
    color: '#a78bfa',
    decimals: 1,
    convert: nsToMs,
  },
  {
    id: 'latency-source-to-nx',
    measurement: 'system_latency',
    label: 'Sensor to NX delay',
    unit: 'ms',
    field: 'source_to_nx_ns',
    color: '#a78bfa',
    decimals: 1,
    convert: nsToMs,
  },
]

/**
 * The windows are relative to the **newest recorded sample**, not to the wall
 * clock: the recorded series lags behind when the sensor bridge drops, and a
 * wall-clock window would simply come back empty.
 */
export const HISTORY_WINDOWS: readonly HistoryWindow[] = [
  { id: 'all', label: 'All recorded', spanNs: null },
  { id: '2h', label: 'Last 2 hours', spanNs: String(2 * NS_PER_HOUR) },
  { id: '30m', label: 'Last 30 minutes', spanNs: String(30 * NS_PER_MINUTE) },
  { id: '5m', label: 'Last 5 minutes', spanNs: String(5 * NS_PER_MINUTE) },
]

export function metricsFor(measurement: HistoryMeasurement): HistoryMetric[] {
  return HISTORY_METRICS.filter((metric) => metric.measurement === measurement)
}

export function findMetric(metricId: string): HistoryMetric | null {
  return HISTORY_METRICS.find((metric) => metric.id === metricId) ?? null
}

export function measurementOf(metricId: string): HistoryMeasurement | null {
  return findMetric(metricId)?.measurement ?? null
}

export function measurementLabel(measurement: HistoryMeasurement): string {
  return (
    HISTORY_MEASUREMENTS.find((entry) => entry.id === measurement)?.label ?? measurement
  )
}
