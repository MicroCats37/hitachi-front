import { useCallback, useRef, useState } from 'react'

import { clampNormalized } from '@/features/pantograph/lib'
import type {
  NormalizedPointValue,
  NormalizedRectValue,
  PantographCalibration,
} from '@/features/pantograph/schemas'

type Corner = 'nw' | 'ne' | 'se' | 'sw'

type DragTarget =
  | { kind: 'roi' }
  | { kind: 'corner'; corner: Corner }
  | { kind: 'axis-start' }
  | { kind: 'axis-end' }

type DragSession = {
  target: DragTarget
  /** Where the pointer was when the drag started. */
  origin: NormalizedPointValue
}

type CalibrationEditorProps = {
  calibration: PantographCalibration
  frameWidth: number
  frameHeight: number
  onChange: (calibration: PantographCalibration) => void
}

/** The smallest search area the operator can draw, in normalized units. */
const MIN_SIZE = 0.02

/** Arrow keys move a handle by 0.5% of the frame; Shift multiplies it by 4. */
const KEYBOARD_STEP = 0.005
const KEYBOARD_STEP_FAST = 0.02

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function moveRoi(
  roi: NormalizedRectValue,
  deltaX: number,
  deltaY: number,
): NormalizedRectValue {
  const width = Math.min(roi.width, 1)
  const height = Math.min(roi.height, 1)

  return {
    x: Math.min(Math.max(roi.x + deltaX, 0), 1 - width),
    y: Math.min(Math.max(roi.y + deltaY, 0), 1 - height),
    width,
    height,
  }
}

function resizeRoi(
  roi: NormalizedRectValue,
  corner: Corner,
  point: NormalizedPointValue,
): NormalizedRectValue {
  const anchors: Record<Corner, NormalizedPointValue> = {
    nw: { x: roi.x + roi.width, y: roi.y + roi.height },
    ne: { x: roi.x, y: roi.y + roi.height },
    se: { x: roi.x, y: roi.y },
    sw: { x: roi.x + roi.width, y: roi.y },
  }

  const anchor = anchors[corner]
  const left = clamp01(Math.min(anchor.x, point.x))
  const top = clamp01(Math.min(anchor.y, point.y))
  const right = clamp01(Math.max(anchor.x, point.x))
  const bottom = clamp01(Math.max(anchor.y, point.y))

  return {
    x: left,
    y: top,
    width: Math.max(MIN_SIZE, Math.min(right - left, 1 - left)),
    height: Math.max(MIN_SIZE, Math.min(bottom - top, 1 - top)),
  }
}

/**
 * The calibration overlay of the processed preview.
 *
 * It draws the search area and the work axis over the real image, so the
 * operator calibrates against what the worker sees and not against a
 * schematic. The numbers live in the panel, not in the drawing: text inside
 * the SVG would be stretched with the frame.
 */
