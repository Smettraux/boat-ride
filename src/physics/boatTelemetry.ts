import * as THREE from 'three'
import type { JumpEvent } from './boatPhysics'

export const boatPosition = new THREE.Vector3()
export const boatRotation = new THREE.Euler()
export const boatVelocity = new THREE.Vector3()
export const jumpEvents: JumpEvent[] = []
export function emitJumpEvent(event: JumpEvent) {
  if (jumpEvents.length >= 8) jumpEvents.shift()
  jumpEvents.push(event)
}
