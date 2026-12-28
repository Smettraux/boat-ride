import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../store/gameStore'
import { advanceFixed, emptyControls, initialBoatState, stepBoat, interpolateBoatPose, NORMAL_SPEED } from '../physics/boatPhysics'
import type { Controls } from '../physics/boatPhysics'
import { waterHeight } from '../physics/waves'
import BoatModel from './BoatModel'

import { boatPosition, boatRotation, boatVelocity, emitJumpEvent } from '../physics/boatTelemetry'
export { boatPosition, boatRotation, boatVelocity } from '../physics/boatTelemetry'

const movementKeys: Record<string, keyof Controls> = {
  KeyW: 'forward', ArrowUp: 'forward', KeyS: 'backward', ArrowDown: 'backward',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  ShiftLeft: 'boost', ShiftRight: 'boost', Space: 'jump',
}

export default function Boat() {
  const groupRef = useRef<THREE.Group>(null)
  const boat = useRef(initialBoatState())
  const previous = useRef(initialBoatState())
  const renderPose = useRef(initialBoatState())
  const keys = useRef(emptyControls())
  const accumulator = useRef(0)
  const contacts = useRef(new Set<string>())

  useEffect(() => {
    const reset = () => { keys.current = emptyControls() }
    const handleKeyDown = (e: KeyboardEvent) => {
      const store = useGameStore.getState()
      if (store.isFishing || store.activeSection) return
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable=true]')) return
      if (e.code === 'KeyE' && (store.nearbyFish || store.nearbyIsland) && !e.repeat) {
        e.preventDefault()
        reset()
        if (store.nearbyIsland) store.openSection(store.nearbyIsland)
        else store.startFishing()
        return
      }
      const key = movementKeys[e.code]
      if (key) {
        e.preventDefault()
        if (key !== 'jump' || !e.repeat) keys.current[key] = true
      }
    }
    const handleKeyUp = (e: KeyboardEvent) => {
      const key = movementKeys[e.code]
      if (key && key !== 'jump') keys.current[key] = false
    }
    const handleMouseDown = (e: MouseEvent) => {
      const store = useGameStore.getState()
      if (e.button === 0 && e.target instanceof HTMLCanvasElement && store.nearbyFish && !store.isFishing && !store.activeSection) {
        reset()
        store.startFishing()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', reset)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', reset)
    }
  }, [])

  // Physics runs before the camera and visuals, so all read the same boat pose.
  useFrame(({ clock }, delta) => {
    const group = groupRef.current
    if (!group) return
    const sim = boat.current
    const store = useGameStore.getState()
    const dt = Math.min(Math.max(delta, 0), 0.1)
    if (store.isFishing || store.activeSection) {
      keys.current = emptyControls()
      accumulator.current = 0
      sim.vx = sim.vz = sim.yawVelocity = 0
      sim.hop = sim.hopVelocity = 0
      Object.assign(previous.current, sim)
    } else {
      const buoys = store.buoys.map(b => ({ id: b.id, position: b.position, radius: 0.65 }))
      const touch=store.touchControls
      const input = {
        forward: keys.current.forward || touch.forward, backward: keys.current.backward || touch.backward,
        left: keys.current.left || touch.left, right: keys.current.right || touch.right,
        boost: keys.current.boost || touch.boost, jump: keys.current.jump || touch.jump,
      }
      accumulator.current = advanceFixed(accumulator.current, dt, step => {
        Object.assign(previous.current, sim)
        stepBoat(sim, input, step, store.islands, buoys, contacts.current, store.applyBuoyImpulse, emitJumpEvent)
        keys.current.jump = input.jump = false
        if (store.touchControls.jump) store.setTouchControl('jump', false)
      })
    }

    // The simulation stays deterministic; the displayed pose is smooth even at 144/165/240 Hz.
    const s = interpolateBoatPose(renderPose.current, previous.current, sim, accumulator.current)
    const t = clock.elapsedTime
    const fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw)
    const rx = Math.cos(s.yaw), rz = -Math.sin(s.yaw)
    const bodyHeight = waterHeight(s.x, s.z, t)
    const bow = waterHeight(s.x + fx * 2, s.z + fz * 2, t)
    const stern = waterHeight(s.x - fx * 2, s.z - fz * 2, t)
    const port = waterHeight(s.x - rx, s.z - rz, t)
    const starboard = waterHeight(s.x + rx, s.z + rz, t)
    const speed = Math.hypot(s.vx, s.vz)
    const throttle = Number(keys.current.forward) - Number(keys.current.backward)
    const targetPitch = Math.atan2(bow - stern, 4) + throttle * 0.055 * Math.min(speed / NORMAL_SPEED, 1.4)
    const targetRoll = Math.atan2(starboard - port, 2) - s.yawVelocity * 0.11
    const smooth = 1 - Math.exp(-9 * dt)
    group.position.set(s.x, bodyHeight + 0.20 + s.hop, s.z)
    group.rotation.y = s.yaw
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetPitch, smooth)
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRoll, smooth)
    boatPosition.copy(group.position)
    boatRotation.copy(group.rotation)
    boatVelocity.set(s.vx, 0, s.vz)

    if (!store.isFishing && !store.activeSection) {
      // Select the closest uncaught objective, independent of wave height.
      let nearest = null
      let distance = 5
      for (const fish of store.fishes) {
        if (fish.caught) continue
        const d = Math.hypot(s.x - fish.position[0], s.z - fish.position[2])
        if (d < distance) {
          distance = d
          nearest = fish
        }
      }
      if (nearest?.id !== store.nearbyFish?.id) store.setNearbyFish(nearest)
      let islandId: string | null = null
      let coastDistance = 4.5
      for (const island of store.islands) {
        const distance = Math.hypot(s.x-island.position[0],s.z-island.position[2]) - island.radius
        if (distance < coastDistance) { coastDistance = distance; islandId=island.id }
      }
      if (islandId !== store.nearbyIsland) store.setNearbyIsland(islandId)
    }
    store.updateBuoys(dt)
  }, -2)


  return (
    <group ref={groupRef} position={[0, 0.1, 0]}>
      <BoatModel />
    </group>
  )
}
