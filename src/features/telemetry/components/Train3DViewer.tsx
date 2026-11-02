import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'

import type { TrainPose } from '@/shared/types'

import { TrainModel } from './TrainModel'

type Train3DViewerProps = {
  pose: TrainPose | null
  rollDeg: number
  pitchDeg: number
}

/**
 * The 3D train viewer. The model is local, so it works with no internet, and
 * the camera is fully under our control: the train turns with the GNSS
 * heading and leans with the IMU.
 */
export function Train3DViewer({ pose, rollDeg, pitchDeg }: Train3DViewerProps) {
  return (
    <div
      aria-label="3D train viewer"
      className="h-[320px] min-h-[240px] w-full overflow-hidden rounded-md border border-border"
      role="img"
    >
      <Canvas
        camera={{ fov: 45, position: [24, 14, 24] }}
        dpr={[1, 2]}
        frameloop="demand"
        shadows="percentage"
      >
        <color attach="background" args={['#0b1120']} />
        <ambientLight intensity={0.6} />
        <directionalLight castShadow intensity={1.5} position={[18, 26, 12]} />
        <hemisphereLight args={['#94a3b8', '#0f172a', 0.8]} />
        <gridHelper args={[80, 40, '#1e293b', '#0f172a']} position={[0, -0.4, 0]} />
        <Suspense fallback={null}>
          <TrainModel pitchDeg={pitchDeg} pose={pose} rollDeg={rollDeg} />
        </Suspense>
        <OrbitControls enableDamping makeDefault maxPolarAngle={Math.PI / 2} target={[0, 2, 0]} />
      </Canvas>
    </div>
  )
}
