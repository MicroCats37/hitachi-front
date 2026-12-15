import * as maplibregl from 'maplibre-gl'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { useEffect, useRef } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'

import { env } from '@/config/environment'
import type { TrainPose } from '@/shared/types'
import { positionToGeoJson, trailToGeoJson, trainFootprint } from '@/features/map/utils'
import { createTrainLayer, type TrainAttitude } from '@/features/map/layers/train-layer'

maplibregl.setWorkerUrl(maplibreWorkerUrl)

const ROUTE_SOURCE = 'route'
const ROUTE_LAYER = 'route-line'
const POSITION_SOURCE = 'position'
const POSITION_LAYER = 'position-marker'
const TRAIN_SOURCE = 'train-body'
const TRAIN_LAYER = 'train-body-extrusion'
const BUILDINGS_LAYER = 'building-3d'

type MapCanvasProps = {
  trail: { lon: number; lat: number }[]
  getPose: () => TrainPose | null
  getAttitude: () => TrainAttitude | null
  follow: boolean
}

export function MapCanvas({ trail, getPose, getAttitude, follow }: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const optionsRef = useRef({ getPose, getAttitude, follow })

  optionsRef.current = { getPose, getAttitude, follow }

  useEffect(() => {
    const container = containerRef.current

    if (!container) {
      return
    }

    const map = new maplibregl.Map({
      container,
      style: env.mapStyleUrl,
      center: env.mapCenter,
      zoom: env.mapZoom,
      pitch: env.mapPitch,
      canvasContextAttributes: { antialias: true },
      // MapLibre never resolves relative paths inside a style: the sprite, the
      // glyphs and the vector source URL must be absolute, or the sprite
      // throws. This rewrites them against the page origin so the locally
      // served assets work with no external host.
      transformStyle: (_previousStyle, nextStyle) => {
        const origin = window.location.origin
        const sprite = nextStyle.sprite as string | undefined
        const glyphs = nextStyle.glyphs as string | undefined
        const sources: Record<string, unknown> = { ...nextStyle.sources }

        // Only relative paths are rewritten, and never through the URL parser:
        // it would percent-encode the {fontstack} and {range} tokens that
        // MapLibre requires in the glyph URL.
        const resolve = (value: string) =>
          value.startsWith('/') ? `${origin}${value}` : value

        for (const [id, source] of Object.entries(sources)) {
          const url = (source as { url?: unknown }).url

          if (typeof url === 'string') {
            sources[id] = { ...(source as object), url: resolve(url) }
          }
        }

        return {
          ...nextStyle,
          ...(sprite ? { sprite: resolve(sprite) } : {}),
          ...(glyphs ? { glyphs: resolve(glyphs) } : {}),
          sources,
        } as typeof nextStyle
      },
    })

    mapRef.current = map
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right')

    map.on('error', (event) => {
      if (import.meta.env.DEV) {
        Object.assign(window, { __hitachiMapError: event.error?.message ?? 'unknown' })
      }
    })

    if (import.meta.env.DEV) {
      Object.assign(window, { __hitachiMap: map })
    }

    map.on('load', () => {
      map.addSource(ROUTE_SOURCE, { type: 'geojson', data: trailToGeoJson([]) })
      map.addLayer({
        id: ROUTE_LAYER,
        type: 'line',
        source: ROUTE_SOURCE,
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#22d3ee', 'line-opacity': 0.85, 'line-width': 4 },
      })

      map.addSource(POSITION_SOURCE, { type: 'geojson', data: positionToGeoJson(0, 0) })
      map.addLayer({
        id: POSITION_LAYER,
        type: 'circle',
        source: POSITION_SOURCE,
        paint: {
          'circle-radius': 5,
          'circle-color': '#fb7185',
          'circle-stroke-color': '#0f172a',
          'circle-stroke-width': 2,
        },
      })

      inject3dBuildings(map)

      // The train body on the map is the real GLB, rendered in the map's own
      // WebGL context through a custom layer. The extruded footprint stays as
      // the fallback and is hidden once the real model is drawing.
      map.addSource(TRAIN_SOURCE, { type: 'geojson', data: trainFootprint(0, 0, 0) })
      map.addLayer({
        id: TRAIN_LAYER,
        type: 'fill-extrusion',
        source: TRAIN_SOURCE,
        paint: {
          'fill-extrusion-color': '#38bdf8',
          'fill-extrusion-height': 3.2,
          'fill-extrusion-base': 0,
          'fill-extrusion-opacity': 0.95,
        },
      })

      map.addLayer(
        createTrainLayer({
          url: '/models/train/train.glb',
          getAttitude: () => optionsRef.current.getAttitude(),
          getPose: () => optionsRef.current.getPose(),
          onModelStateChange: (visible) => {
            if (visible) {
              map.setLayoutProperty(TRAIN_LAYER, 'visibility', 'none')
            }
          },
        }),
      )
    })

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const source = mapRef.current?.getSource(ROUTE_SOURCE) as
      | maplibregl.GeoJSONSource
      | undefined

    source?.setData(trailToGeoJson(trail as never[]))
  }, [trail])

  // The follow camera, the 2D marker and the train are refreshed on a fixed
  // cadence, so the map is not re-rendered on every animation frame.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const map = mapRef.current
      const pose = optionsRef.current.getPose()

      if (!map || !pose) {
        return
      }

      const positionSource = map.getSource(POSITION_SOURCE) as
        | maplibregl.GeoJSONSource
        | undefined
      positionSource?.setData(positionToGeoJson(pose.lon, pose.lat))

      const trainSource = map.getSource(TRAIN_SOURCE) as maplibregl.GeoJSONSource | undefined
      trainSource?.setData(trainFootprint(pose.lon, pose.lat, pose.bearingDeg))

      if (optionsRef.current.follow) {
        map.jumpTo({
          bearing: pose.bearingDeg ?? map.getBearing(),
          center: [pose.lon, pose.lat],
        })
      }
    }, 100)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <div
      className="h-[460px] min-h-[320px] w-full overflow-hidden rounded-md border border-border"
      ref={containerRef}
    />
  )
}

