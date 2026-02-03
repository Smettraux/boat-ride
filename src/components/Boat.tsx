import { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../store/gameStore'

// Export de la position du bateau pour la caméra
export const boatPosition = new THREE.Vector3()
export const boatRotation = new THREE.Euler()
export const boatVelocity = new THREE.Vector3()

export default function Boat() {
  const groupRef = useRef<THREE.Group>(null)

  // État interne du bateau (physique custom, pas de cannon)
  const state = useRef({
    position: new THREE.Vector3(0, 0.5, 0),
    rotation: 0,
    velocity: new THREE.Vector3(0, 0, 0),
    angularVelocity: 0,
    verticalVelocity: 0, // Pour le saut
    isGrounded: true,
  })

  const [keys, setKeys] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
    boost: false,
    jump: false,
  })

  const isFishing = useGameStore((state) => state.isFishing)
  const nearbyFish = useGameStore((state) => state.nearbyFish)
  const fishes = useGameStore((state) => state.fishes)
  const buoys = useGameStore((state) => state.buoys)
  const islands = useGameStore((state) => state.islands)
  const setNearbyFish = useGameStore((state) => state.setNearbyFish)
  const startFishing = useGameStore((state) => state.startFishing)
  const applyBuoyImpulse = useGameStore((state) => state.applyBuoyImpulse)
  const updateBuoys = useGameStore((state) => state.updateBuoys)

  // Gestion des touches clavier
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFishing) return
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setKeys((k) => ({ ...k, forward: true }))
          break
        case 'KeyS':
        case 'ArrowDown':
          setKeys((k) => ({ ...k, backward: true }))
          break
        case 'KeyA':
        case 'ArrowLeft':
          setKeys((k) => ({ ...k, left: true }))
          break
        case 'KeyD':
        case 'ArrowRight':
          setKeys((k) => ({ ...k, right: true }))
          break
        case 'ShiftLeft':
        case 'ShiftRight':
          setKeys((k) => ({ ...k, boost: true }))
          break
        case 'Space':
          if (state.current.isGrounded) {
            setKeys((k) => ({ ...k, jump: true }))
          }
          break
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setKeys((k) => ({ ...k, forward: false }))
          break
        case 'KeyS':
        case 'ArrowDown':
          setKeys((k) => ({ ...k, backward: false }))
          break
        case 'KeyA':
        case 'ArrowLeft':
          setKeys((k) => ({ ...k, left: false }))
          break
        case 'KeyD':
        case 'ArrowRight':
          setKeys((k) => ({ ...k, right: false }))
          break
        case 'ShiftLeft':
        case 'ShiftRight':
          setKeys((k) => ({ ...k, boost: false }))
          break
      }
    }

    // Click gauche pour pêcher
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && nearbyFish && !isFishing) {
        startFishing()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('mousedown', handleMouseDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('mousedown', handleMouseDown)
    }
  }, [isFishing, nearbyFish, startFishing])

  useFrame((_, delta) => {
    if (!groupRef.current || isFishing) return

    const s = state.current

    // === PARAMÈTRES DE PHYSIQUE ===
    const baseMaxSpeed = 0.4        // Vitesse max normale
    const boostMultiplier = 2.0     // Multiplicateur boost
    const accelerationTime = 2.0    // Secondes pour atteindre max speed
    const decelerationTime = 1.5    // Secondes pour s'arrêter
    const turnSpeed = 10            // Vitesse de rotation
    const turnFriction = 0.85       // Friction rotation
    const gravity = -25             // Gravité pour le saut
    const jumpForce = 8             // Force du saut
    const boatRadius = 2.5          // Rayon de collision du bateau

    // Vitesse max avec boost
    const maxSpeed = keys.boost ? baseMaxSpeed * boostMultiplier : baseMaxSpeed

    // === SAUT ===
    if (keys.jump && s.isGrounded) {
      s.verticalVelocity = jumpForce
      s.isGrounded = false
      setKeys((k) => ({ ...k, jump: false }))
    }

    // Appliquer la gravité
    if (!s.isGrounded) {
      s.verticalVelocity += gravity * delta
      s.position.y += s.verticalVelocity * delta

      // Retour sur l'eau
      if (s.position.y <= 0.5) {
        s.position.y = 0.5
        s.verticalVelocity = 0
        s.isGrounded = true
      }
    }

    // === DIRECTION ===
    const forward = new THREE.Vector3(
      -Math.sin(s.rotation),
      0,
      -Math.cos(s.rotation)
    )

    // === ACCÉLÉRATION PROGRESSIVE (lerp vers vitesse cible) ===
    const currentSpeed = s.velocity.length()
    let targetSpeed = 0

    if (keys.forward) {
      targetSpeed = maxSpeed
    } else if (keys.backward) {
      targetSpeed = -maxSpeed * 0.4
    }

    // Interpolation vers la vitesse cible
    const accelRate = keys.forward || keys.backward
      ? delta / accelerationTime
      : delta / decelerationTime

    const newSpeed = THREE.MathUtils.lerp(
      currentSpeed * Math.sign(s.velocity.dot(forward) || 1),
      targetSpeed,
      accelRate
    )

    s.velocity.copy(forward.multiplyScalar(newSpeed))

    // === ROTATION ===
    if (keys.left) {
      s.angularVelocity += turnSpeed * delta
    }
    if (keys.right) {
      s.angularVelocity -= turnSpeed * delta
    }
    s.angularVelocity *= turnFriction

    // === CALCULER NOUVELLE POSITION ===
    const newPosition = s.position.clone().add(s.velocity.clone())

    // === COLLISIONS ÎLES (bloquent le bateau) ===
    let blockedByIsland = false
    for (const island of islands) {
      const islandPos = new THREE.Vector3(island.position[0], 0, island.position[2])
      const distToIsland = new THREE.Vector2(
        newPosition.x - islandPos.x,
        newPosition.z - islandPos.z
      ).length()

      const collisionDist = island.radius + boatRadius
      if (distToIsland < collisionDist) {
        blockedByIsland = true
        // Repousser le bateau hors de l'île
        const pushDir = new THREE.Vector2(
          s.position.x - islandPos.x,
          s.position.z - islandPos.z
        ).normalize()
        s.position.x = islandPos.x + pushDir.x * collisionDist
        s.position.z = islandPos.z + pushDir.y * collisionDist
        s.velocity.multiplyScalar(0) // Arrêter le bateau
        break
      }
    }

    // === COLLISIONS BOUÉES (les font osciller) ===
    if (!blockedByIsland) {
      for (const buoy of buoys) {
        const buoyPos = new THREE.Vector3(buoy.position[0], 0, buoy.position[2])
        const distToBuoy = new THREE.Vector2(
          newPosition.x - buoyPos.x,
          newPosition.z - buoyPos.z
        ).length()

        const buoyRadius = 1.5
        const collisionDist = buoyRadius + boatRadius
        if (distToBuoy < collisionDist) {
          // Calculer direction de poussée
          const pushDir = new THREE.Vector2(
            buoyPos.x - s.position.x,
            buoyPos.z - s.position.z
          ).normalize()

          // Appliquer une impulsion de wobble (force dépend de la vitesse)
          const impulseStrength = 5 + currentSpeed * 15
          applyBuoyImpulse(buoy.id, pushDir.x * impulseStrength, pushDir.y * impulseStrength)
        }
      }
    }

    // === INTÉGRATION (si pas bloqué) ===
    if (!blockedByIsland) {
      s.position.copy(newPosition)
    }
    s.rotation += s.angularVelocity * delta

    // === LIMITES DU MONDE ===
    const worldLimit = 45
    s.position.x = THREE.MathUtils.clamp(s.position.x, -worldLimit, worldLimit)
    s.position.z = THREE.MathUtils.clamp(s.position.z, -worldLimit, worldLimit)

    // === APPLIQUER AU MESH ===
    groupRef.current.position.copy(s.position)
    groupRef.current.rotation.y = s.rotation

    // === EFFET DE TANGAGE basé sur l'accélération ===
    const speedRatio = currentSpeed / baseMaxSpeed
    const targetPitch = keys.forward ? -0.1 * speedRatio : keys.backward ? 0.06 : 0
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetPitch,
      0.08
    )

    // === EFFET DE ROULIS basé sur la rotation ===
    const targetRoll = -s.angularVelocity * 0.4
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      targetRoll,
      0.08
    )

    // === EXPORTER POUR CAMÉRA ===
    boatPosition.copy(s.position)
    boatRotation.copy(groupRef.current.rotation)
    boatVelocity.copy(s.velocity)

    // === DÉTECTER POISSONS PROCHES ===
    let foundNearbyFish = null
    for (const fish of fishes) {
      if (fish.caught) continue
      const fishPos = new THREE.Vector3(...fish.position)
      if (s.position.distanceTo(fishPos) < 5) {
        foundNearbyFish = fish
        break
      }
    }
    if (foundNearbyFish !== nearbyFish) {
      setNearbyFish(foundNearbyFish)
    }

    // === MISE À JOUR PHYSIQUE DES BOUÉES ===
    updateBuoys(delta)
  })

  return (
    <group ref={groupRef} position={[0, 0.5, 0]}>
      {/* === COQUE PRINCIPALE === */}
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[1.8, 0.5, 4]} />
        <meshStandardMaterial color="#5D4037" />
      </mesh>

      {/* Proue pointue */}
      <mesh castShadow position={[0, 0, -2.3]} rotation={[0.4, 0, 0]}>
        <boxGeometry args={[1.4, 0.4, 1.2]} />
        <meshStandardMaterial color="#6D4C41" />
      </mesh>
      <mesh castShadow position={[0, 0.1, -2.8]} rotation={[0.6, 0, 0]}>
        <boxGeometry args={[0.8, 0.3, 0.8]} />
        <meshStandardMaterial color="#795548" />
      </mesh>

      {/* Poupe */}
      <mesh castShadow position={[0, 0.15, 2]}>
        <boxGeometry args={[1.8, 0.7, 0.4]} />
        <meshStandardMaterial color="#4E342E" />
      </mesh>

      {/* === CABINE === */}
      <mesh castShadow position={[0, 0.7, 0.2]}>
        <boxGeometry args={[1.2, 0.9, 1.5]} />
        <meshStandardMaterial color="#FFECB3" />
      </mesh>

      {/* Fenêtres cabine */}
      <mesh position={[0.61, 0.75, 0.2]}>
        <boxGeometry args={[0.02, 0.4, 0.8]} />
        <meshStandardMaterial color="#81D4FA" />
      </mesh>
      <mesh position={[-0.61, 0.75, 0.2]}>
        <boxGeometry args={[0.02, 0.4, 0.8]} />
        <meshStandardMaterial color="#81D4FA" />
      </mesh>
      <mesh position={[0, 0.75, -0.51]}>
        <boxGeometry args={[0.6, 0.4, 0.02]} />
        <meshStandardMaterial color="#81D4FA" />
      </mesh>

      {/* Toit cabine */}
      <mesh castShadow position={[0, 1.25, 0.2]}>
        <boxGeometry args={[1.4, 0.12, 1.7]} />
        <meshStandardMaterial color="#8D6E63" />
      </mesh>

      {/* === MÂT ET DRAPEAU === */}
      <mesh castShadow position={[0, 2, -1]}>
        <cylinderGeometry args={[0.06, 0.08, 2.5, 8]} />
        <meshStandardMaterial color="#5D4037" />
      </mesh>

      {/* Drapeau */}
      <mesh position={[0.35, 3, -1]} rotation={[0, 0, 0.1]}>
        <planeGeometry args={[0.6, 0.4]} />
        <meshStandardMaterial color="#E53935" side={THREE.DoubleSide} />
      </mesh>

      {/* === DÉTAILS === */}
      {/* Bastingage gauche */}
      <mesh castShadow position={[-0.85, 0.4, 0]}>
        <boxGeometry args={[0.1, 0.3, 3.5]} />
        <meshStandardMaterial color="#4E342E" />
      </mesh>
      {/* Bastingage droit */}
      <mesh castShadow position={[0.85, 0.4, 0]}>
        <boxGeometry args={[0.1, 0.3, 3.5]} />
        <meshStandardMaterial color="#4E342E" />
      </mesh>

      {/* Moteur arrière */}
      <mesh castShadow position={[0, -0.1, 2.3]}>
        <boxGeometry args={[0.4, 0.4, 0.3]} />
        <meshStandardMaterial color="#37474F" />
      </mesh>
    </group>
  )
}
