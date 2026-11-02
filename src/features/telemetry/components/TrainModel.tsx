import { Clone, useGLTF } from '@react-three/drei'

import type { TrainPose } from '@/shared/types'

const MODEL_URL = '/models/train/train.glb'

useGLTF.preload(MODEL_URL)

type TrainModelProps = {
  pose: TrainPose | null
  rollDeg: number
  pitchDeg: number
}

/**
 * The real train model, loaded from the local GLB.
 *
 * The model is a metro train whose length runs along +X with the locomotive
 * at the +X end. The yaw group turns that front towards the current heading
 * and the lean group applies the IMU roll and pitch, so the train banks on
 * the curves exactly as the sensor reports it.
 */
export function TrainModel({ pose, rollDeg, pitchDeg }: TrainModelProps) {
  const { nodes } = useGLTF(MODEL_URL)

  const headingRad = ((pose?.bearingDeg ?? 0) * Math.PI) / 180

  return (
    <group position={[4.2, 0, 0]} rotation={[0, Math.PI / 2 - headingRad, 0]}>
      <Clone castShadow object={nodes.Rail} receiveShadow />
      <group rotation={[(rollDeg * Math.PI) / 180, 0, (pitchDeg * Math.PI) / 180]}>
        <Clone castShadow object={nodes.TRAIN} receiveShadow />
      </group>
    </group>
  )
}
