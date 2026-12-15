import {
  CALIBRATION_SCHEMA_VERSION,
  DEFAULT_AXIS_SPAN_MM,
  PantographCalibrationSchema,
  type NormalizedPointValue,
  type PantographCalibration,
} from '@/features/pantograph/schemas'

/**
 * The draft side of the calibration contract.
 *
 * The browser keeps the draft in `localStorage` and hands the worker a
 * JSON file. There is no persistence API on purpose: the calibration is
 * configuration, it belongs to the operator and travels as a file that can
 * be reviewed in a diff.
 */

const STORAGE_PREFIX = 'pantograph.calibration.v1'

/** Tolerance for the edges: the editor rounds to the pixel. */
const EPSILON = 1e-6

export type CalibrationParseResult =
  | { ok: true; calibration: PantographCalibration }
  | { ok: false; error: string }

export function calibrationStorageKey(cameraId: string): string {
  return `${STORAGE_PREFIX}.${cameraId}`
}

export function clampNormalized(value: number): number {
  return Math.min(1, Math.max(0, value))
}

/**
 * The calibration the editor starts from: the whole frame as the search
 * area and a horizontal axis through the middle.
 */
export function defaultCalibration(cameraId: string): PantographCalibration {
  return {
    schema_version: CALIBRATION_SCHEMA_VERSION,
    camera_id: cameraId,
    roi: { x: 0.1, y: 0.1, width: 0.8, height: 0.8 },
    work_axis: {
      start: { x: 0.1, y: 0.5 },
      end: { x: 0.9, y: 0.5 },
      span_mm: DEFAULT_AXIS_SPAN_MM,
    },
  }
}

/**
 * The checks the schema cannot express: the search area has to stay
 * inside the frame and the axis needs two different points.
 */
export function calibrationProblems(
  calibration: PantographCalibration,
): string[] {
  const problems: string[] = []
  const { roi, work_axis } = calibration

  if (roi.x + roi.width > 1 + EPSILON || roi.y + roi.height > 1 + EPSILON) {
    problems.push('The search area leaves the frame.')
  }

  const axisLength = Math.hypot(
    work_axis.end.x - work_axis.start.x,
    work_axis.end.y - work_axis.start.y,
  )

  if (axisLength <= EPSILON) {
    problems.push('The work axis needs two different points.')
  }

  return problems
}

export function serializeCalibration(calibration: PantographCalibration): string {
  return `${JSON.stringify(calibration, null, 2)}\n`
}

export function parseCalibration(text: string): CalibrationParseResult {
  let payload: unknown

  try {
    payload = JSON.parse(text)
  } catch {
    return { ok: false, error: 'The file is not valid JSON.' }
  }

  const result = PantographCalibrationSchema.safeParse(payload)

  if (!result.success) {
    const issue = result.error.issues[0]
    const path = issue?.path.join('.') ?? ''

    return {
      ok: false,
      error: path ? `${path}: ${issue?.message}` : (issue?.message ?? 'Invalid calibration.'),
    }
  }

  const problems = calibrationProblems(result.data)
  if (problems.length > 0) {
    return { ok: false, error: problems[0] }
  }

  return { ok: true, calibration: result.data }
}

/**
 * The draft of one camera, read from `localStorage`.
 *
 * A draft that does not satisfy the contract is ignored: the editor falls
 * back to the default instead of showing a broken calibration.
 */
export function readCalibrationDraft(
  cameraId: string,
): PantographCalibration | null {
  try {
    const raw = window.localStorage.getItem(calibrationStorageKey(cameraId))
    if (!raw) {
      return null
    }

    const parsed = parseCalibration(raw)
    return parsed.ok ? parsed.calibration : null
  } catch {
    return null
  }
}

export function writeCalibrationDraft(
  cameraId: string,
  calibration: PantographCalibration,
): void {
  try {
    window.localStorage.setItem(
      calibrationStorageKey(cameraId),
      JSON.stringify(calibration),
    )
  } catch {
    // A browser that refuses to store is still a usable editor.
  }
}

export function clearCalibrationDraft(cameraId: string): void {
  try {
    window.localStorage.removeItem(calibrationStorageKey(cameraId))
  } catch {
    // Nothing to clean up.
  }
}

/** Hands the calibration to the operator as a file to place on the AGX. */
export function downloadCalibration(calibration: PantographCalibration): void {
  const blob = new Blob([serializeCalibration(calibration)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = `pantograph-calibration-${calibration.camera_id}.json`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export type AxisProjection = {
  /** 0 at the start of the axis, 1 at its end. It can leave [0, 1]. */
  parameter: number
  /** Signed distance to the axis, in normalized units. */
  signedDistance: number
  projected: NormalizedPointValue
}

/**
 * The same projection the worker does, so the editor can show what the
 * numbers will mean before the file reaches the AGX.
 */
export function projectOntoAxis(
  calibration: PantographCalibration,
  point: NormalizedPointValue,
): AxisProjection {
  const { start, end } = calibration.work_axis
  const dx = end.x - start.x
  const dy = end.y - start.y
  const length = Math.hypot(dx, dy)

  if (length <= EPSILON) {
    return { parameter: 0, signedDistance: 0, projected: { ...start } }
  }

  const ux = dx / length
  const uy = dy / length
  const vx = point.x - start.x
  const vy = point.y - start.y
  const distance = vx * ux + vy * uy

  return {
    parameter: distance / length,
    signedDistance: ux * vy - uy * vx,
    projected: {
      x: start.x + distance * ux,
      y: start.y + distance * uy,
    },
  }
}

export function axisMidpoint(calibration: PantographCalibration): NormalizedPointValue {
  const { start, end } = calibration.work_axis

  return {
    x: (start.x + end.x) / 2,
    y: (start.y + end.y) / 2,
  }
}

/** The length of the axis in millimetres, from its position along the axis. */
export function axisSpanMm(calibration: PantographCalibration): number {
  return calibration.work_axis.span_mm
}

/** `120.0 mm` - the unit the operator reads on the panel. */
export function formatMillimetres(value: number): string {
  return `${value.toFixed(1)} mm`
}

/** `0.250` - normalized coordinates are shown with three decimals. */
export function formatNormalized(value: number): string {
  return value.toFixed(3)
}
