import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Fish } from '../store/gameStore'

interface FishObjectiveProps {
  fish: Fish
}

export default function FishObjective({ fish }: FishObjectiveProps) {
  const meshRef = useRef<THREE.Group>(null)
  const glowRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (!meshRef.current || !glowRef.current) return

    // Animation de flottement
    const time = state.clock.elapsedTime
    meshRef.current.position.y = Math.sin(time * 2 + fish.position[0]) * 0.3
    meshRef.current.rotation.y = time * 0.5

    // Animation du halo
    const scale = 1 + Math.sin(time * 3) * 0.1
    glowRef.current.scale.set(scale, scale, scale)
  })

  return (
    <group position={fish.position}>
      {/* Halo lumineux pour indiquer l'objectif */}
      <mesh ref={glowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <ringGeometry args={[1.5, 2, 32]} />
        <meshBasicMaterial color="#FFD700" transparent opacity={0.5} />
      </mesh>

      {/* Poisson low-poly */}
      <group ref={meshRef}>
        {/* Corps du poisson */}
        <mesh castShadow>
          <coneGeometry args={[0.4, 1.5, 6]} />
          <meshStandardMaterial color="#FF6B35" />
        </mesh>

        {/* Queue */}
        <mesh position={[0, 0, 0.9]} rotation={[0, 0, Math.PI / 4]}>
          <coneGeometry args={[0.5, 0.6, 4]} />
          <meshStandardMaterial color="#FF8C42" />
        </mesh>

        {/* Nageoire dorsale */}
        <mesh position={[0, 0.35, -0.2]} rotation={[0, 0, 0]}>
          <coneGeometry args={[0.2, 0.4, 4]} />
          <meshStandardMaterial color="#FF8C42" />
        </mesh>

        {/* Œil gauche */}
        <mesh position={[-0.25, 0.1, -0.5]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-0.3, 0.1, -0.52]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#000000" />
        </mesh>

        {/* Œil droit */}
        <mesh position={[0.25, 0.1, -0.5]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.3, 0.1, -0.52]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#000000" />
        </mesh>
      </group>

      {/* Icône flottante au-dessus */}
      <mesh position={[0, 2, 0]}>
        <octahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={0.5} />
      </mesh>
    </group>
  )
}
