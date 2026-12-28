import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { waterHeight } from '../physics/waves'
import { useGameStore } from '../store/gameStore'

interface BuoyProps {
  id: string
  position: [number, number, number]
  color?: string
}

export default function Buoy({ id, position, color = '#E74C3C' }: BuoyProps) {
  const groupRef = useRef<THREE.Group>(null)
  const smoothWobble = useRef({ x: 0, z: 0 })

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return

    const state=useGameStore.getState().buoys.find(b=>b.id===id)
    const wobbleX=state?.wobbleX??0,wobbleZ=state?.wobbleZ??0
    // Smooth interpolation for visual wobble
    smoothWobble.current.x = THREE.MathUtils.lerp(smoothWobble.current.x, wobbleX, 1 - Math.exp(-10 * delta))
    smoothWobble.current.z = THREE.MathUtils.lerp(smoothWobble.current.z, wobbleZ, 1 - Math.exp(-10 * delta))

    // Convert wobble offset to tilt angle (top moves first)
    // When pushed in +X direction, the top tilts in +X, so we rotate around Z axis (negative)
    // When pushed in +Z direction, the top tilts in +Z, so we rotate around X axis (positive)
    const tiltStrength = 2.5 // How much tilt per meter of wobble
    groupRef.current.rotation.z = -smoothWobble.current.x * tiltStrength
    groupRef.current.rotation.x = smoothWobble.current.z * tiltStrength

    // Also apply a slight position offset at the base (anchor point moves less than top)
    groupRef.current.position.x = position[0] + smoothWobble.current.x * 0.3
    groupRef.current.position.z = position[2] + smoothWobble.current.z * 0.3
    groupRef.current.position.y = waterHeight(groupRef.current.position.x, groupRef.current.position.z, clock.elapsedTime) + .28
  })

  return (
    <group ref={groupRef} position={position}>
      {/* Anchor line (chain to sea floor) */}
      <mesh position={[0, -1.5, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 3, 4]} />
        <meshStandardMaterial color="#4A4A4A" />
      </mesh>

      {/* Flotteur principal */}
      <mesh castShadow>
        <cylinderGeometry args={[0.4, 0.5, 1.2, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Bande blanche */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.3, 12]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* Tige supérieure */}
      <mesh castShadow position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.8, 8]} />
        <meshStandardMaterial color="#2C3E50" />
      </mesh>

      {/* Lumière au sommet */}
      <mesh position={[0, 1.4, 0]}>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshStandardMaterial
          color="#F1C40F"
          emissive="#F1C40F"
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  )
}
