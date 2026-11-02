import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import type {
  PlaybackRate,
  TimelineMode,
  TimelineSample,
  TimelineState,
} from '@/features/timeline/domain/types'

import {
  DEFAULT_MAX_GAP_SECONDS,
  nearestSampleByMs,
  sampleToMs,
  seekSample,
} from '../engine/timeline'

const RATE_PARTS: Record<PlaybackRate, [number, number]> = {
  0.5: [1, 2],
  1: [1, 1],
  2: [2, 1],
  4: [4, 1],
}

export type UsePlaybackResult = {
  state: TimelineState
  currentSample: TimelineSample | null
  inGap: boolean
  currentMs: number
  minMs: number
  maxMs: number
  /** Stable reader for the live position, used by the map render loop. */
  getCurrentNs: () => string | null
  play: () => void
  pause: () => void
  togglePlay: () => void
  seekNs: (utcNs: string) => void
  seekMs: (milliseconds: number) => void
  stepBySeconds: (seconds: number) => void
  rewind: () => void
  setPlaybackRate: (rate: PlaybackRate) => void
  setMode: (mode: TimelineMode) => void
  goLive: () => void
}

export function usePlayback(
  samples: TimelineSample[],
  maxGapSeconds = DEFAULT_MAX_GAP_SECONDS,
): UsePlaybackResult {
  const [state, setState] = useState<TimelineState>({
    currentNs: null,
    isPlaying: false,
    playbackRate: 1,
    mode: 'history',
  })

  const positionRef = useRef<bigint | null>(null)
  const frameRef = useRef<number | null>(null)
  const lastTickRef = useRef<number | null>(null)
  const samplesRef = useRef(samples)
  const rateRef = useRef<PlaybackRate>(1)
  const lastNsRef = useRef<string | null>(null)

  samplesRef.current = samples
  rateRef.current = state.playbackRate
  lastNsRef.current = samples[samples.length - 1]?.utcNs ?? null

  const firstNs = samples[0]?.utcNs ?? null
  const lastNs = samples[samples.length - 1]?.utcNs ?? null

  const stopFrameLoop = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }

    lastTickRef.current = null
  }, [])

  const tick = useCallback(
    (now: number) => {
      const previousTick = lastTickRef.current
      const position = positionRef.current
      const end = lastNsRef.current

      lastTickRef.current = now

      if (position === null || previousTick === null || end === null) {
        frameRef.current = requestAnimationFrame(tick)
        return
      }

      const elapsedNs = BigInt(Math.max(0, Math.round((now - previousTick) * 1_000_000)))
      const [numerator, denominator] = RATE_PARTS[rateRef.current]
      let next = position + (elapsedNs * BigInt(numerator)) / BigInt(denominator)
      const endNs = toBigInt(end)

      if (next >= endNs) {
        next = endNs
        positionRef.current = next
        stopFrameLoop()
        setState((current) => ({ ...current, currentNs: next.toString(), isPlaying: false }))
        return
      }

      positionRef.current = next
      setState((current) => ({ ...current, currentNs: next.toString() }))
      frameRef.current = requestAnimationFrame(tick)
    },
    [stopFrameLoop],
  )

  const play = useCallback(() => {
    if (lastNsRef.current === null) {
      return
    }

    if (positionRef.current === null) {
      positionRef.current = toBigInt(samplesRef.current[0]?.utcNs ?? '0')
    }

    stopFrameLoop()
    lastTickRef.current = performance.now()
    setState((current) => ({ ...current, isPlaying: true }))
    frameRef.current = requestAnimationFrame(tick)
  }, [stopFrameLoop, tick])

  const pause = useCallback(() => {
    stopFrameLoop()
    setState((current) => ({ ...current, isPlaying: false }))
  }, [stopFrameLoop])

  const togglePlay = useCallback(() => {
    if (state.isPlaying) {
      pause()
    } else {
      play()
    }
  }, [pause, play, state.isPlaying])

  const seekNs = useCallback((utcNs: string) => {
    positionRef.current = toBigInt(utcNs)
    setState((current) => ({ ...current, currentNs: utcNs }))
  }, [])

  /**
   * The slider works in milliseconds, but the engine keys on the nanosecond
   * string, so the millisecond offset is resolved to the nearest real sample
   * and its original key is kept (M-03).
   */
  const seekMs = useCallback(
    (milliseconds: number) => {
      const sample = nearestSampleByMs(samplesRef.current, milliseconds)

      if (sample) {
        seekNs(sample.utcNs)
      }
    },
    [seekNs],
  )

  const stepBySeconds = useCallback(
    (seconds: number) => {
      const position = positionRef.current ?? toBigInt(samplesRef.current[0]?.utcNs ?? '0')
      const next = position + BigInt(Math.round(seconds * 1_000_000_000))
      const end = lastNsRef.current
      const clamped = end !== null ? (next > toBigInt(end) ? toBigInt(end) : next) : next

      positionRef.current = clamped
      setState((current) => ({ ...current, currentNs: clamped.toString() }))
    },
    [],
  )

  const rewind = useCallback(() => {
    const first = samplesRef.current[0]?.utcNs ?? null

    if (first === null) {
      return
    }

    positionRef.current = toBigInt(first)
    setState((current) => ({ ...current, currentNs: first }))
  }, [])

  const setPlaybackRate = useCallback((rate: PlaybackRate) => {
    setState((current) => ({ ...current, playbackRate: rate }))
  }, [])

  const setMode = useCallback((mode: TimelineMode) => {
    setState((current) => ({ ...current, mode }))
  }, [])

  const goLive = useCallback(() => {
    const end = lastNsRef.current

    if (end !== null) {
      positionRef.current = toBigInt(end)
    }

    setState((current) => ({ ...current, mode: 'live', currentNs: end }))
  }, [])

  // The cursor starts at the first sample, so the map always has a position to
  // render even before the user moves the slider.
  useEffect(() => {
    const first = samplesRef.current[0]?.utcNs ?? null

    if (first === null || positionRef.current !== null) {
      return
    }

    positionRef.current = toBigInt(first)
    setState((current) => ({ ...current, currentNs: first }))
  }, [samples])

  // In live mode the cursor is pinned to the newest sample.
  useEffect(() => {
    if (state.mode !== 'live' || lastNs === null) {
      return
    }

    positionRef.current = toBigInt(lastNs)
    setState((current) => ({ ...current, currentNs: lastNs }))
  }, [lastNs, state.mode])

  useEffect(() => stopFrameLoop, [stopFrameLoop])

  const resolution = useMemo(() => {
    const target = state.currentNs ?? firstNs

    if (target === null) {
      return { currentSample: null, inGap: false }
    }

    const result = seekSample(samples, target, maxGapSeconds)

    return { currentSample: result.sample, inGap: result.inGap }
  }, [firstNs, maxGapSeconds, samples, state.currentNs])

  const currentMs = state.currentNs ? sampleToMs(state.currentNs) : 0
  const minMs = firstNs ? sampleToMs(firstNs) : 0
  const maxMs = lastNs ? sampleToMs(lastNs) : 0

  const getCurrentNs = useCallback(() => {
    const position = positionRef.current

    return position === null ? null : position.toString()
  }, [])

  return {
    state,
    currentSample: resolution.currentSample,
    inGap: resolution.inGap,
    currentMs,
    minMs,
    maxMs,
    getCurrentNs,
    play,
    pause,
    togglePlay,
    seekNs,
    seekMs,
    stepBySeconds,
    rewind,
    setPlaybackRate,
    setMode,
    goLive,
  }
}

function toBigInt(value: string): bigint {
  try {
    return BigInt(value)
  } catch {
    return 0n
  }
}
