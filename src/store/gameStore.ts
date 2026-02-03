import { create } from 'zustand'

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

  // Poissons/objectifs
  fishes: Fish[]

  // Obstacles
  buoys: Buoy[]
  islands: Island[]

  // Actions
  setNearbyFish: (fish: Fish | null) => void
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
  { id: 'island-4', position: [-15, 0, -30], scale: 1, radius: 5 },
  { id: 'island-5', position: [0, 0, 35], scale: 0.7, radius: 3.5 },
]

export const useGameStore = create<GameState>((set) => ({
  score: 0,
  isFishing: false,
  nearbyFish: null,
  fishes: initialFishes,
  buoys: initialBuoys,
  islands: initialIslands,

  setNearbyFish: (fish) => set({ nearbyFish: fish }),

  startFishing: () => set({ isFishing: true }),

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

  updateBuoys: (delta) => set((state) => ({
    buoys: state.buoys.map(b => {
      // Spring physics constants
      const stiffness = 15      // How fast it returns to center
      const damping = 3         // How fast oscillation decays
      const maxWobble = 0.5     // Max wobble in meters (50cm)

      // Apply spring force (pulls back to center)
      let newVelX = b.wobbleVelocityX - b.wobbleX * stiffness * delta
      let newVelZ = b.wobbleVelocityZ - b.wobbleZ * stiffness * delta

      // Apply damping
      newVelX *= (1 - damping * delta)
      newVelZ *= (1 - damping * delta)

      // Update position
      let newWobbleX = b.wobbleX + newVelX * delta
      let newWobbleZ = b.wobbleZ + newVelZ * delta

      // Clamp to max wobble distance
      const wobbleDist = Math.sqrt(newWobbleX * newWobbleX + newWobbleZ * newWobbleZ)
      if (wobbleDist > maxWobble) {
        const scale = maxWobble / wobbleDist
        newWobbleX *= scale
        newWobbleZ *= scale
      }

      return {
        ...b,
        wobbleX: newWobbleX,
        wobbleZ: newWobbleZ,
        wobbleVelocityX: newVelX,
        wobbleVelocityZ: newVelZ,
      }
    }),
  })),
}))
