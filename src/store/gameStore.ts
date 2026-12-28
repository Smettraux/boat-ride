import { create } from 'zustand'
import { emptyControls } from '../physics/boatPhysics'
import type { Controls } from '../physics/boatPhysics'

export interface Fish {
  id: string
  position: [number, number, number]
  caught: boolean
}

export interface Buoy {
  id: string
  position: [number, number, number]
  color: string
  // Wobble state (impulse from collision)
  wobbleX: number
  wobbleZ: number
  wobbleVelocityX: number
  wobbleVelocityZ: number
}

export interface Island {
  id: string
  position: [number, number, number]
  scale: number
  radius: number
}

interface GameState {
  // État du jeu
  score: number
  isFishing: boolean
  nearbyFish: Fish | null
  activeSection: string | null
  nearbyIsland: string | null
  visitedIslands: string[]
  touchControls: Controls

  // Poissons/objectifs
  fishes: Fish[]

  // Obstacles
  buoys: Buoy[]
  islands: Island[]

  // Actions
  setNearbyFish: (fish: Fish | null) => void
  setNearbyIsland: (id: string | null) => void
  openSection: (id: string) => void
  closeSection: () => void
  setTouchControl: (control: keyof Controls, pressed: boolean) => void
  startFishing: () => void
  endFishing: (success: boolean) => void
  catchFish: (fishId: string) => void
  applyBuoyImpulse: (buoyId: string, impulseX: number, impulseZ: number) => void
  updateBuoys: (delta: number) => void
}

// Positions initiales des poissons
const initialFishes: Fish[] = [
  { id: 'fish-1', position: [8, 0, 8], caught: false },
  { id: 'fish-2', position: [-10, 0, 5], caught: false },
  { id: 'fish-3', position: [5, 0, -12], caught: false },
  { id: 'fish-4', position: [-8, 0, -8], caught: false },
  { id: 'fish-5', position: [15, 0, 0], caught: false },
]

// Bouées
const initialBuoys: Buoy[] = [
  { id: 'buoy-1', position: [10, 0.5, 5], color: '#E74C3C', wobbleX: 0, wobbleZ: 0, wobbleVelocityX: 0, wobbleVelocityZ: 0 },
  { id: 'buoy-2', position: [-8, 0.5, -10], color: '#3498DB', wobbleX: 0, wobbleZ: 0, wobbleVelocityX: 0, wobbleVelocityZ: 0 },
  { id: 'buoy-3', position: [15, 0.5, -20], color: '#2ECC71', wobbleX: 0, wobbleZ: 0, wobbleVelocityX: 0, wobbleVelocityZ: 0 },
  { id: 'buoy-4', position: [-20, 0.5, 20], color: '#F39C12', wobbleX: 0, wobbleZ: 0, wobbleVelocityX: 0, wobbleVelocityZ: 0 },
  { id: 'buoy-5', position: [30, 0.5, 0], color: '#9B59B6', wobbleX: 0, wobbleZ: 0, wobbleVelocityX: 0, wobbleVelocityZ: 0 },
]

// Îles (avec radius pour collision)
const initialIslands: Island[] = [
  { id: 'island-1', position: [20, 0, -15], scale: 1.2, radius: 6 },
  { id: 'island-2', position: [-25, 0, 10], scale: 0.8, radius: 4 },
  { id: 'island-3', position: [35, 0, 25], scale: 1.5, radius: 7.5 },
  { id: 'island-4', position: [-13, 0, -17], scale: 1, radius: 5 },
  { id: 'island-5', position: [0, 0, 35], scale: 0.7, radius: 3.5 },
]

export const useGameStore = create<GameState>((set) => ({
  score: 0,
  isFishing: false,
  nearbyFish: null,
  activeSection: null,
  nearbyIsland: null,
  visitedIslands: [],
  touchControls: emptyControls(),
  fishes: initialFishes,
  buoys: initialBuoys,
  islands: initialIslands,

  setNearbyFish: (fish) => set({ nearbyFish: fish }),

  setNearbyIsland: (id) => set({ nearbyIsland: id }),
  openSection: (id) => set((state) => state.isFishing ? state : ({
    activeSection: id,
    visitedIslands: state.visitedIslands.includes(id) ? state.visitedIslands : [...state.visitedIslands, id],
    touchControls: emptyControls(),
  })),
  closeSection: () => set({ activeSection: null }),
  setTouchControl: (control, pressed) => set((state) => state.touchControls[control] === pressed ? state : ({
    touchControls: { ...state.touchControls, [control]: pressed },
  })),
  startFishing: () => set((state) => state.nearbyFish && !state.activeSection && !state.isFishing ? ({
    isFishing: true, touchControls: emptyControls(),
  }) : state),

  endFishing: (success) => set((state) => ({
    isFishing: false,
    score: success ? state.score + 100 : state.score,
  })),

  catchFish: (fishId) => set((state) => ({
    fishes: state.fishes.map(f =>
      f.id === fishId ? { ...f, caught: true } : f
    ),
    nearbyFish: null,
  })),

  applyBuoyImpulse: (buoyId, impulseX, impulseZ) => set((state) => ({
    buoys: state.buoys.map(b =>
      b.id === buoyId ? {
        ...b,
        wobbleVelocityX: b.wobbleVelocityX + impulseX,
        wobbleVelocityZ: b.wobbleVelocityZ + impulseZ,
      } : b
    ),
  })),

  updateBuoys: (delta) => set((state) => {
    if (!state.buoys.some(b => Math.abs(b.wobbleX) + Math.abs(b.wobbleZ) +
      Math.abs(b.wobbleVelocityX) + Math.abs(b.wobbleVelocityZ) > 0.001)) return state
    const dt = Math.min(Math.max(delta, 0), 0.1)
    const stiffness = 15
    const damping = Math.exp(-3 * dt)
    return { buoys: state.buoys.map(b => {
      let vx = (b.wobbleVelocityX - b.wobbleX * stiffness * dt) * damping
      let vz = (b.wobbleVelocityZ - b.wobbleZ * stiffness * dt) * damping
      let x = b.wobbleX + vx * dt
      let z = b.wobbleZ + vz * dt
      const length = Math.hypot(x, z)
      if (length > 0.40) {
        const nx = x / length, nz = z / length
        x = nx * .4; z = nz * .4
        const radial = vx * nx + vz * nz
        if (radial > 0) { vx -= radial * nx; vz -= radial * nz }
      }
      if (Math.abs(x) + Math.abs(z) + Math.abs(vx) + Math.abs(vz) < .001) {
        x = z = vx = vz = 0
      }
      return { ...b, wobbleX: x, wobbleZ: z, wobbleVelocityX: vx, wobbleVelocityZ: vz }
    }) }
  }),
}))