/**
 * The dark style ships flat buildings, so the extrusion is added on top of the
 * same vector source. The official recipe reads `render_height`,
 * `render_min_height` and `hide_3d` from the `building` source layer.
 */
function inject3dBuildings(map: maplibregl.Map) {
  const style = map.getStyle()
  const vectorSourceId = Object.keys(style.sources).find(
    (id) => style.sources[id].type === 'vector',
  )

  if (!vectorSourceId) {
    return
  }

  const labelLayerId = style.layers.find(
    (layer) =>
      layer.type === 'symbol' &&
      Boolean((layer.layout as { 'text-field'?: unknown } | undefined)?.['text-field']),
  )?.id

  map.addLayer(
    {
      id: BUILDINGS_LAYER,
      source: vectorSourceId,
      'source-layer': 'building',
      type: 'fill-extrusion',
      minzoom: 15,
      filter: ['!=', ['get', 'hide_3d'], true],
      paint: {
        'fill-extrusion-color': [
          'interpolate',
          ['linear'],
          ['get', 'render_height'],
          0,
          '#1e293b',
          200,
          '#334155',
          400,
          '#475569',
        ],
        'fill-extrusion-height': [
          'interpolate',
          ['linear'],
          ['zoom'],
          15,
          0,
          16,
          ['get', 'render_height'],
        ],
        'fill-extrusion-base': [
          'interpolate',
          ['linear'],
          ['zoom'],
          15,
          0,
          16,
          ['get', 'render_min_height'],
        ],
        'fill-extrusion-opacity': 0.75,
      },
    },
    labelLayerId,
  )
}
