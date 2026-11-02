type VibrationChartProps = {
  points: { utcNs: string; value: number }[]
  unit: string
  isLoading: boolean
}

const VIEW_WIDTH = 640
const VIEW_HEIGHT = 180
const PADDING = { top: 16, right: 12, bottom: 26, left: 52 }

/**
 * Dependency-free SVG chart for the vertical acceleration series. It exposes
 * a textual summary for assistive technology, as the visualisation itself is
 * not readable by a screen reader.
 */
export function VibrationChart({ points, unit, isLoading }: VibrationChartProps) {
  if (isLoading) {
    return (
      <div className="grid h-[180px] place-items-center rounded-md border border-dashed border-border">
        <p className="text-sm text-muted-foreground">Loading the vibration series…</p>
      </div>
    )
  }

  if (points.length < 2) {
    return (
      <div className="grid h-[180px] place-items-center rounded-md border border-dashed border-border">
        <p className="text-sm text-muted-foreground">
          Not enough samples to draw the vibration series yet.
        </p>
      </div>
    )
  }

  const values = points.map((point) => point.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1

  const plotWidth = VIEW_WIDTH - PADDING.left - PADDING.right
  const plotHeight = VIEW_HEIGHT - PADDING.top - PADDING.bottom

  const xFor = (index: number) =>
    PADDING.left + (index / (points.length - 1)) * plotWidth
  const yFor = (value: number) =>
    PADDING.top + plotHeight - ((value - min) / span) * plotHeight

  const line = points.map((point, index) => `${xFor(index)},${yFor(point.value)}`).join(' ')
  const area = `${PADDING.left},${PADDING.top + plotHeight} ${line} ${xFor(points.length - 1)},${PADDING.top + plotHeight}`

  const last = points[points.length - 1]
  const summary = `Vertical acceleration over ${points.length} samples. Minimum ${min.toFixed(3)} ${unit}, maximum ${max.toFixed(3)} ${unit}, latest ${last.value.toFixed(3)} ${unit}.`

  return (
    <figure className="m-0">
      <svg
        aria-label={summary}
        className="h-[180px] w-full"
        role="img"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      >
        <defs>
          <linearGradient id="vibration-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.02" />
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
              <text
                fill="#64748b"
                fontSize={11}
                textAnchor="end"
                x={PADDING.left - 8}
                y={y + 4}
              >
                {value.toFixed(2)}
              </text>
            </g>
          )
        })}

        <polygon fill="url(#vibration-fill)" points={area} />
        <polyline fill="none" points={line} stroke="#22d3ee" strokeLinejoin="round" strokeWidth={2} />

        <circle cx={xFor(points.length - 1)} cy={yFor(last.value)} fill="#fbbf24" r={3.5} />
      </svg>
      <figcaption className="mt-2 text-xs text-muted-foreground">{summary}</figcaption>
    </figure>
  )
}
