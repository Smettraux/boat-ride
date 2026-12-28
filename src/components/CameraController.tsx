import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { boatPosition, boatVelocity } from './Boat'
import { NORMAL_SPEED } from '../physics/boatPhysics'

export default function CameraController() {
  const { camera } = useThree()
  const currentPosition = useRef(new THREE.Vector3(9, 17, 17))
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0))
  const targetPosition = useRef(new THREE.Vector3())
  const targetLookAt = useRef(new THREE.Vector3())

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    const zoom = 1 + Math.min(boatVelocity.length() / NORMAL_SPEED, 1.5) * .13
    // Fixed world orientation, less camera motion from hull bobbing and a little look-ahead.
    targetLookAt.current.set(boatPosition.x + boatVelocity.x * .25, 0, boatPosition.z + boatVelocity.z * .25)
    targetPosition.current.set(targetLookAt.current.x + 9 * zoom, 17 * zoom, targetLookAt.current.z + 17 * zoom)
    const smooth = 1 - Math.exp(-dt / .29)
    currentPosition.current.lerp(targetPosition.current, smooth)
    currentLookAt.current.lerp(targetLookAt.current, smooth)
    camera.position.copy(currentPosition.current)
    camera.lookAt(currentLookAt.current)
  }, -1)
  return null
}
