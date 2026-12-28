export const STEP = 1 / 120
export const NORMAL_SPEED = 12
export const BOOST_SPEED = 19
export const WORLD_LIMIT = 45
export const JUMP_SPEED = 9.6
export const JUMP_GRAVITY = 17
export const BUOY_CLEARANCE = 1.95
export interface JumpEvent {
  type: 'takeoff' | 'landing'
  x: number
  z: number
  yaw: number
  speed: number
}
const BOAT_RADIUS = 2.15

export interface Controls {
  forward: boolean
  backward: boolean
  left: boolean
  right: boolean
  boost: boolean
  jump: boolean
}
export const emptyControls = (): Controls => ({
  forward: false, backward: false, left: false, right: false, boost: false, jump: false,
})
export interface BoatState {
  x: number
  z: number
  yaw: number
  vx: number
  vz: number
  yawVelocity: number
  hop: number
  hopVelocity: number
}
export interface Obstacle {
  id: string
  position: readonly [number, number, number]
  radius: number
}
export const initialBoatState = (): BoatState => ({
  x: 0, z: 0, yaw: 0, vx: 0, vz: 0, yawVelocity: 0, hop: 0, hopVelocity: 0,
})
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const approach = (value: number, target: number, maxDelta: number) =>
  value + clamp(target - value, -maxDelta, maxDelta)

export function advanceFixed(accumulator: number, frameDelta: number, step: (dt: number) => void) {
  let remaining = accumulator + clamp(frameDelta, 0, 0.1)
  while (remaining + 1e-10 >= STEP) {
    step(STEP)
    remaining -= STEP
  }
  return Math.max(remaining, 0)
}

export function stepBoat(
  boat: BoatState,
  input: Controls,
  dt: number,
  islands: readonly Obstacle[],
  buoys: readonly Obstacle[],
  contacts: Set<string>,
  onBuoyContact: (id: string, impulseX: number, impulseZ: number) => void,
  onJumpEvent?: (event: JumpEvent) => void,
) {
  const throttle = Number(input.forward) - Number(input.backward)
  const steer = Number(input.left) - Number(input.right)
  const speed = Math.hypot(boat.vx, boat.vz)
  // Rudder keeps authority at low speed, but eases at high speed.
  const maxTurn = 1.7 - 0.45 * clamp(speed / BOOST_SPEED, 0, 1)
  boat.yawVelocity += (steer * maxTurn - boat.yawVelocity) * (1 - Math.exp(-6 * dt))
  boat.yaw += boat.yawVelocity * dt

  const fx = -Math.sin(boat.yaw)
  const fz = -Math.cos(boat.yaw)
  const rx = Math.cos(boat.yaw)
  const rz = -Math.sin(boat.yaw)
  const forwardSpeed = boat.vx * fx + boat.vz * fz
  // World-space inertia is retained through turns, with water damping the lateral slip.
  const sidewaysSpeed = (boat.vx * rx + boat.vz * rz) * Math.exp(-3.8 * dt)
  const topSpeed = input.boost ? BOOST_SPEED : NORMAL_SPEED
  const desiredSpeed = throttle < 0 ? -5 : throttle * topSpeed
  const acceleration = throttle === 0 || (forwardSpeed !== 0 && throttle * forwardSpeed < 0) ? 10 : input.boost ? 11 : 7
  const nextSpeed = approach(forwardSpeed, desiredSpeed, acceleration * dt)
  boat.vx = fx * nextSpeed + rx * sidewaysSpeed
  boat.vz = fz * nextSpeed + rz * sidewaysSpeed
  boat.x += boat.vx * dt
  boat.z += boat.vz * dt

  if (input.jump && boat.hop <= 0 && boat.hopVelocity === 0) {
    boat.hopVelocity = JUMP_SPEED
    onJumpEvent?.({ type: 'takeoff', x: boat.x, z: boat.z, yaw: boat.yaw, speed })
  }
  if (boat.hop > 0 || boat.hopVelocity > 0) {
    boat.hopVelocity -= JUMP_GRAVITY * dt
    boat.hop += boat.hopVelocity * dt
    if (boat.hop <= 0) {
      boat.hop = 0
      boat.hopVelocity = 0
      onJumpEvent?.({ type: 'landing', x: boat.x, z: boat.z, yaw: boat.yaw, speed })
    }
  }

  // Resolve overlap and remove only inward velocity: the boat can slide along a coast.
  const resolve = (obstacle: Obstacle, buoy: boolean) => {
    const dx = boat.x - obstacle.position[0]
    const dz = boat.z - obstacle.position[2]
    const distance = Math.hypot(dx, dz)
    const minimum = obstacle.radius + BOAT_RADIUS
    if (distance >= minimum + 0.025) return false
    const nx = distance > 1e-6 ? dx / distance : -fx
    const nz = distance > 1e-6 ? dz / distance : -fz
    const inward = boat.vx * nx + boat.vz * nz
    if (distance < minimum) {
      boat.x = obstacle.position[0] + nx * minimum
      boat.z = obstacle.position[2] + nz * minimum
    }
    if (inward < 0) {
      const restitution = buoy ? 0.12 : 0.02
      boat.vx -= (1 + restitution) * inward * nx
      boat.vz -= (1 + restitution) * inward * nz
    }
    if (buoy && !contacts.has(obstacle.id) && inward < -0.2) {
      const impulse = clamp(-inward * 0.32, 0.3, 3)
      onBuoyContact(obstacle.id, -nx * impulse, -nz * impulse)
    }
    return true
  }
  for (const island of islands) resolve(island, false)
  const nextContacts = new Set<string>()
  // The hull may clear floating obstacles at the top of the jump.
  // Coastlines remain solid regardless of altitude.
  if (boat.hop < BUOY_CLEARANCE) {
    for (const buoy of buoys) if (resolve(buoy, true)) nextContacts.add(buoy.id)
  }
  contacts.clear()
  nextContacts.forEach(id => contacts.add(id))

  boat.x = clamp(boat.x, -WORLD_LIMIT, WORLD_LIMIT)
  boat.z = clamp(boat.z, -WORLD_LIMIT, WORLD_LIMIT)
  if (Math.abs(boat.x) >= WORLD_LIMIT && boat.x * boat.vx > 0) boat.vx = 0
  if (Math.abs(boat.z) >= WORLD_LIMIT && boat.z * boat.vz > 0) boat.vz = 0
}

// Keep render pose continuous at refresh rates that are not multiples of 120 Hz.
export function interpolateBoatPose(out: BoatState, previous: BoatState, current: BoatState, remainder: number) {
  const t = Math.max(0, Math.min(1, remainder / STEP))
  out.x = previous.x + (current.x - previous.x) * t
  out.z = previous.z + (current.z - previous.z) * t
  out.yaw = previous.yaw + (current.yaw - previous.yaw) * t
  out.vx = previous.vx + (current.vx - previous.vx) * t
  out.vz = previous.vz + (current.vz - previous.vz) * t
  out.yawVelocity = previous.yawVelocity + (current.yawVelocity - previous.yawVelocity) * t
  out.hop = previous.hop + (current.hop - previous.hop) * t
  out.hopVelocity = previous.hopVelocity + (current.hopVelocity - previous.hopVelocity) * t
  return out
}
