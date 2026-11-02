import * as maplibregl from 'maplibre-gl'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export type TrainPose = {
  lat: number
  lon: number
  bearingDeg: number | null
}

export type TrainAttitude = {
  rollDeg: number
  pitchDeg: number
}

export type TrainLayerOptions = {
  id?: string
  url: string
  getPose: () => TrainPose | null
  getAttitude: () => TrainAttitude | null
  /** Reports whether the real model is being drawn, so the map can hide its fallback. */
  onModelStateChange?: (visible: boolean) => void
}

/**
 * The train model rendered inside the map's own WebGL context, so it shares
 * the camera, the pitch and the bearing with the map.
 *
 * The projection order matters: the map projection is applied first and the
 * model transform second, so the camera matrix is `MVP * model`. The MapLibre
 * world has +X east, -Y north and +Z up, while the model is authored Y-up, so
 * the model matrix rotates it onto the map axes.
 */
export function createTrainLayer(options: TrainLayerOptions): maplibregl.CustomLayerInterface {
  let renderer: THREE.WebGLRenderer | null = null
  let scene: THREE.Scene | null = null
  let camera: THREE.Camera | null = null
  let group: THREE.Group | null = null
  let map: maplibregl.Map | null = null
  let loaded = false
  let loadError: string | null = null

  const modelMatrix = new THREE.Matrix4()
  const projectionMatrix = new THREE.Matrix4()
  const upRotation = new THREE.Matrix4().makeRotationX(Math.PI / 2)

  return {
    id: options.id ?? 'train-model',
    type: 'custom',
    renderingMode: '3d',

    onAdd(targetMap, gl) {
      map = targetMap

      renderer = new THREE.WebGLRenderer({ context: gl, antialias: true })
      renderer.autoClear = false

      scene = new THREE.Scene()
      camera = new THREE.Camera()

      scene.add(new THREE.AmbientLight(0xffffff, 1.1))
      const key = new THREE.DirectionalLight(0xffffff, 1.4)
      key.position.set(30, 60, 20)
      scene.add(key)

      group = new THREE.Group()
      scene.add(group)

      new GLTFLoader().load(
        options.url,
        (gltf) => {
          // The model ships the whole scene: a large ground plane, the station
          // square, the track and the train. Only the train and the track are
          // drawn on the map; the scenery would cover the basemap.
          gltf.scene.traverse((object) => {
            object.frustumCulled = false

            if (object.name === 'ground' || object.name === 'stationsquare') {
              object.visible = false
            }
          })

          group?.add(gltf.scene)
          loaded = true
          options.onModelStateChange?.(true)
          map?.triggerRepaint()
        },
        undefined,
        (error) => {
          loadError = String(error)
          map?.triggerRepaint()
        },
      )
    },

    render(_gl, input) {
      if (!renderer || !scene || !camera || !map || !group) {
        return
      }

      const pose = options.getPose()

      if (import.meta.env.DEV) {
        Object.assign(window, {
          __hitachiTrainLayer: { loaded, loadError, hasPose: pose !== null },
        })
      }

      if (!pose) {
        map.triggerRepaint()
        return
      }

      const attitude = options.getAttitude()
      const headingRad = ((pose.bearingDeg ?? 0) * Math.PI) / 180

      // The model is authored with its length along X and the locomotive at
      // the +X end, so the yaw aligns that front with the heading and the
      // lean is applied about the body axes.
      group.rotation.set(
        ((attitude?.rollDeg ?? 0) * Math.PI) / 180,
        Math.PI / 2 - headingRad,
        ((attitude?.pitchDeg ?? 0) * Math.PI) / 180,
        'YXZ',
      )
      group.position.set(4.15, 0, 0.25)

      const mercator = maplibregl.MercatorCoordinate.fromLngLat({
        lng: pose.lon,
        lat: pose.lat,
      })
      const scale = mercator.meterInMercatorCoordinateUnits()

      // The map projection is applied first and the model transform second, so
      // the camera matrix is `mainMatrix * model`. The model matrix mirrors Y
      // to move the three.js Y-up axes onto the MapLibre Z-up world, and
      // rotates the model so its up axis points along +Z.
      modelMatrix
        .makeTranslation(mercator.x, mercator.y, 0)
        .scale(new THREE.Vector3(scale, -scale, scale))
        .multiply(upRotation)

      projectionMatrix
        .fromArray((input.defaultProjectionData as { mainMatrix: number[] }).mainMatrix)
        .multiply(modelMatrix)

      camera.projectionMatrix.copy(projectionMatrix)

      renderer.resetState()
      renderer.render(scene, camera)

      if (import.meta.env.DEV) {
        const anchor = new THREE.Vector3(0, 0, 0).project(camera)
        const pixel = map.project([pose.lon, pose.lat])
        const canvas = map.getCanvas()

        Object.assign(window, {
          __hitachiTrainLayer: {
            loaded,
            loadError,
            ndc: { x: anchor.x, y: anchor.y, z: anchor.z },
            mapNdc: {
              x: (2 * pixel.x) / canvas.width - 1,
              y: 1 - (2 * pixel.y) / canvas.height,
            },
          },
        })
      }

      map.triggerRepaint()
    },
  }
}
