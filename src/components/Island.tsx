import * as THREE from 'three'

interface IslandProps {
  position: [number, number, number]
  scale?: number
}

export default function Island({ position, scale = 1 }: IslandProps) {
  return (
    <group position={position} scale={scale}>
      {/* Base de l'île (sable) */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[4, 5, 1.5, 8]} />
        <meshStandardMaterial color="#F4D03F" />
      </mesh>

      {/* Herbe */}
      <mesh receiveShadow position={[0, 0.5, 0]}>
        <cylinderGeometry args={[3.5, 4, 0.5, 8]} />
        <meshStandardMaterial color="#27AE60" />
      </mesh>

      {/* Palmier - tronc */}
      <mesh castShadow position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.2, 0.3, 4, 6]} />
        <meshStandardMaterial color="#8D6E63" />
      </mesh>

      {/* Palmier - feuilles */}
      {[0, 60, 120, 180, 240, 300].map((angle, i) => (
        <mesh
          key={i}
          castShadow
          position={[
            Math.cos((angle * Math.PI) / 180) * 0.8,
            4.2,
            Math.sin((angle * Math.PI) / 180) * 0.8,
          ]}
          rotation={[0.8, (angle * Math.PI) / 180, 0]}
        >
          <coneGeometry args={[0.3, 2.5, 4]} />
          <meshStandardMaterial color="#2ECC71" side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Rochers décoratifs */}
      <mesh castShadow position={[2.5, 0.3, 1]}>
        <dodecahedronGeometry args={[0.6, 0]} />
        <meshStandardMaterial color="#7F8C8D" />
      </mesh>
      <mesh castShadow position={[-2, 0.4, -1.5]}>
        <dodecahedronGeometry args={[0.8, 0]} />
        <meshStandardMaterial color="#95A5A6" />
      </mesh>
      <mesh castShadow position={[1.5, 0.2, -2]}>
        <dodecahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial color="#7F8C8D" />
      </mesh>
    </group>
  )
}