export function CalibrationEditor({
  calibration,
  frameWidth,
  frameHeight,
  onChange,
}: CalibrationEditorProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const dragRef = useRef<DragSession | null>(null)
  const [drag, setDrag] = useState<DragTarget | null>(null)

  const unit = frameWidth / 100
  const handleRadius = unit * 1.4
  const hitRadius = unit * 3

  const toNormalized = useCallback(
    (event: { clientX: number; clientY: number }): NormalizedPointValue => {
      const rect = svgRef.current?.getBoundingClientRect()
      const width = rect?.width ?? frameWidth
      const height = rect?.height ?? frameHeight

      return {
        x: clampNormalized((event.clientX - (rect?.left ?? 0)) / (width || 1)),
        y: clampNormalized((event.clientY - (rect?.top ?? 0)) / (height || 1)),
      }
    },
    [frameHeight, frameWidth],
  )

  const applyDrag = useCallback(
    (session: DragSession, point: NormalizedPointValue) => {
      const { target } = session

      if (target.kind === 'roi') {
        onChange({
          ...calibration,
          roi: moveRoi(
            calibration.roi,
            point.x - session.origin.x,
            point.y - session.origin.y,
          ),
        })
        return
      }

      if (target.kind === 'corner') {
        onChange({
          ...calibration,
          roi: resizeRoi(calibration.roi, target.corner, point),
        })
        return
      }

      if (target.kind === 'axis-start') {
        onChange({
          ...calibration,
          work_axis: { ...calibration.work_axis, start: point },
        })
        return
      }

      onChange({
        ...calibration,
        work_axis: { ...calibration.work_axis, end: point },
      })
    },
    [calibration, onChange],
  )

  const startDrag = useCallback(
    (event: React.PointerEvent<SVGElement>, target: DragTarget) => {
      event.stopPropagation()
      event.preventDefault()

      const origin = toNormalized(event)
      dragRef.current = { target, origin }
      setDrag(target)
      svgRef.current?.setPointerCapture(event.pointerId)
    },
    [toNormalized],
  )

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      const session = dragRef.current
      if (!session) {
        return
      }

      applyDrag(session, toNormalized(event))
    },
    [applyDrag, toNormalized],
  )

  const endDrag = useCallback((event: React.PointerEvent<SVGSVGElement>) => {
    dragRef.current = null
    setDrag(null)

    try {
      svgRef.current?.releasePointerCapture?.(event.pointerId)
    } catch {
      // The pointer was already released.
    }
  }, [])

  const nudge = useCallback(
    (target: DragTarget, deltaX: number, deltaY: number) => {
      const session: DragSession = { target, origin: { x: 0, y: 0 } }

      if (target.kind === 'roi') {
        onChange({
          ...calibration,
          roi: moveRoi(calibration.roi, deltaX, deltaY),
        })
        return
      }

      if (target.kind === 'corner') {
        const corners: Record<Corner, NormalizedPointValue> = {
          nw: { x: calibration.roi.x, y: calibration.roi.y },
          ne: { x: calibration.roi.x + calibration.roi.width, y: calibration.roi.y },
          se: {
            x: calibration.roi.x + calibration.roi.width,
            y: calibration.roi.y + calibration.roi.height,
          },
          sw: { x: calibration.roi.x, y: calibration.roi.y + calibration.roi.height },
        }

        const current = corners[target.corner]
        applyDrag(session, {
          x: clampNormalized(current.x + deltaX),
          y: clampNormalized(current.y + deltaY),
        })
        return
      }

      if (target.kind === 'axis-start') {
        onChange({
          ...calibration,
          work_axis: {
            ...calibration.work_axis,
            start: {
              x: clampNormalized(calibration.work_axis.start.x + deltaX),
              y: clampNormalized(calibration.work_axis.start.y + deltaY),
            },
          },
        })
        return
      }

      onChange({
        ...calibration,
        work_axis: {
          ...calibration.work_axis,
          end: {
            x: clampNormalized(calibration.work_axis.end.x + deltaX),
            y: clampNormalized(calibration.work_axis.end.y + deltaY),
          },
        },
      })
    },
    [applyDrag, calibration, onChange],
  )

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<SVGGElement>, target: DragTarget) => {
      const step = event.shiftKey ? KEYBOARD_STEP_FAST : KEYBOARD_STEP
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      }

      const move = moves[event.key]
      if (!move) {
        return
      }

      event.preventDefault()
      nudge(target, move[0], move[1])
    },
    [nudge],
  )

  const roi = calibration.roi
  const axis = calibration.work_axis

  const roiBox = {
    x: roi.x * frameWidth,
    y: roi.y * frameHeight,
    width: roi.width * frameWidth,
    height: roi.height * frameHeight,
  }

  const start = { x: axis.start.x * frameWidth, y: axis.start.y * frameHeight }
  const end = { x: axis.end.x * frameWidth, y: axis.end.y * frameHeight }
  const middle = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }

  const corners: { corner: Corner; x: number; y: number; label: string }[] = [
    { corner: 'nw', x: roiBox.x, y: roiBox.y, label: 'Top left of the search area' },
    { corner: 'ne', x: roiBox.x + roiBox.width, y: roiBox.y, label: 'Top right of the search area' },
    { corner: 'se', x: roiBox.x + roiBox.width, y: roiBox.y + roiBox.height, label: 'Bottom right of the search area' },
    { corner: 'sw', x: roiBox.x, y: roiBox.y + roiBox.height, label: 'Bottom left of the search area' },
  ]

  return (
    <svg
      ref={svgRef}
      aria-label="Calibration overlay: search area and work axis"
      className="absolute inset-0 z-10 h-full w-full touch-none"
      preserveAspectRatio="none"
      role="group"
      viewBox={`0 0 ${frameWidth} ${frameHeight}`}
      onPointerCancel={endDrag}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
    >
      <rect
        className="fill-primary/10 stroke-primary"
        height={roiBox.height}
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
        width={roiBox.width}
        x={roiBox.x}
        y={roiBox.y}
      />

      <rect
        className="cursor-move fill-transparent"
        height={roiBox.height}
        onPointerDown={(event) => startDrag(event, { kind: 'roi' })}
        width={roiBox.width}
        x={roiBox.x}
        y={roiBox.y}
      />

      <line
        className="stroke-cyan-400"
        strokeDasharray="10 6"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
        x1={start.x}
        x2={end.x}
        y1={start.y}
        y2={end.y}
      />

      <circle
        className="fill-white stroke-black/60"
        cx={middle.x}
        cy={middle.y}
        r={unit * 0.6}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />

      <Handle
        active={drag?.kind === 'axis-start'}
        hitRadius={hitRadius}
        label="Start of the work axis"
        radius={handleRadius}
        x={start.x}
        y={start.y}
        onKeyDown={(event) => handleKeyDown(event, { kind: 'axis-start' })}
        onPointerDown={(event) => startDrag(event, { kind: 'axis-start' })}
      />

      <Handle
        active={drag?.kind === 'axis-end'}
        hitRadius={hitRadius}
        label="End of the work axis"
        radius={handleRadius}
        x={end.x}
        y={end.y}
        onKeyDown={(event) => handleKeyDown(event, { kind: 'axis-end' })}
        onPointerDown={(event) => startDrag(event, { kind: 'axis-end' })}
      />

      {corners.map((item) => (
        <Handle
          key={item.corner}
          active={drag?.kind === 'corner' && drag.corner === item.corner}
          hitRadius={hitRadius}
          label={item.label}
          radius={handleRadius}
          x={item.x}
          y={item.y}
          onKeyDown={(event) =>
            handleKeyDown(event, { kind: 'corner', corner: item.corner })
          }
          onPointerDown={(event) =>
            startDrag(event, { kind: 'corner', corner: item.corner })
          }
        />
      ))}
    </svg>
  )
}

type HandleProps = {
  x: number
  y: number
  radius: number
  hitRadius: number
  label: string
  active: boolean
  onPointerDown: (event: React.PointerEvent<SVGGElement>) => void
  onKeyDown: (event: React.KeyboardEvent<SVGGElement>) => void
}

/**
 * A draggable handle.
 *
 * It is a real button for the keyboard: the arrows move the handle, so the
 * calibration can be done without a mouse.
 */
function Handle({
  x,
  y,
  radius,
  hitRadius,
  label,
  active,
  onPointerDown,
  onKeyDown,
}: HandleProps) {
  return (
    <g
      aria-label={label}
      className="group cursor-grab focus:outline-none active:cursor-grabbing"
      role="button"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
    >
      <circle cx={x} cy={y} fill="transparent" r={hitRadius} />
      <circle
        className={
          active
            ? 'fill-primary stroke-white'
            : 'fill-background stroke-primary group-focus-visible:stroke-white'
        }
        cx={x}
        cy={y}
        r={radius}
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
    </g>
  )
}
