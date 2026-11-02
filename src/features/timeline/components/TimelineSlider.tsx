type TimelineSliderProps = {
  minMs: number
  maxMs: number
  valueMs: number
  onChange: (milliseconds: number) => void
  disabled?: boolean
}

export function TimelineSlider({
  minMs,
  maxMs,
  valueMs,
  onChange,
  disabled = false,
}: TimelineSliderProps) {
  return (
    <input
      aria-label="Playback position"
      className="min-h-11 w-full accent-cyan-400"
      disabled={disabled || maxMs <= minMs}
      max={maxMs}
      min={minMs}
      onChange={(event) => onChange(Number(event.target.value))}
      step={100}
      type="range"
      value={valueMs}
    />
  )
}
