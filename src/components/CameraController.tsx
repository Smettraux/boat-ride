import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { boatPosition } from './Boat'

export default function CameraController() {
  const { camera } = useThree()
  const currentPosition = useRef(new THREE.Vector3(0, 15, 15))
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0))
  const targetPosition = useRef(new THREE.Vector3(0, 15, 15))

  useFrame((_, delta) => {
    // Position cible : offset de 15 unités en hauteur et en arrière
    targetPosition.current.set(
      boatPosition.x,
      15,
      boatPosition.z + 15
    )

    // Lissage exponentiel basé sur delta-time
    // smoothTime = temps pour atteindre ~63% de la cible (plus haut = plus smooth)
    const smoothTime = 0.3 // secondes
    const t = 1 - Math.exp(-delta / smoothTime)

    currentPosition.current.lerp(targetPosition.current, t)
    currentLookAt.current.lerp(boatPosition.clone(), t)

    // Appliquer à la caméra
    camera.position.copy(currentPosition.current)
    camera.lookAt(currentLookAt.current)
  })

  return null
}
